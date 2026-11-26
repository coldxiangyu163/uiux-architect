#!/usr/bin/env node
/**
 * entropy-seed.mjs — Cryptographic Exploration Seed & Anti-Collision Appearance Ledger.
 *
 * Pure Node 22+ built-ins only. Zero hardcoded user paths, zero network calls.
 * NEVER stores or enforces global default aesthetics — ONLY tracks project appearance
 * fingerprints to detect consecutive visual cloning across recent projects.
 *
 * Usage:
 *   node entropy-seed.mjs [--project NAME] [--record-fingerprint JSON] [--ledger PATH] [--json] [--help]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const HELP_TEXT = `entropy-seed.mjs — Cryptographic Exploration Seed & Anti-Collision Appearance Ledger

Usage:
  entropy-seed.mjs [options]

Options:
  --project <name>             Project identifier for context/recording
  --record-fingerprint <json>  Append a project appearance fingerprint JSON to the anti-collision ledger
                               Example: '{"palette":"warm-paper-vermilion","typography":"inter-noto","layout":"editorial-grid"}'
  --ledger <path>              Custom ledger JSONL path (default: $XDG_CONFIG_HOME/beauti/appearance-ledger.jsonl)
  --json                       Emit machine-readable JSON output
  -h, --help                   Show this help message

Notes:
  - The generated seed is an internal exploration coordinate ONLY; never print it in user-facing UI.
  - Provocation axes suggest fresh structural directions; always stay faithful to domain & ergonomics.
  - The ledger strictly prevents consecutive project cloning; it never imposes a global default style.
`;

const AXES = {
  surfaceContrast: [
    {
      id: 'layered-tonal-steps',
      guidance: 'Differentiate planes via subtle stepped luminance surfaces with minimal 1px hairline borders.',
    },
    {
      id: 'crisp-hairline-separation',
      guidance: 'Use ultra-clean flat planes separated by 1px translucent hairlines and clear typographic weight shifts.',
    },
    {
      id: 'soft-tinted-trays',
      guidance: 'Use borderless outer tonal trays paired with neutral inner reading liners for grouped modules.',
    },
    {
      id: 'high-contrast-print-planes',
      guidance: 'Use warm archival/editorial canvas contrast with crisp structural rules and deliberate negative space.',
    },
  ],
  layoutRhythm: [
    {
      id: 'asymmetric-split-rail',
      guidance: 'Pair a narrow utility/navigation rail with an asymmetric primary workspace and contextual inspector.',
    },
    {
      id: 'dense-fixed-track-tabular',
      guidance: 'Align scannable records on fixed column tracks so status, IDs, and primary actions scan vertically.',
    },
    {
      id: 'editorial-column-with-marginalia',
      guidance: 'Lead with a generous reading/narrative spine flanked by calm metadata or guided companion marginalia.',
    },
    {
      id: 'floating-dock-with-open-canvas',
      guidance: 'Give >=75% of the viewport to the live canvas/stage and anchor input controls in a compact floating dock.',
    },
    {
      id: 'progressive-disclosure-ladder',
      guidance: 'Expose top-level orientation first (Overview -> Focus -> Deep Dive) and drill inline instead of stacking modals.',
    },
  ],
  densityBias: [
    {
      id: 'operator-compact',
      guidance: 'Prioritize scannable information throughput per fold while eliminating decorative chrome.',
    },
    {
      id: 'balanced-workbench',
      guidance: 'Maintain desktop tool ergonomics (14px-15px controls, disciplined 8px/12px/16px rhythm, generous click targets).',
    },
    {
      id: 'editorial-breathing-room',
      guidance: 'Give headlines, data callouts, and key decisions decisive whitespace so one focal point dominates.',
    },
    {
      id: 'calm-studio-focus',
      guidance: 'Hide secondary knobs until needed so the active artifact or creative output commands attention.',
    },
  ],
  signatureAccentRole: [
    {
      id: 'single-focal-hero-1-of-N',
      guidance: 'Hold the accent back across the grid and deploy it as one solid focal card/action (1-of-N gravity).',
    },
    {
      id: 'rationed-prestige-cta-only',
      guidance: 'Keep the UI largely achromatic and ration the primary accent strictly to the main CTA and active selection.',
    },
    {
      id: 'semantic-status-bar-accent',
      guidance: 'Express color primarily through thin 2px semantic rails, subtle indicators, and state badges rather than heavy fills.',
    },
    {
      id: 'warm-hardware-trim-focus',
      guidance: 'Apply one domain-grounded metallic/material accent on focus borders, active dock trims, and primary controls.',
    },
    {
      id: 'monochrome-with-one-human-touch',
      guidance: 'Pair a disciplined monochrome system with one subtle human signature (e.g. bespoke avatar, micro-annotation, or craft detail).',
    },
  ],
};

function defaultLedgerPath() {
  const xdg = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
  return path.join(xdg, 'beauti', 'appearance-ledger.jsonl');
}

function parseArgs(argv) {
  const opts = {
    project: null,
    recordFingerprint: null,
    ledger: defaultLedgerPath(),
    json: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--project') {
      opts.project = argv[++i];
      if (!opts.project) throw new Error('--project requires a value');
    } else if (arg.startsWith('--project=')) {
      opts.project = arg.slice('--project='.length);
    } else if (arg === '--record-fingerprint') {
      opts.recordFingerprint = argv[++i];
      if (!opts.recordFingerprint) throw new Error('--record-fingerprint requires a JSON string');
    } else if (arg.startsWith('--record-fingerprint=')) {
      opts.recordFingerprint = arg.slice('--record-fingerprint='.length);
    } else if (arg === '--ledger') {
      opts.ledger = path.resolve(argv[++i] || '');
      if (!opts.ledger) throw new Error('--ledger requires a path');
    } else if (arg.startsWith('--ledger=')) {
      opts.ledger = path.resolve(arg.slice('--ledger='.length));
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      throw new Error(`Unexpected positional argument: ${arg}`);
    }
  }
  return opts;
}

function readLedger(ledgerPath) {
  if (!fs.existsSync(ledgerPath)) return [];
  const raw = fs.readFileSync(ledgerPath, 'utf8');
  const entries = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      entries.push(JSON.parse(trimmed));
    } catch {
      // Ignore malformed trailing line cleanly
    }
  }
  return entries;
}

function normalizeFingerprint(raw) {
  const str = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');
  const surfaceAccent = [str(raw.surface), str(raw.accent)].filter(Boolean).join('+');
  const palette = str(raw.palette) || str(raw.palette_family) || str(raw.paletteFamily) || surfaceAccent;
  const typography =
    str(raw.typography) ||
    str(raw.typography_family) ||
    str(raw.typographyFamily) ||
    str(raw.displayFont) ||
    str(raw.display_font) ||
    str(raw.font) ||
    str(raw.fonts);
  const layout =
    str(raw.layout) ||
    str(raw.layout_archetype) ||
    str(raw.layoutArchetype) ||
    str(raw.archetype);
  const theme = str(raw.theme) || str(raw.mode) || str(raw.colorScheme) || str(raw.color_scheme);
  return { palette, typography, layout, theme };
}

function fingerprintSignature(entry) {
  const fp = normalizeFingerprint(entry.fingerprint || entry);
  const norm = (v) => String(v || '').trim().toLowerCase();
  return [norm(fp.palette), norm(fp.typography), norm(fp.layout), norm(fp.theme)].join('|');
}

function detectCollisions(recentEntries, newEntry) {
  const warnings = [];
  const lastThree = recentEntries.slice(-3);

  if (newEntry) {
    const newSig = fingerprintSignature(newEntry);
    const matching = lastThree.filter((e) => fingerprintSignature(e) === newSig && newSig !== '|||');
    if (matching.length > 0) {
      const names = matching.map((m) => m.project || 'unnamed').join(', ');
      warnings.push({
        code: 'fingerprint-repeat-collision',
        message: `Recorded fingerprint matches recent project(s): ${names}.`,
        hint: 'Pivot at least two of (palette, typography, layout) to keep visual worlds project-specific.',
      });
    }
  }

  if (lastThree.length >= 3) {
    const sigs = lastThree.map(fingerprintSignature).filter((s) => s !== '|||');
    if (sigs.length === 3 && sigs[0] === sigs[1] && sigs[1] === sigs[2]) {
      warnings.push({
        code: 'consecutive-3-project-monoculture',
        message: 'The last 3 recorded projects share the exact same palette/typography/layout fingerprint.',
        hint: 'Deliberately choose a distinct surface temperature, typographic pairing, or layout rhythm for this project (while remaining domain-faithful).',
      });
    }
  }

  return { lastThree, warnings };
}

function generateProvocation() {
  const bytes = crypto.randomBytes(12);
  const seed = bytes.toString('hex');

  const pick = (arr, offset) => arr[bytes.readUInt16BE(offset) % arr.length];

  return {
    seed,
    provocationAxes: {
      surfaceContrast: pick(AXES.surfaceContrast, 0),
      layoutRhythm: pick(AXES.layoutRhythm, 2),
      densityBias: pick(AXES.densityBias, 4),
      signatureAccentRole: pick(AXES.signatureAccentRole, 6),
    },
    domainFaithfulnessGuard:
      'Use these axes only to break mean-collapse during 0->1 exploration. Never display the seed string in UI, and override any axis that clashes with domain conventions or user ergonomics.',
  };
}

function formatHuman(out) {
  const lines = [
    `Exploration Seed: ${out.seed}${out.project ? ` (project: ${out.project})` : ''}`,
    'Provocation Axes (domain-faithful exploration coordinates):',
    `  • surfaceContrast:     ${out.provocationAxes.surfaceContrast.id} — ${out.provocationAxes.surfaceContrast.guidance}`,
    `  • layoutRhythm:        ${out.provocationAxes.layoutRhythm.id} — ${out.provocationAxes.layoutRhythm.guidance}`,
    `  • densityBias:         ${out.provocationAxes.densityBias.id} — ${out.provocationAxes.densityBias.guidance}`,
    `  • signatureAccentRole: ${out.provocationAxes.signatureAccentRole.id} — ${out.provocationAxes.signatureAccentRole.guidance}`,
    `Guard: ${out.domainFaithfulnessGuard}`,
    `Ledger: ${out.ledger.path} (${out.ledger.totalEntries} recorded)`,
  ];

  if (out.recorded) {
    lines.push(`Recorded fingerprint for "${out.recorded.project}".`);
  }
  if (out.ledger.recentFingerprints.length > 0) {
    lines.push('Recent Project Fingerprints (avoid cloning):');
    for (const r of out.ledger.recentFingerprints) {
      const fp = r.fingerprint || {};
      lines.push(
        `  - ${r.project || 'unnamed'}: palette=${fp.palette || '-'}, typography=${fp.typography || '-'}, layout=${fp.layout || '-'}${fp.theme ? `, theme=${fp.theme}` : ''}`
      );
    }
  }
  for (const w of out.ledger.collisionWarnings) {
    lines.push(`[WARN:${w.code}] ${w.message}`);
    lines.push(`  Action: ${w.hint}`);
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

  const prov = generateProvocation();
  const priorEntries = readLedger(opts.ledger);
  let recordedEntry = null;

  if (opts.recordFingerprint !== null) {
    let parsedFp;
    try {
      parsedFp = JSON.parse(opts.recordFingerprint);
      if (typeof parsedFp !== 'object' || parsedFp === null || Array.isArray(parsedFp)) {
        throw new Error('Fingerprint must be a JSON object');
      }
    } catch (err) {
      console.error(`Error: invalid --record-fingerprint JSON: ${err.message}`);
      process.exitCode = 2;
      return;
    }

    const normalized = normalizeFingerprint(parsedFp);
    const hasAnyValue = Object.values(normalized).some((v) => v.length > 0);
    if (!hasAnyValue) {
      console.error(
        'Error: --record-fingerprint must include at least one recognized non-empty field ' +
          '(canonical: palette, typography, layout, theme; aliases: palette_family, surface/accent, typography_family, displayFont, font, layout_archetype).'
      );
      process.exitCode = 2;
      return;
    }

    recordedEntry = {
      timestamp: new Date().toISOString(),
      project: opts.project || parsedFp.project || 'unnamed-project',
      seed: prov.seed,
      fingerprint: normalized,
    };
  }

  const { lastThree, warnings } = detectCollisions(priorEntries, recordedEntry);

  if (recordedEntry) {
    fs.mkdirSync(path.dirname(opts.ledger), { recursive: true });
    fs.appendFileSync(opts.ledger, `${JSON.stringify(recordedEntry)}\n`, 'utf8');
  }

  const recentAfter = recordedEntry ? [...priorEntries, recordedEntry].slice(-3) : lastThree;

  const output = {
    project: opts.project,
    ...prov,
    recorded: recordedEntry,
    ledger: {
      path: opts.ledger,
      totalEntries: priorEntries.length + (recordedEntry ? 1 : 0),
      recentFingerprints: recentAfter,
      collisionWarnings: warnings,
    },
  };

  if (opts.json) {
    console.log(JSON.stringify(output, null, 2));
  } else {
    console.log(formatHuman(output));
  }
  process.exitCode = 0;
}

main();
