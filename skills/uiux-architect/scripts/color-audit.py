#!/usr/bin/env python3
"""
color-audit.py — Zero-dependency WCAG 2.1 contrast, OKLCH math, and dark-mode craft auditor.

Pure Python 3 standard library only. Zero hardcoded paths, zero network calls.

Modes:
  Mode A (pair check):
    color-audit.py --fg "#e4e4e7" --bg "#1c1c1e" [--role text|large|icon|ui] [--json]
  Mode B (CSS / token file audit):
    color-audit.py <tokens.css|styles.css|DESIGN.md|tokens.json> [--json] [--strict]

Exit codes:
  0  Pass (all checked pairs meet AA, and no warnings under --strict)
  1  Audit failures / contrast violations (or warnings under --strict)
  2  CLI usage error or unreadable input
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional, Tuple


@dataclass(frozen=True)
class RGBA:
    r: float  # 0..1 sRGB
    g: float  # 0..1 sRGB
    b: float  # 0..1 sRGB
    a: float = 1.0  # 0..1

    def to_hex(self, include_alpha: bool = False) -> str:
        ri = max(0, min(255, round(self.r * 255)))
        gi = max(0, min(255, round(self.g * 255)))
        bi = max(0, min(255, round(self.b * 255)))
        if include_alpha and self.a < 0.999:
            ai = max(0, min(255, round(self.a * 255)))
            return f"#{ri:02x}{gi:02x}{bi:02x}{ai:02x}"
        return f"#{ri:02x}{gi:02x}{bi:02x}"


@dataclass(frozen=True)
class OKLCH:
    l: float  # 0..1
    c: float  # >= 0
    h: float  # 0..360 (degrees)


NAMED_COLORS: Dict[str, str] = {
    "black": "#000000",
    "white": "#ffffff",
    "transparent": "#00000000",
    "red": "#ff0000",
    "green": "#008000",
    "blue": "#0000ff",
    "gray": "#808080",
    "grey": "#808080",
    "silver": "#c0c0c0",
    "navy": "#000080",
    "teal": "#008080",
    "purple": "#800080",
    "orange": "#ffa500",
    "yellow": "#ffff00",
    "cyan": "#00ffff",
    "magenta": "#ff00ff",
}


# ---------------------------------------------------------------------------
# Color space math (IEC 61966-2-1 sRGB <-> Linear sRGB <-> OKLab / OKLCH)
# ---------------------------------------------------------------------------

def srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, c))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def linear_to_srgb(c: float) -> float:
    c = max(0.0, min(1.0, c))
    if c <= 0.0031308:
        return 12.92 * c
    return 1.055 * (c ** (1.0 / 2.4)) - 0.055


def rgba_to_oklab(col: RGBA) -> Tuple[float, float, float]:
    r = srgb_to_linear(col.r)
    g = srgb_to_linear(col.g)
    b = srgb_to_linear(col.b)

    l_ = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m_ = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s_ = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b

    l_c = math.copysign(abs(l_) ** (1.0 / 3.0), l_)
    m_c = math.copysign(abs(m_) ** (1.0 / 3.0), m_)
    s_c = math.copysign(abs(s_) ** (1.0 / 3.0), s_)

    L = 0.2104542553 * l_c + 0.7936177850 * m_c - 0.0040720468 * s_c
    a = 1.9779984951 * l_c - 2.4285922050 * m_c + 0.4505937099 * s_c
    b_ = 0.0259040371 * l_c + 0.7827717662 * m_c - 0.8086757660 * s_c
    return (L, a, b_)


def rgba_to_oklch(col: RGBA) -> OKLCH:
    L, a, b_ = rgba_to_oklab(col)
    C = math.hypot(a, b_)
    if C < 1e-6:
        H = 0.0
    else:
        H = math.degrees(math.atan2(b_, a)) % 360.0
    return OKLCH(l=L, c=C, h=H)


def oklab_to_rgba(L: float, a: float, b_: float, alpha: float = 1.0) -> RGBA:
    l_c = L + 0.3963377774 * a + 0.2158037573 * b_
    m_c = L - 0.1055613458 * a - 0.0638541728 * b_
    s_c = L - 0.0894841775 * a - 1.2914855480 * b_

    l_ = l_c * l_c * l_c
    m_ = m_c * m_c * m_c
    s_ = s_c * s_c * s_c

    r_lin = +4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_
    g_lin = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_
    b_lin = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_

    return RGBA(
        r=linear_to_srgb(r_lin),
        g=linear_to_srgb(g_lin),
        b=linear_to_srgb(b_lin),
        a=max(0.0, min(1.0, alpha)),
    )


def oklch_to_rgba(L: float, C: float, H: float, alpha: float = 1.0) -> RGBA:
    rad = math.radians(H)
    return oklab_to_rgba(L, C * math.cos(rad), C * math.sin(rad), alpha)


def composite_over(fg: RGBA, bg: RGBA) -> RGBA:
    if fg.a >= 0.999:
        return RGBA(fg.r, fg.g, fg.b, 1.0)
    a = fg.a
    return RGBA(
        r=fg.r * a + bg.r * (1.0 - a),
        g=fg.g * a + bg.g * (1.0 - a),
        b=fg.b * a + bg.b * (1.0 - a),
        a=1.0,
    )


def relative_luminance(col: RGBA) -> float:
    r = srgb_to_linear(col.r)
    g = srgb_to_linear(col.g)
    b = srgb_to_linear(col.b)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(fg: RGBA, bg: RGBA) -> float:
    bg_opaque = RGBA(bg.r, bg.g, bg.b, 1.0)
    fg_eff = composite_over(fg, bg_opaque)
    l1 = relative_luminance(fg_eff)
    l2 = relative_luminance(bg_opaque)
    lighter = max(l1, l2)
    darker = min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)


# ---------------------------------------------------------------------------
# Color parsing (#rgb, #rgba, #rrggbb, #rrggbbaa, rgb/rgba, hsl/hsla, oklch, oklab)
# ---------------------------------------------------------------------------

def _parse_alpha(token: str) -> float:
    token = token.strip()
    if token.endswith("%"):
        return max(0.0, min(1.0, float(token[:-1]) / 100.0))
    return max(0.0, min(1.0, float(token)))


def _parse_angle(token: str) -> float:
    token = token.strip().lower()
    if token == "none":
        return 0.0
    if token.endswith("deg"):
        return float(token[:-3]) % 360.0
    if token.endswith("rad"):
        return math.degrees(float(token[:-3])) % 360.0
    if token.endswith("turn"):
        return (float(token[:-4]) * 360.0) % 360.0
    if token.endswith("grad"):
        return (float(token[:-4]) * 0.9) % 360.0
    return float(token) % 360.0


def _split_css_args(body: str) -> Tuple[List[str], Optional[str]]:
    alpha_part: Optional[str] = None
    if "/" in body:
        main_part, alpha_part = body.split("/", 1)
        alpha_part = alpha_part.strip()
    else:
        main_part = body
    if "," in main_part:
        parts = [p.strip() for p in main_part.split(",") if p.strip()]
        if len(parts) == 4 and alpha_part is None:
            return parts[:3], parts[3]
        return parts, alpha_part
    parts = [p.strip() for p in main_part.split() if p.strip()]
    return parts, alpha_part


def _hsl_to_rgba(h: float, s: float, l: float, a: float = 1.0) -> RGBA:
    c = (1.0 - abs(2.0 * l - 1.0)) * s
    h_ = (h % 360.0) / 60.0
    x = c * (1.0 - abs((h_ % 2.0) - 1.0))
    m = l - c / 2.0
    if 0 <= h_ < 1:
        r1, g1, b1 = c, x, 0.0
    elif 1 <= h_ < 2:
        r1, g1, b1 = x, c, 0.0
    elif 2 <= h_ < 3:
        r1, g1, b1 = 0.0, c, x
    elif 3 <= h_ < 4:
        r1, g1, b1 = 0.0, x, c
    elif 4 <= h_ < 5:
        r1, g1, b1 = x, 0.0, c
    else:
        r1, g1, b1 = c, 0.0, x
    return RGBA(r1 + m, g1 + m, b1 + m, a)


def parse_color(raw: str) -> Optional[RGBA]:
    if not raw:
        return None
    s = raw.strip()
    # Strip trailing !important or semicolon
    s = re.sub(r"\s*!important\s*;?$", "", s, flags=re.IGNORECASE).rstrip(";").strip()
    low = s.lower()

    if low in NAMED_COLORS:
        s = NAMED_COLORS[low]
        low = s

    # Hex forms
    if low.startswith("#"):
        h = low[1:]
        if not re.fullmatch(r"[0-9a-f]+", h):
            return None
        if len(h) == 3:
            return RGBA(
                int(h[0] * 2, 16) / 255.0,
                int(h[1] * 2, 16) / 255.0,
                int(h[2] * 2, 16) / 255.0,
                1.0,
            )
        if len(h) == 4:
            return RGBA(
                int(h[0] * 2, 16) / 255.0,
                int(h[1] * 2, 16) / 255.0,
                int(h[2] * 2, 16) / 255.0,
                int(h[3] * 2, 16) / 255.0,
            )
        if len(h) == 6:
            return RGBA(
                int(h[0:2], 16) / 255.0,
                int(h[2:4], 16) / 255.0,
                int(h[4:6], 16) / 255.0,
                1.0,
            )
        if len(h) == 8:
            return RGBA(
                int(h[0:2], 16) / 255.0,
                int(h[2:4], 16) / 255.0,
                int(h[4:6], 16) / 255.0,
                int(h[6:8], 16) / 255.0,
            )
        return None

    m = re.fullmatch(r"(rgba?|hsla?|oklch|oklab)\(([^)]+)\)", low)
    if not m:
        return None

    fn, body = m.group(1), m.group(2)
    try:
        args, alpha_str = _split_css_args(body)
        if len(args) != 3:
            return None
        alpha = _parse_alpha(alpha_str) if alpha_str is not None else 1.0

        if fn in ("rgb", "rgba"):
            vals: List[float] = []
            for tok in args:
                if tok == "none":
                    vals.append(0.0)
                elif tok.endswith("%"):
                    vals.append(max(0.0, min(1.0, float(tok[:-1]) / 100.0)))
                else:
                    vals.append(max(0.0, min(1.0, float(tok) / 255.0)))
            return RGBA(vals[0], vals[1], vals[2], alpha)

        if fn in ("hsl", "hsla"):
            h_deg = _parse_angle(args[0])
            s_val = 0.0 if args[1] == "none" else float(args[1].rstrip("%")) / 100.0
            l_val = 0.0 if args[2] == "none" else float(args[2].rstrip("%")) / 100.0
            return _hsl_to_rgba(h_deg, max(0.0, min(1.0, s_val)), max(0.0, min(1.0, l_val)), alpha)

        if fn == "oklch":
            l_tok, c_tok, h_tok = args
            L = 0.0 if l_tok == "none" else (float(l_tok[:-1]) / 100.0 if l_tok.endswith("%") else float(l_tok))
            C = 0.0 if c_tok == "none" else (float(c_tok[:-1]) * 0.004 if c_tok.endswith("%") else float(c_tok))
            H = _parse_angle(h_tok)
            return oklch_to_rgba(L, C, H, alpha)

        if fn == "oklab":
            l_tok, a_tok, b_tok = args
            L = 0.0 if l_tok == "none" else (float(l_tok[:-1]) / 100.0 if l_tok.endswith("%") else float(l_tok))
            a_val = 0.0 if a_tok == "none" else (float(a_tok[:-1]) * 0.004 if a_tok.endswith("%") else float(a_tok))
            b_val = 0.0 if b_tok == "none" else (float(b_tok[:-1]) * 0.004 if b_tok.endswith("%") else float(b_tok))
            return oklab_to_rgba(L, a_val, b_val, alpha)
    except ValueError:
        return None
    return None


# ---------------------------------------------------------------------------
# Role thresholds & craft warnings
# ---------------------------------------------------------------------------

ROLE_THRESHOLDS: Dict[str, Tuple[float, float]] = {
    "text": (4.5, 7.0),
    "large": (3.0, 4.5),
    "icon": (3.0, 4.5),
    "ui": (3.0, 4.5),
}


def craft_warnings_for_pair(
    fg: RGBA,
    bg: RGBA,
    role: str,
    fg_name: str = "",
) -> List[Dict[str, str]]:
    warnings: List[Dict[str, str]] = []
    bg_lch = rgba_to_oklch(RGBA(bg.r, bg.g, bg.b, 1.0))
    fg_eff = composite_over(fg, RGBA(bg.r, bg.g, bg.b, 1.0))
    fg_lch = rgba_to_oklch(fg_eff)
    fg_raw_lch = rgba_to_oklch(RGBA(fg.r, fg.g, fg.b, 1.0))
    is_dark_canvas = bg_lch.l < 0.32
    name_low = fg_name.lower()

    if is_dark_canvas:
        # 1. Pure #ffffff body text on dark canvas
        if role == "text" and fg_eff.r >= 0.992 and fg_eff.g >= 0.992 and fg_eff.b >= 0.992:
            warnings.append({
                "code": "dark-pure-white-text",
                "severity": "WARN",
                "message": "Pure #ffffff body text on dark canvas causes halation and eye fatigue.",
                "hint": "Soften primary dark-mode text to #e4e4e7-#f5f0eb (OKLCH L ~ 0.91-0.96).",
            })

        # 2. Overly saturated dark-mode focus ring / UI accent
        is_focus_or_ring = any(k in name_low for k in ("focus", "ring", "outline"))
        if (is_focus_or_ring and fg_raw_lch.c > 0.16) or (role in ("ui", "icon") and fg_raw_lch.c > 0.23):
            warnings.append({
                "code": "dark-oversaturated-accent",
                "severity": "WARN",
                "message": f"High-chroma accent/focus color (OKLCH C={fg_raw_lch.c:.3f}) on dark canvas can produce neon glare.",
                "hint": "Desaturate dark-mode focus rings & filled accents by ~15-25% chroma (e.g. C <= 0.16 for focus rings).",
            })

        # 3. Muddy opaque dark warm tint (brownish shift when darkening warm hues opaquely)
        is_tint_or_surface = any(k in name_low for k in ("tint", "subtle", "soft", "muted", "surface", "badge", "chip"))
        if (
            fg.a >= 0.99
            and (is_tint_or_surface or role == "ui")
            and 0.18 <= fg_raw_lch.l <= 0.45
            and 0.045 <= fg_raw_lch.c <= 0.14
            and 25.0 <= fg_raw_lch.h <= 95.0
        ):
            warnings.append({
                "code": "dark-muddy-opaque-tint",
                "severity": "WARN",
                "message": f"Opaque darkened warm tint (L={fg_raw_lch.l:.2f}, C={fg_raw_lch.c:.3f}, H={fg_raw_lch.h:.1f}deg) tends to look muddy/brownish on dark surfaces.",
                "hint": "Use a translucent overlay (10-15% alpha or color-mix(in oklab, accent 12%, transparent)) instead of an opaque darkened shade.",
            })

    return warnings


def check_hue_drift(token_name: str, col: RGBA) -> Optional[Dict[str, str]]:
    lch = rgba_to_oklch(RGBA(col.r, col.g, col.b, 1.0))
    low = token_name.lower()
    in_purple_band = 270.0 <= lch.h <= 330.0
    if not in_purple_band:
        return None

    neutral_keys = ("neutral", "gray", "grey", "slate", "zinc", "stone", "bg", "surface", "canvas", "border", "text", "muted")
    blue_keys = ("blue", "cobalt", "azure", "sky", "cyan", "info")
    purple_explicit = ("purple", "violet", "indigo", "magenta", "plum", "lavender", "fuchsia", "grape", "lilac")

    if any(k in low for k in purple_explicit):
        return None

    if any(k in low for k in neutral_keys) and lch.c >= 0.035:
        return {
            "code": "oklch-purple-drift",
            "token": token_name,
            "severity": "WARN",
            "message": f"Neutral/surface token '{token_name}' drifts into purple band (OKLCH H={lch.h:.1f}deg, C={lch.c:.3f}).",
            "hint": "Keep neutral grays achromatic (C <= 0.015) or intentionally warm/cool outside 270-330deg.",
        }

    if any(k in low for k in blue_keys) and lch.c >= 0.06:
        return {
            "code": "oklch-blue-to-purple-drift",
            "token": token_name,
            "severity": "WARN",
            "message": f"Blue/info token '{token_name}' shifts into purple band (OKLCH H={lch.h:.1f}deg, C={lch.c:.3f}).",
            "hint": "Keep blue/cobalt hues in OKLCH 230-266deg to avoid accidental AI-slop violet drift.",
        }

    if any(k in low for k in ("accent", "primary", "brand")) and lch.c >= 0.16 and 270.0 <= lch.h <= 315.0:
        return {
            "code": "oklch-ai-violet-accent",
            "token": token_name,
            "severity": "WARN",
            "message": f"Primary/accent token '{token_name}' lands in high-chroma purple/violet band (OKLCH H={lch.h:.1f}deg, C={lch.c:.3f}).",
            "hint": "Verify this violet is an intentional brand requirement rather than default AI indigo/purple drift.",
        }

    return None


def audit_pair(fg_raw: str, bg_raw: str, role: str = "text", fg_name: str = "") -> Dict[str, object]:
    fg = parse_color(fg_raw)
    bg = parse_color(bg_raw)
    if fg is None:
        raise ValueError(f"Cannot parse foreground color: {fg_raw!r}")
    if bg is None:
        raise ValueError(f"Cannot parse background color: {bg_raw!r}")

    aa_min, aaa_min = ROLE_THRESHOLDS[role]
    bg_opaque = RGBA(bg.r, bg.g, bg.b, 1.0)
    fg_eff = composite_over(fg, bg_opaque)
    ratio = contrast_ratio(fg, bg)
    fg_lch = rgba_to_oklch(fg_eff)
    bg_lch = rgba_to_oklch(bg_opaque)
    warnings = craft_warnings_for_pair(fg, bg, role, fg_name=fg_name)

    return {
        "role": role,
        "fg": {
            "input": fg_raw,
            "hex": fg.to_hex(include_alpha=True),
            "effectiveHex": fg_eff.to_hex(),
            "alpha": round(fg.a, 4),
            "oklch": {"L": round(fg_lch.l, 4), "C": round(fg_lch.c, 4), "H": round(fg_lch.h, 2)},
        },
        "bg": {
            "input": bg_raw,
            "hex": bg_opaque.to_hex(),
            "oklch": {"L": round(bg_lch.l, 4), "C": round(bg_lch.c, 4), "H": round(bg_lch.h, 2)},
        },
        "contrastRatio": round(ratio, 2),
        "thresholds": {"AA": aa_min, "AAA": aaa_min},
        "passAA": ratio >= aa_min,
        "passAAA": ratio >= aaa_min,
        "warnings": warnings,
    }


# ---------------------------------------------------------------------------
# Mode B: CSS / token file extraction & structured audit
# ---------------------------------------------------------------------------

def _strip_css_comments(text: str) -> str:
    return re.sub(r"/\*[\s\S]*?\*/", "", text)


def _extract_css_from_markdown(text: str) -> str:
    blocks = re.findall(r"```(?:css|scss)\s*\n([\s\S]*?)```", text, flags=re.IGNORECASE)
    return "\n\n".join(blocks) if blocks else text


def extract_theme_tokens(file_path: Path) -> Dict[str, Dict[str, str]]:
    raw = file_path.read_text(encoding="utf-8")
    ext = file_path.suffix.lower()

    if ext == ".json":
        data = json.loads(raw)
        themes: Dict[str, Dict[str, str]] = {"default": {}}

        def walk(obj: object, prefix: str, target: Dict[str, str]) -> None:
            if isinstance(obj, dict):
                for k, v in obj.items():
                    key = f"{prefix}-{k}" if prefix else str(k)
                    if isinstance(v, str) and parse_color(v) is not None:
                        target[f"--{key.lstrip('-')}"] = v
                    elif isinstance(v, dict):
                        walk(v, key, target)

        if isinstance(data, dict) and ("light" in data or "dark" in data):
            themes = {}
            for theme_key in ("light", "dark"):
                if isinstance(data.get(theme_key), dict):
                    bucket: Dict[str, str] = {}
                    walk(data[theme_key], "", bucket)
                    if bucket:
                        themes[theme_key] = bucket
        elif isinstance(data, dict):
            walk(data, "", themes["default"])
        return {k: v for k, v in themes.items() if v}

    if ext == ".md":
        raw = _extract_css_from_markdown(raw)

    css = _strip_css_comments(raw)

    # Walk braces with simple state machine to track @media (prefers-color-scheme: dark) and selectors
    themes_raw: Dict[str, Dict[str, str]] = {"light": {}, "dark": {}}
    i = 0
    n = len(css)
    stack: List[Tuple[str, str]] = []  # (selector, mode)

    def classify_selector(sel: str, inherited: str) -> str:
        low = sel.lower()
        if "prefers-color-scheme" in low:
            if "dark" in low:
                return "dark"
            if "light" in low:
                return "light"
        if re.search(r"(?:\.dark\b|data-theme\s*=\s*['\"]?dark\b|color-scheme\s*:\s*dark)", low):
            return "dark"
        if re.search(r"(?:\.light\b|data-theme\s*=\s*['\"]?light\b)", low):
            return "light"
        return inherited

    buf: List[str] = []
    while i < n:
        ch = css[i]
        if ch == "{":
            selector = "".join(buf).strip()
            buf = []
            parent_mode = stack[-1][1] if stack else "light"
            mode = classify_selector(selector, parent_mode)
            stack.append((selector, mode))
        elif ch == "}":
            block_text = "".join(buf)
            buf = []
            mode = stack[-1][1] if stack else "light"
            if stack:
                stack.pop()
            for m in re.finditer(r"(--[A-Za-z0-9_-]+)\s*:\s*([^;{}]+)", block_text):
                var_name = m.group(1).strip()
                var_val = m.group(2).strip()
                themes_raw[mode][var_name] = var_val
        else:
            buf.append(ch)
        i += 1

    # Fallback: if no braces found (raw list of `--foo: #bar;`)
    if not themes_raw["light"] and not themes_raw["dark"]:
        for m in re.finditer(r"(--[A-Za-z0-9_-]+)\s*:\s*([^;\n]+)", css):
            themes_raw["light"][m.group(1).strip()] = m.group(2).strip()

    # Resolve var(--ref) within each theme (with dark inheriting unresolved vars from light)
    def resolve_vars(theme_map: Dict[str, str], fallback: Dict[str, str]) -> Dict[str, str]:
        resolved: Dict[str, str] = {}
        merged = {**fallback, **theme_map}
        for k, v in theme_map.items():
            cur = v
            for _ in range(6):
                vm = re.fullmatch(r"var\(\s*(--[A-Za-z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)", cur.strip())
                if not vm:
                    break
                ref, default_val = vm.group(1), vm.group(2)
                if ref in merged:
                    cur = merged[ref]
                elif default_val:
                    cur = default_val.strip()
                else:
                    break
            if parse_color(cur) is not None:
                resolved[k] = cur
        return resolved

    light_resolved = resolve_vars(themes_raw["light"], {})
    dark_resolved = resolve_vars(themes_raw["dark"], themes_raw["light"])

    result: Dict[str, Dict[str, str]] = {}
    if light_resolved:
        # Detect if the "light" (:root) theme is actually dark-first!
        bg_candidates = [
            parse_color(v)
            for k, v in light_resolved.items()
            if _classify_token_role(k) == "bg"
        ]
        bg_candidates = [c for c in bg_candidates if c is not None]
        if bg_candidates and not dark_resolved:
            avg_l = sum(rgba_to_oklch(c).l for c in bg_candidates) / len(bg_candidates)
            label = "dark" if avg_l < 0.35 else "light"
            result[label] = light_resolved
        else:
            result["light"] = light_resolved
    if dark_resolved:
        # Merge light fallbacks that weren't overridden only if dark block has some tokens
        merged_dark = {**light_resolved, **dark_resolved}
        result["dark"] = merged_dark

    return result


def _classify_token_role(name: str) -> str:
    low = name.lstrip("-").lower()
    # Explicit foreground on accent/status
    if any(k in low for k in ("on-accent", "on-primary", "accent-fg", "accent-foreground", "primary-foreground", "primary-fg", "btn-text", "button-text")):
        return "on-accent"
    if any(k in low for k in ("border", "divider", "hairline", "stroke", "separator")):
        return "border"
    if any(k in low for k in ("focus", "ring", "outline")):
        return "focus"
    if any(k in low for k in ("text", "fg", "foreground", "ink", "heading", "body", "copy", "label")):
        if any(k in low for k in ("bg", "background", "surface")) and not low.endswith(("fg", "foreground", "text")):
            return "bg"
        return "text"
    if any(k in low for k in ("bg", "background", "canvas", "surface", "card", "panel", "popover", "sidebar", "elevated", "sheet", "rail")):
        if any(k in low for k in ("accent", "primary", "brand", "danger", "error", "success", "warning", "info")):
            return "status-bg"
        return "bg"
    if any(k in low for k in ("accent", "primary", "brand", "link")):
        return "accent"
    if any(k in low for k in ("success", "warning", "danger", "error", "destructive", "info", "status")):
        return "status"
    return "other"


def _pick_primary_bgs(bg_tokens: Dict[str, str]) -> List[Tuple[str, str]]:
    if not bg_tokens:
        return []
    priority_terms = ("canvas", "background", "bg-primary", "bg-0", "surface-0", "bg", "surface-1", "surface", "card", "panel")
    ordered: List[Tuple[str, str]] = []
    seen = set()
    for term in priority_terms:
        for k, v in bg_tokens.items():
            kl = k.lstrip("-").lower()
            if k not in seen and (kl == term or kl.endswith(f"-{term}") or term in kl):
                col = parse_color(v)
                if col and col.a >= 0.85:
                    ordered.append((k, v))
                    seen.add(k)
                    if len(ordered) >= 2:
                        return ordered
    for k, v in bg_tokens.items():
        if k not in seen:
            col = parse_color(v)
            if col and col.a >= 0.85:
                ordered.append((k, v))
                seen.add(k)
                if len(ordered) >= 2:
                    break
    return ordered


def audit_file(file_path: Path) -> Dict[str, object]:
    themes = extract_theme_tokens(file_path)
    if not themes:
        return {
            "file": str(file_path),
            "themes": {},
            "summary": {"tokensFound": 0, "pairsChecked": 0, "aaFailures": 0, "warnings": 0},
            "note": "No parseable CSS custom property color tokens found.",
        }

    report_themes: Dict[str, object] = {}
    total_tokens = 0
    total_pairs = 0
    total_failures = 0
    total_warnings = 0

    for theme_name, tokens in themes.items():
        total_tokens += len(tokens)
        by_role: Dict[str, Dict[str, str]] = {}
        hue_warnings: List[Dict[str, str]] = []

        for tname, tval in tokens.items():
            r = _classify_token_role(tname)
            by_role.setdefault(r, {})[tname] = tval
            parsed = parse_color(tval)
            if parsed is not None:
                drift = check_hue_drift(tname, parsed)
                if drift:
                    hue_warnings.append(drift)

        primary_bgs = _pick_primary_bgs(by_role.get("bg", {}))
        pairs_results: List[Dict[str, object]] = []

        # 1. Text tokens vs primary backgrounds
        for fg_name, fg_val in by_role.get("text", {}).items():
            for bg_name, bg_val in primary_bgs:
                res = audit_pair(fg_val, bg_val, role="text", fg_name=fg_name)
                res["fgToken"] = fg_name
                res["bgToken"] = bg_name
                pairs_results.append(res)

        # 2. Accent, focus, status tokens vs primary canvas (first primary bg)
        if primary_bgs:
            canvas_name, canvas_val = primary_bgs[0]
            for role_group, check_role in (("accent", "ui"), ("focus", "ui"), ("status", "ui")):
                for fg_name, fg_val in by_role.get(role_group, {}).items():
                    res = audit_pair(fg_val, canvas_val, role=check_role, fg_name=fg_name)
                    res["fgToken"] = fg_name
                    res["bgToken"] = canvas_name
                    pairs_results.append(res)

            # Check status-bg / tint tokens for muddy dark-mode craft warnings
            for tint_name, tint_val in by_role.get("status-bg", {}).items():
                fg_c = parse_color(tint_val)
                bg_c = parse_color(canvas_val)
                if fg_c and bg_c:
                    w = craft_warnings_for_pair(fg_c, bg_c, role="ui", fg_name=tint_name)
                    for item in w:
                        item["token"] = tint_name
                        hue_warnings.append(item)

        # 3. On-accent foregrounds vs accent tokens
        accent_tokens = by_role.get("accent", {})
        if accent_tokens and by_role.get("on-accent"):
            first_accent_name, first_accent_val = next(iter(accent_tokens.items()))
            for on_name, on_val in by_role["on-accent"].items():
                res = audit_pair(on_val, first_accent_val, role="text", fg_name=on_name)
                res["fgToken"] = on_name
                res["bgToken"] = first_accent_name
                pairs_results.append(res)

        pair_failures = sum(1 for p in pairs_results if not p["passAA"])
        pair_warnings = sum(len(p["warnings"]) for p in pairs_results) + len(hue_warnings)

        total_pairs += len(pairs_results)
        total_failures += pair_failures
        total_warnings += pair_warnings

        report_themes[theme_name] = {
            "tokenCount": len(tokens),
            "primaryBackgrounds": [name for name, _ in primary_bgs],
            "pairsChecked": len(pairs_results),
            "aaFailures": pair_failures,
            "pairs": pairs_results,
            "paletteWarnings": hue_warnings,
        }

    return {
        "file": str(file_path),
        "themes": report_themes,
        "summary": {
            "tokensFound": total_tokens,
            "pairsChecked": total_pairs,
            "aaFailures": total_failures,
            "warnings": total_warnings,
        },
    }


# ---------------------------------------------------------------------------
# Human-readable formatters
# ---------------------------------------------------------------------------

def format_pair_human(res: Dict[str, object]) -> str:
    fg = res["fg"]
    bg = res["bg"]
    aa = "PASS" if res["passAA"] else "FAIL"
    aaa = "PASS" if res["passAAA"] else "FAIL"
    lines = [
        f"Color Audit (role={res['role']})",
        f"  FG: {fg['input']} -> {fg['effectiveHex']}  OKLCH({fg['oklch']['L']:.3f} {fg['oklch']['C']:.3f} {fg['oklch']['H']:.1f}deg)",
        f"  BG: {bg['input']} -> {bg['hex']}  OKLCH({bg['oklch']['L']:.3f} {bg['oklch']['C']:.3f} {bg['oklch']['H']:.1f}deg)",
        f"  Contrast: {res['contrastRatio']:.2f}:1  |  WCAG AA (>={res['thresholds']['AA']}): {aa}  |  AAA (>={res['thresholds']['AAA']}): {aaa}",
    ]
    if fg["alpha"] < 0.999:
        lines.append(f"  Note: FG alpha={fg['alpha']} composited over BG -> effective {fg['effectiveHex']}")
    for w in res["warnings"]:
        lines.append(f"  [WARN:{w['code']}] {w['message']}")
        lines.append(f"    Fix: {w['hint']}")
    return "\n".join(lines)


def format_file_human(report: Dict[str, object]) -> str:
    s = report["summary"]
    lines = [
        f"Color Token Audit: {report['file']}",
        f"Summary: {s['tokensFound']} tokens | {s['pairsChecked']} pairs | {s['aaFailures']} AA failures | {s['warnings']} warnings",
    ]
    if report.get("note"):
        lines.append(f"  Note: {report['note']}")
    for tname, tdata in report["themes"].items():
        lines.append(f"\n[Theme: {tname}] ({tdata['tokenCount']} tokens, primary BGs: {', '.join(tdata['primaryBackgrounds']) or 'none'})")
        for p in tdata["pairs"]:
            status = "PASS" if p["passAA"] else "FAIL"
            lines.append(
                f"  [{status}] {p['fgToken']} ({p['fg']['effectiveHex']}) on {p['bgToken']} ({p['bg']['hex']}) "
                f"-> {p['contrastRatio']:.2f}:1 (need {p['thresholds']['AA']}:1, role={p['role']})"
            )
            for w in p["warnings"]:
                lines.append(f"         [WARN:{w['code']}] {w['message']} -> {w['hint']}")
        for w in tdata["paletteWarnings"]:
            tok = w.get("token", "")
            prefix = f" ({tok})" if tok else ""
            lines.append(f"  [WARN:{w['code']}]{prefix} {w['message']}")
            lines.append(f"         Fix: {w['hint']}")
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# CLI entrypoint
# ---------------------------------------------------------------------------

def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="color-audit.py",
        description="WCAG 2.1 contrast, OKLCH math, and dark-mode craft auditor (Python 3 stdlib only).",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=(
            "Examples:\n"
            "  color-audit.py --fg '#e4e4e7' --bg '#1c1c1e' --role text\n"
            "  color-audit.py --fg 'oklch(0.571 0.21 264)' --bg '#000000' --role ui --json\n"
            "  color-audit.py path/to/tokens.css --strict\n"
        ),
    )
    p.add_argument("file", nargs="?", help="CSS / SCSS / DESIGN.md / JSON token file to audit (Mode B)")
    p.add_argument("--fg", help="Foreground color (#rgb, #rrggbb, #rrggbbaa, rgb(), hsl(), oklch(), oklab())")
    p.add_argument("--bg", help="Background color (#rgb, #rrggbb, #rrggbbaa, rgb(), hsl(), oklch(), oklab())")
    p.add_argument("--role", choices=("text", "large", "icon", "ui"), default="text", help="Contrast threshold role (default: text)")
    p.add_argument("--strict", action="store_true", help="Exit 1 on dark-mode/hue-drift warnings as well as AA failures")
    p.add_argument("--json", action="store_true", dest="as_json", help="Emit machine-readable JSON output")
    return p


def main(argv: Optional[List[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    # Mode A: explicit --fg and --bg
    if args.fg is not None or args.bg is not None:
        if not args.fg or not args.bg:
            print("Error: Mode A requires both --fg and --bg.", file=sys.stderr)
            return 2
        try:
            res = audit_pair(args.fg, args.bg, role=args.role)
        except ValueError as exc:
            print(f"Error: {exc}", file=sys.stderr)
            return 2
        if args.as_json:
            print(json.dumps(res, indent=2, ensure_ascii=False))
        else:
            print(format_pair_human(res))
        if not res["passAA"]:
            return 1
        if args.strict and res["warnings"]:
            return 1
        return 0

    # Mode B: file audit
    if args.file:
        fp = Path(args.file)
        if not fp.is_file():
            print(f"Error: file not found: {fp}", file=sys.stderr)
            return 2
        try:
            report = audit_file(fp)
        except Exception as exc:
            print(f"Error reading/parsing {fp}: {exc}", file=sys.stderr)
            return 2
        if args.as_json:
            print(json.dumps(report, indent=2, ensure_ascii=False))
        else:
            print(format_file_human(report))
        summary = report["summary"]
        if summary["aaFailures"] > 0:
            return 1
        if args.strict and summary["warnings"] > 0:
            return 1
        return 0

    parser.print_help()
    return 2


if __name__ == "__main__":
    sys.exit(main())
