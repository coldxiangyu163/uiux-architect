#!/usr/bin/env bash
# install-skills.sh — Idempotent, zero-hardcoded-path cross-agent symlink installer for beauti skills.
#
# Architecture:
#   Single Source of Truth: $HOME/.agents/skills/{uiux-architect,uiux-finish-gate}
#     (natively scanned by agy, pi, omp, amp — NO duplicate copies in ~/.pi/agent/skills or ~/.omp/agent/skills!)
#   Downstream Agent Symlinks (pointing to $HOME/.agents/skills/<skill>):
#     ~/.claude/skills/, ~/.codex/skills/, ~/.gemini/skills/, ~/.config/opencode/skills/,
#     ~/.hermes/skills/, ~/.cursor/skills/, ~/.copilot/skills/
#   CLI Symlink:
#     ~/.local/bin/beauti-design -> <repo>/bin/beauti-design

set -euo pipefail

resolve_realpath() {
  local target="$1"
  if command -v readlink >/dev/null 2>&1 && readlink -f "$target" >/dev/null 2>&1; then
    readlink -f "$target"
    return 0
  fi
  if command -v python3 >/dev/null 2>&1; then
    python3 -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "$target"
    return 0
  fi
  local dir
  while [ -L "$target" ]; do
    dir="$(cd -P "$(dirname "$target")" && pwd)"
    target="$(readlink "$target")"
    [[ "$target" != /* ]] && target="$dir/$target"
  done
  dir="$(cd -P "$(dirname "$target")" && pwd)"
  printf '%s/%s\n' "$dir" "$(basename "$target")"
}

SELF_REALPATH="$(resolve_realpath "${BASH_SOURCE[0]}")"
BIN_DIR="$(dirname "$SELF_REALPATH")"
REPO_ROOT="$(dirname "$BIN_DIR")"

SKILLS=("uiux-architect" "uiux-finish-gate")
CLI_SRC="$REPO_ROOT/bin/beauti-design"

# Downstream global targets that do NOT natively scan ~/.agents/skills/
# NOTE: ~/.pi/agent/skills/ and ~/.omp/agent/skills/ are DELIBERATELY omitted!
# Both `pi` and `omp` natively scan ~/.agents/skills/; duplicating symlinks inside
# ~/.pi/agent/skills/ or ~/.omp/agent/skills/ causes duplicate skill registration and drift.
DOWNSTREAM_AGENTS=(
  "claude:$HOME/.claude/skills"
  "codex:$HOME/.codex/skills"
  "gemini:$HOME/.gemini/skills"
  "opencode:$HOME/.config/opencode/skills"
  "hermes:$HOME/.hermes/skills"
  "cursor:$HOME/.cursor/skills"
  "copilot:$HOME/.copilot/skills"
)

MODE=""
PROJECT_DIR=""
DRY_RUN=0
JSON_OUT=0

usage() {
  cat <<EOF
install-skills.sh — Cross-agent symlink installer for beauti UI/UX skills & CLI

Usage:
  install-skills.sh --global [--dry-run]
  install-skills.sh --project <dir> [--dry-run]
  install-skills.sh --check [--project <dir>] [--json]
  install-skills.sh --uninstall [--project <dir>] [--dry-run]

Options:
  --global           Install skills into \$HOME/.agents/skills (SSOT), symlink to 7 downstream
                     agent skill dirs (claude/codex/gemini/opencode/hermes/cursor/copilot),
                     and symlink beauti-design into \$HOME/.local/bin/beauti-design.
                     (pi & omp read \$HOME/.agents/skills natively — deliberately not duplicated.)
  --project <dir>    Install project-scoped skills into <dir>/.agents/skills and <dir>/.claude/skills
  --check            Display installation status matrix across all agent targets and CLI
  --uninstall        Safely remove ONLY symlinks managed by this repository (never touches user files)
  --dry-run          Print planned operations without modifying the filesystem
  --json             Emit machine-readable JSON (with --check)
  -h, --help         Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --global)
      MODE="global"
      shift
      ;;
    --project)
      if [[ -z "${2:-}" ]]; then
        echo "Error: --project requires a directory path." >&2
        exit 2
      fi
      [[ -z "$MODE" ]] && MODE="project"
      PROJECT_DIR="$2"
      shift 2
      ;;
    --project=*)
      [[ -z "$MODE" ]] && MODE="project"
      PROJECT_DIR="${1#--project=}"
      shift
      ;;
    --check)
      MODE="check"
      shift
      ;;
    --uninstall)
      MODE="uninstall"
      shift
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --json)
      JSON_OUT=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Error: unknown option '$1'." >&2
      echo "Run with --help for usage." >&2
      exit 2
      ;;
  esac
done

if [[ -z "$MODE" ]]; then
  usage
  exit 2
fi

is_owned_symlink() {
  local link_path="$1"
  [[ -L "$link_path" ]] || return 1
  local resolved
  resolved="$(resolve_realpath "$link_path" 2>/dev/null || true)"
  [[ -n "$resolved" && ( "$resolved" == "$REPO_ROOT" || "$resolved" == "$REPO_ROOT/"* ) ]]
}

ensure_symlink() {
  local src="$1"
  local dst="$2"
  local label="$3"
  local dst_dir
  dst_dir="$(dirname "$dst")"

  if [[ -L "$dst" ]]; then
    local cur_target
    cur_target="$(readlink "$dst")"
    if [[ "$cur_target" == "$src" ]]; then
      printf '  [OK]      %-16s %s -> %s (already linked)\n' "$label" "$dst" "$src"
      return 0
    fi
    if is_owned_symlink "$dst"; then
      if [[ "$DRY_RUN" -eq 1 ]]; then
        printf '  [DRY-RUN] %-16s update symlink %s -> %s\n' "$label" "$dst" "$src"
      else
        ln -sfn "$src" "$dst"
        printf '  [UPDATED] %-16s %s -> %s\n' "$label" "$dst" "$src"
      fi
      return 0
    fi
    printf '  [SKIP]    %-16s %s points to external target (%s); refusing to overwrite\n' "$label" "$dst" "$cur_target" >&2
    return 1
  elif [[ -e "$dst" ]]; then
    printf '  [SKIP]    %-16s %s exists as a real file/directory; refusing to overwrite\n' "$label" "$dst" >&2
    return 1
  fi

  if [[ "$DRY_RUN" -eq 1 ]]; then
    printf '  [DRY-RUN] %-16s mkdir -p %s && ln -s %s %s\n' "$label" "$dst_dir" "$src" "$dst"
  else
    mkdir -p "$dst_dir"
    ln -s "$src" "$dst"
    printf '  [LINKED]  %-16s %s -> %s\n' "$label" "$dst" "$src"
  fi
  return 0
}

remove_owned_symlink() {
  local dst="$1"
  local label="$2"
  if [[ ! -L "$dst" ]]; then
    if [[ -e "$dst" ]]; then
      printf '  [KEEP]    %-16s %s (not a symlink; untouched)\n' "$label" "$dst"
    else
      printf '  [ABSENT]  %-16s %s\n' "$label" "$dst"
    fi
    return 0
  fi

  if is_owned_symlink "$dst"; then
    if [[ "$DRY_RUN" -eq 1 ]]; then
      printf '  [DRY-RUN] %-16s rm %s\n' "$label" "$dst"
    else
      rm "$dst"
      printf '  [REMOVED] %-16s %s\n' "$label" "$dst"
    fi
  else
    printf '  [KEEP]    %-16s %s -> %s (belongs to another source; untouched)\n' "$label" "$dst" "$(readlink "$dst")"
  fi
}

install_global() {
  local errors=0
  local ssot_dir="$HOME/.agents/skills"
  local cli_dst="$HOME/.local/bin/beauti-design"

  echo "Installing beauti skills globally (HOME=$HOME, repo=$REPO_ROOT)"
  [[ "$DRY_RUN" -eq 1 ]] && echo "  (dry-run mode — no filesystem changes will be made)"

  echo ""
  echo "1. Single Source of Truth (~/.agents/skills — natively read by agy, pi, omp, amp):"
  for skill in "${SKILLS[@]}"; do
    local repo_skill="$REPO_ROOT/skills/$skill"
    if [[ ! -d "$repo_skill" ]]; then
      printf '  [WARN]    %-16s source directory not found yet: %s\n' "$skill" "$repo_skill" >&2
      errors=1
      continue
    fi
    ensure_symlink "$repo_skill" "$ssot_dir/$skill" "ssot:$skill" || errors=1
  done

  echo ""
  echo "2. Downstream Agent Skill Directories (linked from ~/.agents/skills):"
  echo "   (Skipping ~/.pi/agent/skills & ~/.omp/agent/skills intentionally — pi & omp scan ~/.agents/skills natively.)"
  for entry in "${DOWNSTREAM_AGENTS[@]}"; do
    local agent="${entry%%:*}"
    local target_dir="${entry#*:}"
    for skill in "${SKILLS[@]}"; do
      local ssot_skill="$ssot_dir/$skill"
      if [[ ! -d "$REPO_ROOT/skills/$skill" ]]; then
        continue
      fi
      ensure_symlink "$ssot_skill" "$target_dir/$skill" "${agent}:${skill}" || errors=1
    done
  done

  echo ""
  echo "3. CLI Wrapper (~/.local/bin/beauti-design):"
  ensure_symlink "$CLI_SRC" "$cli_dst" "cli" || errors=1

  if [[ ":$PATH:" != *":$HOME/.local/bin:"* ]]; then
    echo ""
    echo "Note: $HOME/.local/bin is not currently on PATH. Add it to your shell profile to invoke 'beauti-design' directly."
  fi

  return "$errors"
}

install_project() {
  local proj_abs
  proj_abs="$(cd "$PROJECT_DIR" 2>/dev/null && pwd || true)"
  if [[ -z "$proj_abs" || ! -d "$proj_abs" ]]; then
    echo "Error: project directory does not exist: $PROJECT_DIR" >&2
    exit 2
  fi

  local errors=0
  local ssot_dir="$proj_abs/.agents/skills"
  local claude_dir="$proj_abs/.claude/skills"

  echo "Installing beauti skills into project: $proj_abs"
  [[ "$DRY_RUN" -eq 1 ]] && echo "  (dry-run mode — no filesystem changes will be made)"

  for skill in "${SKILLS[@]}"; do
    local repo_skill="$REPO_ROOT/skills/$skill"
    if [[ ! -d "$repo_skill" ]]; then
      printf '  [WARN]    %-16s source directory not found yet: %s\n' "$skill" "$repo_skill" >&2
      errors=1
      continue
    fi
    ensure_symlink "$repo_skill" "$ssot_dir/$skill" "proj:.agents" || errors=1
    ensure_symlink "$ssot_dir/$skill" "$claude_dir/$skill" "proj:.claude" || errors=1
  done

  return "$errors"
}

uninstall_targets() {
  if [[ -n "$PROJECT_DIR" ]]; then
    local proj_abs
    proj_abs="$(cd "$PROJECT_DIR" 2>/dev/null && pwd || true)"
    if [[ -z "$proj_abs" || ! -d "$proj_abs" ]]; then
      echo "Error: project directory does not exist: $PROJECT_DIR" >&2
      exit 2
    fi
    echo "Uninstalling beauti symlinks from project: $proj_abs"
    for skill in "${SKILLS[@]}"; do
      remove_owned_symlink "$proj_abs/.claude/skills/$skill" "proj:.claude"
      remove_owned_symlink "$proj_abs/.agents/skills/$skill" "proj:.agents"
    done
    return 0
  fi

  echo "Uninstalling global beauti symlinks (HOME=$HOME, repo=$REPO_ROOT)"
  for entry in "${DOWNSTREAM_AGENTS[@]}"; do
    local agent="${entry%%:*}"
    local target_dir="${entry#*:}"
    for skill in "${SKILLS[@]}"; do
      remove_owned_symlink "$target_dir/$skill" "${agent}:${skill}"
    done
  done

  for skill in "${SKILLS[@]}"; do
    remove_owned_symlink "$HOME/.agents/skills/$skill" "ssot:$skill"
  done

  remove_owned_symlink "$HOME/.local/bin/beauti-design" "cli"
}

status_of_path() {
  local p="$1"
  if [[ -L "$p" ]]; then
    if is_owned_symlink "$p"; then
      if [[ -e "$p" ]]; then
        echo "LINKED"
      else
        echo "BROKEN"
      fi
    else
      echo "EXTERNAL"
    fi
  elif [[ -e "$p" ]]; then
    echo "CONFLICT"
  else
    echo "MISSING"
  fi
}

check_status() {
  if [[ "$JSON_OUT" -eq 1 ]]; then
    # Use python3 stdlib for guaranteed valid JSON serialization
    python3 - "$REPO_ROOT" "$HOME" "$PROJECT_DIR" <<'PYEOF'
import json, os, sys

repo_root, home, proj = sys.argv[1], sys.argv[2], sys.argv[3]
skills = ["uiux-architect", "uiux-finish-gate"]

def check_link(p):
    if os.path.islink(p):
        resolved = os.path.realpath(p)
        owned = resolved == repo_root or resolved.startswith(repo_root + os.sep)
        if owned:
            return {"status": "LINKED" if os.path.exists(p) else "BROKEN", "path": p, "target": os.readlink(p)}
        return {"status": "EXTERNAL", "path": p, "target": os.readlink(p)}
    if os.path.exists(p):
        return {"status": "CONFLICT", "path": p}
    return {"status": "MISSING", "path": p}

out = {"repoRoot": repo_root, "home": home, "skills": {}}

if proj:
    proj_abs = os.path.abspath(proj)
    out["scope"] = "project"
    out["projectDir"] = proj_abs
    for label, base in [(".agents", os.path.join(proj_abs, ".agents", "skills")), (".claude", os.path.join(proj_abs, ".claude", "skills"))]:
        out["skills"][label] = {s: check_link(os.path.join(base, s)) for s in skills}
else:
    out["scope"] = "global"
    targets = [
        ("ssot (agy/pi/omp/amp)", os.path.join(home, ".agents", "skills")),
        ("claude", os.path.join(home, ".claude", "skills")),
        ("codex", os.path.join(home, ".codex", "skills")),
        ("gemini", os.path.join(home, ".gemini", "skills")),
        ("opencode", os.path.join(home, ".config", "opencode", "skills")),
        ("hermes", os.path.join(home, ".hermes", "skills")),
        ("cursor", os.path.join(home, ".cursor", "skills")),
        ("copilot", os.path.join(home, ".copilot", "skills")),
    ]
    for label, base in targets:
        out["skills"][label] = {s: check_link(os.path.join(base, s)) for s in skills}
    out["notes"] = {
        "pi": "Native via ~/.agents/skills (no duplicate in ~/.pi/agent/skills)",
        "omp": "Native via ~/.agents/skills (no duplicate in ~/.omp/agent/skills)",
    }
    cli_path = os.path.join(home, ".local", "bin", "beauti-design")
    out["cli"] = check_link(cli_path)
    out["cli"]["inPath"] = os.path.join(home, ".local", "bin") in os.environ.get("PATH", "").split(os.pathsep)

print(json.dumps(out, indent=2))
PYEOF
    return 0
  fi

  if [[ -n "$PROJECT_DIR" ]]; then
    local proj_abs
    proj_abs="$(cd "$PROJECT_DIR" 2>/dev/null && pwd || echo "$PROJECT_DIR")"
    echo "Beauti Project Skill Status ($proj_abs)"
    printf '  %-24s %-16s %-16s\n' "TARGET" "uiux-architect" "uiux-finish-gate"
    printf '  %-24s %-16s %-16s\n' "------------------------" "----------------" "----------------"
    printf '  %-24s %-16s %-16s\n' ".agents/skills" \
      "$(status_of_path "$proj_abs/.agents/skills/uiux-architect")" \
      "$(status_of_path "$proj_abs/.agents/skills/uiux-finish-gate")"
    printf '  %-24s %-16s %-16s\n' ".claude/skills" \
      "$(status_of_path "$proj_abs/.claude/skills/uiux-architect")" \
      "$(status_of_path "$proj_abs/.claude/skills/uiux-finish-gate")"
    return 0
  fi

  echo "Beauti Global Skill Status Matrix (HOME=$HOME)"
  printf '  %-24s %-16s %-16s %s\n' "AGENT TARGET" "uiux-architect" "uiux-finish-gate" "PATH"
  printf '  %-24s %-16s %-16s %s\n' "------------------------" "----------------" "----------------" "------------------------------"
  printf '  %-24s %-16s %-16s %s\n' "ssot (agy/pi/omp/amp)" \
    "$(status_of_path "$HOME/.agents/skills/uiux-architect")" \
    "$(status_of_path "$HOME/.agents/skills/uiux-finish-gate")" \
    "$HOME/.agents/skills"

  for entry in "${DOWNSTREAM_AGENTS[@]}"; do
    local agent="${entry%%:*}"
    local target_dir="${entry#*:}"
    printf '  %-24s %-16s %-16s %s\n' "$agent" \
      "$(status_of_path "$target_dir/uiux-architect")" \
      "$(status_of_path "$target_dir/uiux-finish-gate")" \
      "$target_dir"
  done

  printf '  %-24s %-16s %-16s %s\n' "pi / omp (deduped)" "NATIVE-SSOT" "NATIVE-SSOT" "(scans ~/.agents/skills; no copy in ~/.{pi,omp}/agent/skills)"
  echo ""
  local cli_status
  cli_status="$(status_of_path "$HOME/.local/bin/beauti-design")"
  local path_note="not in PATH"
  [[ ":$PATH:" == *":$HOME/.local/bin:"* ]] && path_note="in PATH"
  printf '  CLI wrapper: %-10s (%s — %s)\n' "$cli_status" "$HOME/.local/bin/beauti-design" "$path_note"
}

case "$MODE" in
  global)
    install_global
    ;;
  project)
    install_project
    ;;
  check)
    check_status
    ;;
  uninstall)
    uninstall_targets
    ;;
esac
