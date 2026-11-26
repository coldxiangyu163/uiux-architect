#!/usr/bin/env node
/**
 * preflight-lint.mjs — Deterministic Gate-0 UI/UX & Anti-AI-Slop Preflight Linter.
 *
 * Pure Node 22+ built-ins only. Zero third-party deps, zero network calls, zero hardcoded paths.
 *
 * Usage:
 *   node preflight-lint.mjs <file-or-dir> [--json] [--strict] [--ignore-tokens-file <name>] [--help]
 *
 * Exit codes:
 *   0  No BLOCKERs (and no WARNs when --strict is set)
 *   1  One or more BLOCKERs found (or WARNs when --strict is set)
 *   2  Usage error or target path does not exist
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const SUPPORTED_EXTS = new Set([
  '.html', '.htm', '.css', '.scss', '.jsx', '.tsx', '.vue', '.svelte', '.md',
]);

const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.nuxt',
  '.svelte-kit', '.turbo', 'coverage', '.cache', '.output',
]);

const DEFAULT_TOKEN_FILES = new Set([
  'tokens.css', 'design-tokens.css', 'design.md', 'theme.css', 'variables.css', 'palette.css',
]);

const CJK_RE = /[\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff\uac00-\ud7af]/;
const HEX_COLOR_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;

function hasUiEmoji(text) {
  const matches = text.match(/\p{Extended_Pictographic}\uFE0F?/gu);
  if (!matches) return false;
  return matches.some((seq) => {
    const cp = seq.codePointAt(0);
    const hasEmojiPresentation = seq.includes('\uFE0F');
    // Exclude plain typographical Arrows block (U+2190..U+21FF) unless explicitly styled with U+FE0F
    if (!hasEmojiPresentation && cp >= 0x2190 && cp <= 0x21ff) return false;
    return true;
  });
}

function hasStandaloneTailwindProse(line) {
  // Match class="..." / class='...' / className="..." / className={`...`}
  const attrRe = /\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*`([^`]*)`\s*\})/gi;
  let m;
  while ((m = attrRe.exec(line)) !== null) {
    const rawClasses = m[1] ?? m[2] ?? m[3] ?? '';
    const tokens = rawClasses.split(/\s+/).filter(Boolean);
    if (tokens.includes('max-w-none')) continue;
    for (const tok of tokens) {
      // Strip optional responsive/state prefix like md:prose or dark:prose-lg
      const base = tok.includes(':') ? tok.split(':').pop() : tok;
      if (base === 'prose' || /^prose-(?:sm|base|lg|xl|2xl)$/.test(base)) {
        return true;
      }
    }
  }
  return false;
}

const HELP_TEXT = `preflight-lint.mjs — Deterministic Gate-0 UI/UX & Anti-AI-Slop Preflight Linter

Usage:
  preflight-lint.mjs <file-or-dir> [options]

Options:
  --json                       Emit structured JSON output
  --strict                     Exit 1 on WARN findings in addition to BLOCKERs
  --ignore-tokens-file <name>  Exempt a token file basename from token-raw-hex-sprawl (repeatable)
  -h, --help                   Show this help message

Exit codes:
  0  Pass (no BLOCKERs; and no WARNs under --strict)
  1  Violations detected
  2  CLI usage error or missing target path
`;

function parseArgs(argv) {
  const opts = {
    target: null,
    json: false,
    strict: false,
    help: false,
    ignoreTokensFiles: new Set(DEFAULT_TOKEN_FILES),
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--ignore-tokens-file') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error('--ignore-tokens-file requires a filename argument');
      }
      opts.ignoreTokensFiles.add(path.basename(next).toLowerCase());
      i += 1;
    } else if (arg.startsWith('--ignore-tokens-file=')) {
      const val = arg.slice('--ignore-tokens-file='.length);
      if (!val) throw new Error('--ignore-tokens-file requires a filename argument');
      opts.ignoreTokensFiles.add(path.basename(val).toLowerCase());
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!opts.target) {
      opts.target = arg;
    } else {
      throw new Error(`Unexpected extra positional argument: ${arg}`);
    }
  }
  return opts;
}

function collectFiles(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    const ext = path.extname(targetPath).toLowerCase();
    return SUPPORTED_EXTS.has(ext) ? [targetPath] : [];
  }
  const files = [];
  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) {
          walk(path.join(dir, entry.name));
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (SUPPORTED_EXTS.has(ext)) {
          files.push(path.join(dir, entry.name));
        }
      }
    }
  }
  walk(targetPath);
  files.sort();
  return files;
}

function lineNumberAt(content, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (content.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function snippetAt(lines, lineNum) {
  const raw = lines[lineNum - 1] ?? '';
  return raw.trim().slice(0, 140);
}

function windowAround(lines, lineIdx, radius) {
  const start = Math.max(0, lineIdx - radius);
  const end = Math.min(lines.length - 1, lineIdx + radius);
  return lines.slice(start, end + 1).join('\n');
}

function lintFile(filePath, opts) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  const ext = path.extname(filePath).toLowerCase();
  const baseLower = path.basename(filePath).toLowerCase();
  const isMarkdown = ext === '.md';
  const isTokenFile = opts.ignoreTokensFiles.has(baseLower);
  const hasCjk = CJK_RE.test(content);
  const findings = [];

  const push = (rule, severity, line, message, hint) => {
    findings.push({
      rule,
      severity,
      file: filePath,
      line,
      snippet: snippetAt(lines, line),
      message,
      hint,
    });
  };

  // Trackers across file
  let backdropCount = 0;
  let fourthBackdropLine = 0;
  let rawHexCount = 0;
  let rawHexExceedLine = 0;

  const SLOP_GRADIENT_COLOR_RE =
    /(?:from|via|to)-(?:cyan|purple|indigo|violet|pink|fuchsia)-\d+|(?:#6366f1|#7c3aed|#8b5cf6|#a855f7|#06b6d4|#22d3ee|#ec4899|#d946ef)/i;
  const AI_PURPLE_HEX_RE = /(?:#6366f1|#7c3aed|#8b5cf6|#a855f7|#4f46e5|#9333ea)\b/i;
  const GLOW_OR_GRADIENT_RE = /(?:gradient|glow|shadow|blur|drop-shadow|box-shadow|radial-gradient|linear-gradient|from-|to-)/i;

  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    const lineNum = idx + 1;

    // 1. slop-gradient-text
    if (/(?:\bbg-clip-text\b|-webkit-background-clip\s*:\s*text|background-clip\s*:\s*text)/i.test(line)) {
      const ctx = windowAround(lines, idx, 3);
      if (SLOP_GRADIENT_COLOR_RE.test(ctx) && /(?:gradient|bg-gradient|bg-linear)/i.test(ctx)) {
        push(
          'slop-gradient-text',
          'BLOCKER',
          lineNum,
          'Cyan/purple/indigo gradient text detected (classic AI slop tell).',
          'Use solid high-contrast typography with weight/scale hierarchy or a single domain-grounded accent instead of gradient text.'
        );
      }
    }

    // 2. slop-purple-neon
    if (!isTokenFile && AI_PURPLE_HEX_RE.test(line)) {
      const ctx = windowAround(lines, idx, 3);
      if (GLOW_OR_GRADIENT_RE.test(ctx)) {
        push(
          'slop-purple-neon',
          'BLOCKER',
          lineNum,
          'Default AI indigo/violet neon glow or gradient combination detected.',
          'Replace default indigo/violet neon with a domain-faithful surface + accent palette grounded in DESIGN.md.'
        );
      }
    }

    // 3. slop-zindex-magic
    const twZ = line.match(/\bz-\[(\d{3,})\]/);
    const cssZ = line.match(/\bz-index\s*:\s*(\d{3,})\b/i);
    const zVal = twZ ? Number(twZ[1]) : (cssZ ? Number(cssZ[1]) : 0);
    if (zVal >= 999) {
      push(
        'slop-zindex-magic',
        'BLOCKER',
        lineNum,
        `Arbitrary magic z-index (${zVal}) bypasses explicit layer architecture.`,
        'Define a semantic z-index scale in tokens (e.g. drawer: 45, sheet: 46, overlay: 48, modal/popover: 50).'
      );
    }

    // 4. slop-transition-all (BLOCKER — synced with uiux-finish-gate/references/review-rubric.md)
    if (/\btransition-all\b|\btransition\s*:\s*all\b|\btransition-property\s*:\s*all\b/i.test(line)) {
      push(
        'slop-transition-all',
        'BLOCKER',
        lineNum,
        '`transition: all` / `transition-all` animates layout properties and breaks 60fps discipline.',
        'Transition only compositor-friendly or explicit properties (e.g. `transition-transform`, `transition-opacity`, `transition-colors`).'
      );
    }

    // 5. slop-backdrop-overuse (count per file)
    const bdMatches = line.match(/\bbackdrop-blur(?:-[a-z0-9[\]]+)?\b|\bbackdrop-filter\s*:/gi);
    if (bdMatches) {
      for (let k = 0; k < bdMatches.length; k += 1) {
        backdropCount += 1;
        if (backdropCount === 4) fourthBackdropLine = lineNum;
      }
    }

    // 6. cjk-ch-width
    if (hasCjk && !isMarkdown) {
      const isCommentLine = /^\s*(?:\/\*|\*|\/\/|<!--)/.test(line);
      const hasChUnit =
        !isCommentLine &&
        /(?:max-w-\[\d+(?:\.\d+)?ch\]|\bw-\[\d+(?:\.\d+)?ch\]|max-width\s*:\s*\d+(?:\.\d+)?ch\b|width\s*:\s*\d+(?:\.\d+)?ch\b)/i.test(line);
      const hasTwProse = !isCommentLine && hasStandaloneTailwindProse(line);
      if (hasChUnit || hasTwProse) {
        push(
          'cjk-ch-width',
          'WARN',
          lineNum,
          'CSS `ch` width unit or Tailwind `prose` default measure used in a file containing CJK text.',
          '1 CJK glyph is ~2ch wide; use `em` (e.g. `max-w-[36em]`) or explicit `rem`/`px` measure instead of `ch`.'
        );
      }
    }

    // 7. cjk-negative-tracking
    if (hasCjk && !isMarkdown) {
      const hasNegTrack =
        /letter-spacing\s*:\s*-[0-9.]+/i.test(line) ||
        /\btracking-tight(?:er)?\b|\btracking-\[-/i.test(line);
      if (hasNegTrack) {
        const ctx = windowAround(lines, idx, 2);
        const isLargeDisplay =
          /\btext-(?:4xl|5xl|6xl|7xl|8xl|9xl)\b|<h1\b|(?:^|[\s,{])h1\b|font-size\s*:\s*(?:[3-9]\d|\d{3})px/i.test(ctx);
        const isCjkBodyNear =
          CJK_RE.test(ctx) ||
          /(?:^|[\s,{])(?:body|p|li|td)\b|(?:\.|class(?:Name)?=["'][^"']*)(?:body|copy|text|prose|para|content|zh|cjk)/i.test(ctx);
        if (isCjkBodyNear && !isLargeDisplay) {
          push(
            'cjk-negative-tracking',
            'WARN',
            lineNum,
            'Negative letter-spacing / tracking-tight applied near CJK body copy.',
            'Negative tracking cramps CJK ideographs; keep CJK body tracking at 0 to +0.02em and reserve tight tracking for large Latin display heads.'
          );
        }
      }
    }

    // 8. a11y-focus-removed
    if (/(?:\boutline\s*:\s*(?:none|0)\b|\b(?:focus:)?outline-none\b)/i.test(line)) {
      const ctx = windowAround(lines, idx, 3);
      const hasReplacement =
        /focus-visible(?::|\s*\{)|:focus-visible|\bfocus:ring\b|\bfocus:ring-|\bfocus-visible:ring|\bfocus-visible:outline|\bfocus:border-/i.test(ctx);
      if (!hasReplacement) {
        push(
          'a11y-focus-removed',
          'BLOCKER',
          lineNum,
          'Focus outline removed (`outline: none` / `outline-none`) without a `:focus-visible` replacement.',
          'Always pair outline removal with a high-contrast `focus-visible:ring-2` or `:focus-visible` outline so keyboard users stay oriented.'
        );
      }
    }

    // 12. copy-slop
    const copySlopMatch = line.match(
      /\b(?:lorem ipsum|dolor sit amet|consectetur adipiscing|elevate your workflow|seamless experience|tapestry of|delve into|supercharge your|unleash the power|game-changing|next-gen ai|Kestrel|Halcyon|Nexus AI|Aether AI|Luminary AI)\b/i
    );
    if (copySlopMatch && !isMarkdown) {
      push(
        'copy-slop',
        'WARN',
        lineNum,
        `Placeholder or cliché AI copy detected: "${copySlopMatch[0]}".`,
        'Replace with concrete domain-specific copy and real product/entity terminology.'
      );
    }

    // 13. token-raw-hex-sprawl (skip custom property declarations `--foo: #123456` and token files)
    if (!isTokenFile && !isMarkdown) {
      const isCustomPropDef = /^\s*--[A-Za-z0-9_-]+\s*:/.test(line);
      if (!isCustomPropDef) {
        const hexMatches = line.match(HEX_COLOR_RE);
        if (hexMatches) {
          for (let k = 0; k < hexMatches.length; k += 1) {
            rawHexCount += 1;
            if (rawHexCount === 7) rawHexExceedLine = lineNum;
          }
        }
      }
    }
  }

  // Emit file-level aggregated rules
  if (backdropCount >= 4) {
    push(
      'slop-backdrop-overuse',
      'WARN',
      fourthBackdropLine,
      `Excessive glassmorphism/backdrop blur (${backdropCount} occurrences in one file).`,
      'Limit `backdrop-filter` / `backdrop-blur` to at most 1-2 translucent chrome surfaces (e.g. sticky bar/modal) and use tonal surface layers elsewhere.'
    );
  }

  if (rawHexCount > 6) {
    push(
      'token-raw-hex-sprawl',
      'WARN',
      rawHexExceedLine,
      `${rawHexCount} raw hex color literals in component/style file outside token definitions.`,
      'Consolidate palette values into semantic CSS custom properties (`tokens.css` / `:root`) and reference tokens instead of raw hex literals.'
    );
  }

  // 9. a11y-reduced-motion (for CSS/SCSS/HTML/Vue/Svelte with animations or transitions)
  if (!isMarkdown) {
    const hasCssMotion =
      /@keyframes\b|\banimation(?:-name)?\s*:\s*(?!none\b)|\banimate-(?:spin|ping|pulse|bounce|\[)|\btransition\s*:\s*(?!none\b)|\btransition(?:-(?:all|colors|opacity|shadow|transform))?\b/i.test(
        content
      );
    const hasMotionGuard =
      /prefers-reduced-motion|\bmotion-reduce:/i.test(content);
    if (hasCssMotion && !hasMotionGuard) {
      const motionMatch = content.match(
        /@keyframes\b|\banimation(?:-name)?\s*:\s*(?!none\b)|\banimate-(?:spin|ping|pulse|bounce|\[)|\btransition\s*:\s*(?!none\b)|\btransition(?:-(?:all|colors|opacity|shadow|transform))?\b/i
      );
      const motionLine = motionMatch ? lineNumberAt(content, motionMatch.index) : 1;
      push(
        'a11y-reduced-motion',
        'WARN',
        motionLine,
        'Animations or transitions present without a `prefers-reduced-motion` / `motion-reduce:` guard.',
        'Add `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }` or Tailwind `motion-reduce:` variants.'
      );
    }
  }

  // HTML/JSX/Vue/Svelte markup rules (10, 11, 14, 15)
  if (['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte'].includes(ext)) {
    // 10. a11y-icon-button-label
    const buttonRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
    let m;
    while ((m = buttonRe.exec(content)) !== null) {
      const attrs = m[1];
      const inner = m[2];
      const hasSvgOrIcon = /<svg\b|<[A-Z][A-Za-z0-9]*Icon\b/i.test(inner);
      if (!hasSvgOrIcon) continue;
      const hasAccessibleAttr = /\b(?:aria-label|aria-labelledby|title)\s*=/i.test(attrs);
      const hasSrOnly = /\b(?:sr-only|visually-hidden)\b/i.test(inner);
      // Strip SVG blocks and HTML tags to see if visible text remains
      const withoutSvg = inner.replace(/<svg\b[\s\S]*?<\/svg>/gi, '');
      const visibleText = withoutSvg
        .replace(/<[^>]+>/g, ' ')
        .replace(/\{[^}]*\}/g, ' ')
        .trim();
      if (!hasAccessibleAttr && !hasSrOnly && visibleText.length === 0) {
        push(
          'a11y-icon-button-label',
          'BLOCKER',
          lineNumberAt(content, m.index),
          'Icon-only `<button>` lacks an accessible name (`aria-label`, `title`, or `sr-only` text).',
          'Add `aria-label="Describe action"` on the `<button>` and `aria-hidden="true"` on the decorative `<svg>`.'
        );
      }
    }

    // 11. a11y-img-alt
    const imgRe = /<img\b([^>]*?)\/?>/gi;
    while ((m = imgRe.exec(content)) !== null) {
      const attrs = m[1];
      const hasAlt = /\balt\s*=/i.test(attrs);
      const isHiddenDeco = /\baria-hidden\s*=\s*["']true["']/i.test(attrs) && /\brole\s*=\s*["'](?:presentation|none)["']/i.test(attrs);
      if (!hasAlt && !isHiddenDeco) {
        push(
          'a11y-img-alt',
          'BLOCKER',
          lineNumberAt(content, m.index),
          '`<img>` element is missing an `alt` attribute.',
          'Provide descriptive `alt="..."` text for informative images, or explicit `alt=""` for purely decorative images.'
        );
      }
    }

    // 14. cta-competing-primary
    const sectionRe = /<(section|header|main|nav)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    const primaryCtaMarkerRe =
      /<(?:button|a|Button)\b[^>]*(?:\b(?:btn-primary|button-primary|cta-primary)\b|\bdata-cta\s*=\s*["']primary["']|\bvariant\s*=\s*["']primary["'])[^>]*>/gi;
    const checkedRanges = [];
    while ((m = sectionRe.exec(content)) !== null) {
      const body = m[2];
      // Skip outer containers that wrap nested sections (check leaf sections cleanly)
      if (/<section\b/i.test(body)) continue;
      checkedRanges.push([m.index, m.index + m[0].length]);
      const ctas = [...body.matchAll(primaryCtaMarkerRe)];
      if (ctas.length > 2) {
        push(
          'cta-competing-primary',
          'WARN',
          lineNumberAt(content, m.index + ctas[2].index),
          `${ctas.length} competing primary CTAs inside a single <${m[1]}> region.`,
          'Keep 1 clear primary CTA per viewport section and demote secondary actions to ghost/outline/link styles.'
        );
      }
    }
    if (checkedRanges.length === 0) {
      const ctas = [...content.matchAll(primaryCtaMarkerRe)];
      if (ctas.length > 2) {
        push(
          'cta-competing-primary',
          'WARN',
          lineNumberAt(content, ctas[2].index),
          `${ctas.length} competing primary CTAs detected in the same view.`,
          'Keep 1 primary CTA per viewport section and demote secondary actions to secondary/ghost hierarchy.'
        );
      }
    }

    // 15. emoji-as-ui-icon (raw emoji inside <button>, <a>, or <nav> items; excludes plain arrows U+2190-U+21FF)
    const chromeRe = /<(button|a)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    while ((m = chromeRe.exec(content)) !== null) {
      const innerText = m[2].replace(/<[^>]+>/g, '');
      if (hasUiEmoji(innerText)) {
        push(
          'emoji-as-ui-icon',
          'WARN',
          lineNumberAt(content, m.index),
          `Raw Unicode emoji used inside <${m[1]}> UI chrome control.`,
          'Replace UI chrome emoji with consistent vector icons (Lucide, Tabler Outline, or Hugeicons) for predictable rendering across platforms.'
        );
      }
    }
  }

  return findings;
}

function formatHuman(summary, findings) {
  const lines = [
    `Preflight Lint: ${summary.filesScanned} file(s) scanned | BLOCKER: ${summary.blockers} | WARN: ${summary.warnings} | INFO: ${summary.infos}`,
  ];
  for (const f of findings) {
    lines.push(`  [${f.severity}] ${f.file}:${f.line} (${f.rule})`);
    lines.push(`    ${f.message}`);
    if (f.snippet) lines.push(`    > ${f.snippet}`);
    lines.push(`    Fix: ${f.hint}`);
  }
  if (findings.length === 0) {
    lines.push('  All Gate-0 preflight checks passed.');
  }
  return lines.join('\n');
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    console.error('Run with --help for usage.');
    process.exitCode = 2;
    return;
  }

  if (opts.help) {
    console.log(HELP_TEXT);
    process.exitCode = 0;
    return;
  }

  if (!opts.target) {
    console.error('Error: missing <file-or-dir> argument.');
    console.error('Run with --help for usage.');
    process.exitCode = 2;
    return;
  }

  const resolvedTarget = path.resolve(opts.target);
  if (!fs.existsSync(resolvedTarget)) {
    console.error(`Error: target path does not exist: ${resolvedTarget}`);
    process.exitCode = 2;
    return;
  }

  const files = collectFiles(resolvedTarget);
  const allFindings = [];
  for (const f of files) {
    allFindings.push(...lintFile(f, opts));
  }

  const blockers = allFindings.filter((f) => f.severity === 'BLOCKER').length;
  const warnings = allFindings.filter((f) => f.severity === 'WARN').length;
  const infos = allFindings.filter((f) => f.severity === 'INFO').length;

  const summary = {
    target: resolvedTarget,
    filesScanned: files.length,
    blockers,
    warnings,
    infos,
    strict: opts.strict,
    passed: blockers === 0 && (!opts.strict || warnings === 0),
  };

  if (opts.json) {
    console.log(JSON.stringify({ summary, findings: allFindings }, null, 2));
  } else {
    console.log(formatHuman(summary, allFindings));
  }

  process.exitCode = summary.passed ? 0 : 1;
}

main();
