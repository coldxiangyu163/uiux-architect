#!/usr/bin/env node
/**
 * ref-lookup.mjs — Offline-first Dynamic Design Reference, OSS Benchmark & Local DESIGN.md Lookup.
 *
 * Pure Node 22+ built-ins only. Zero silent network calls (network is ONLY accessed when --live is passed).
 * Zero hardcoded mandatory user paths; optional local DS directory via --local-ds-dir, BEAUTI_LOCAL_DS_DIR,
 * or read-only auto-detection of ~/AI/git/open-design/design-systems if present.
 *
 * Usage:
 *   node ref-lookup.mjs [query] [--source all|tier1|tier2|oss|local-ds] [--live] [--local-ds-dir PATH] [--limit N] [--json]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const HELP_TEXT = `ref-lookup.mjs — Offline-first Design Registry, Gallery, OSS Archetype & Local DESIGN.md Lookup

Usage:
  ref-lookup.mjs [query] [options]

Options:
  --source <src>        Filter source: all | tier1 | tier2 | oss | local-ds (default: all)
  --live                Explicitly query live Tier-1/Tier-2 machine endpoints (8s timeout; offline by default)
  --local-ds-dir <dir>  Override local design-systems directory (or set BEAUTI_LOCAL_DS_DIR)
  --limit <n>           Maximum results per section (default: 10)
  --json                Emit structured JSON output
  -h, --help            Show this help message

Examples:
  ref-lookup.mjs "motion micro-interaction" --source tier1
  ref-lookup.mjs "control plane dark" --source oss --json
  ref-lookup.mjs "linear" --source local-ds
  ref-lookup.mjs "sidebar" --live --limit 5
`;

// ---------------------------------------------------------------------------
// Curated Offline Index (grounded in verified Tier 1/2 endpoints & 8 OSS live inspections)
// ---------------------------------------------------------------------------

const TIER1_INDEX = [
  {
    id: 'ui-skills-registry',
    name: 'UI Skills Registry',
    source: 'tier1',
    url: 'https://www.ui-skills.com/skills/registry.txt',
    endpoints: [
      'https://www.ui-skills.com/skills/registry.txt',
      'https://www.ui-skills.com/llms.txt',
      'https://www.ui-skills.com/mcp',
      'https://www.ui-skills.com/design.md',
    ],
    format: 'TSV registry (844 skills) + MCP (list_skills/get_skill)',
    tags: ['skills', 'registry', 'mcp', 'typography', 'shadows', 'accessibility', 'design-engineering', 'emil', 'mengto', 'shadcn', 'review'],
    summary: 'Meta-registry of 844 narrow UI design engineering skills (Emil Kowalski, MengTo, Jakub Krehel, Addy Osmani, shadcn, ibelick). Fetch narrowly (max 1-3 skills).',
  },
  {
    id: 'vercel-design-md',
    name: 'Vercel Official design.md',
    source: 'tier1',
    url: 'https://vercel.com/design.md',
    endpoints: ['https://vercel.com/design.md'],
    format: 'Markdown DESIGN.md (40KB)',
    tags: ['design.md', 'anti-slop', 'reports', 'proposals', 'editorial', 'data', 'benchmarks', 'tokens', 'vercel'],
    summary: 'Canonical public DESIGN.md with 17 named anti-generated-design reflexes and semantic layout vocabulary for reports, comparisons, and decision pages.',
  },
  {
    id: 'reactbits',
    name: 'React Bits',
    source: 'tier1',
    url: 'https://reactbits.dev/llms.txt',
    endpoints: ['https://reactbits.dev/llms.txt'],
    format: 'llms.txt (105KB)',
    tags: ['react', 'motion', 'animation', 'text-effects', 'backgrounds', 'micro-interactions', 'components', 'tailwind'],
    summary: '100+ open-source React animated components, text animations, backgrounds, and micro-interactions across JS/TS x CSS/Tailwind.',
  },
  {
    id: 'aceternity-ui',
    name: 'Aceternity UI',
    source: 'tier1',
    url: 'https://ui.aceternity.com/api/components',
    endpoints: [
      'https://ui.aceternity.com/api/components',
      'https://ui.aceternity.com/llms.txt',
      'https://ui.aceternity.com/ai-recommendations',
    ],
    format: 'JSON API + llms.txt',
    tags: ['react', 'tailwind', 'motion', 'components', 'cards', 'hero', 'bento', 'aceternity', 'landing'],
    summary: '114-200+ Tailwind + Motion interactive UI components with a live JSON directory API.',
  },
  {
    id: '21st-dev',
    name: '21st.dev',
    source: 'tier1',
    url: 'https://21st.dev/llms.txt',
    endpoints: ['https://21st.dev/llms.txt'],
    format: 'llms.txt + MCP/CLI',
    tags: ['react', 'tailwind', 'components', 'templates', 'shadcn', 'blocks', 'ui'],
    summary: '12,000+ handcrafted React/Tailwind components and blocks with Find/Generate MCP.',
  },
  {
    id: '60fps-design',
    name: '60fps.design',
    source: 'tier1',
    url: 'https://60fps.design',
    endpoints: ['https://60fps.design/sitemap.xml', 'https://60fps.design/mcp'],
    format: 'Sitemap (3,437 URLs) + MCP',
    tags: ['motion', '60fps', 'animation', 'micro-interaction', 'gestures', 'transitions', 'mobile', 'ios', 'choreography'],
    summary: '2,150+ frame-by-frame 60fps interaction teardowns (Trigger -> Opening -> Beat -> Settle) across 499 top apps.',
  },
  {
    id: 'transitions-dev',
    name: 'Transitions.dev',
    source: 'tier1',
    url: 'https://transitions.dev',
    endpoints: ['https://transitions.dev'],
    format: 'Web + Skill + MCP',
    tags: ['transitions', 'motion', 'animation', 'jank', 'performance', 'micro-interaction', 'css'],
    summary: 'Production micro-transition patterns, Motion skills, and frame-jank troubleshooting.',
  },
  {
    id: 'motionsites-ai',
    name: 'MotionSites AI',
    source: 'tier1',
    url: 'https://motionsites.ai/api/mcp',
    endpoints: ['https://motionsites.ai/api/mcp', 'https://motionsites.ai'],
    format: 'MCP + Web Showcase',
    tags: ['motion', 'landing', 'dashboard', 'showcase', 'animation', 'mcp'],
    summary: 'High-motion landing page and dashboard pattern references accessible via MCP.',
  },
  {
    id: 'modern-web-guidance',
    name: 'GoogleChrome modern-web-guidance',
    source: 'tier1',
    url: 'https://github.com/GoogleChrome/modern-web-guidance',
    endpoints: ['https://github.com/GoogleChrome/modern-web-guidance'],
    format: 'CLI (npx modern-web-guidance@latest search/retrieve/legacy-scan)',
    tags: ['css', 'html', 'dialog', 'popover', 'anchor-positioning', 'view-transitions', 'subgrid', 'container-queries', 'forms', 'a11y', 'web-platform'],
    summary: 'Browser-vendor modern web platform guidance: native <dialog>, popover, CSS Anchor Positioning, View Transitions, Subgrid, Container Queries, form ergonomics.',
  },
];

const TIER2_INDEX = [
  {
    id: 'refero-styles',
    name: 'Refero Styles',
    source: 'tier2',
    url: 'https://styles.refero.design',
    endpoints: ['https://styles.refero.design', 'https://styles.refero.design/sitemaps/styles.xml'],
    tags: ['design.md', 'brand', 'tokens', 'stripe', 'linear', 'vercel', 'notion', 'palette', 'typography', 'styles'],
    summary: '1,341+ extracted real-product DESIGN.md specs (palettes, type scales, spacing, component patterns, atmosphere).',
  },
  {
    id: 'getdesign-md',
    name: 'GetDesign.md',
    source: 'tier2',
    url: 'https://getdesign.md',
    endpoints: ['https://getdesign.md', 'https://getdesign.md/sitemap.xml'],
    tags: ['design.md', 'brand', 'directory', 'tokens', 'industry', 'websites'],
    summary: '550+ real websites (980 sitemap URLs) distilled into agent-ready DESIGN.md specifications by industry/brand.',
  },
  {
    id: 'component-gallery',
    name: 'The Component Gallery',
    source: 'tier2',
    url: 'https://component.gallery/components/',
    endpoints: ['https://component.gallery/components/', 'https://component.gallery/design-systems/'],
    tags: ['components', 'design-systems', 'table', 'modal', 'tabs', 'datepicker', 'patterns', 'naming', 'accessibility'],
    summary: 'Encyclopedia comparing how world-class design systems name, structure, and implement core UI components.',
  },
  {
    id: 'navbar-gallery',
    name: 'Navbar Gallery',
    source: 'tier2',
    url: 'https://www.navbar.gallery/',
    endpoints: ['https://www.navbar.gallery/'],
    tags: ['navbar', 'navigation', 'header', 'ia', 'menu', 'cta'],
    summary: 'Focused gallery of real-world navigation bar IA, menu hierarchy, and CTA placement.',
  },
  {
    id: 'cta-gallery',
    name: 'CTA.gallery',
    source: 'tier2',
    url: 'https://www.cta.gallery/',
    endpoints: ['https://www.cta.gallery/'],
    tags: ['cta', 'conversion', 'landing', 'hero', 'marketing', 'buttons'],
    summary: 'Focused call-to-action section layouts and hierarchy patterns.',
  },
  {
    id: 'craftwork-design',
    name: 'Craftwork Curated',
    source: 'tier2',
    url: 'https://craftwork.design/curated/websites/',
    endpoints: ['https://craftwork.design/curated/websites/'],
    tags: ['websites', 'saas', 'ai', 'agency', 'ecommerce', 'inspiration', 'web-app'],
    summary: '2,900+ curated live websites and motion captures across SaaS, AI, Web App, Agency, and E-commerce.',
  },
  {
    id: 'curated-design',
    name: 'Curated.design',
    source: 'tier2',
    url: 'https://www.curated.design/',
    endpoints: ['https://www.curated.design/'],
    tags: ['inspiration', 'websites', 'style', 'industry', 'visual', 'editorial'],
    summary: 'Shipped website directory filterable by visual style and industry vertical.',
  },
  {
    id: 'inspora-design',
    name: 'Inspora',
    source: 'tier2',
    url: 'https://inspora.design',
    endpoints: ['https://inspora.design'],
    tags: ['inspiration', 'branding', 'product', 'motion', '3d', 'visual'],
    summary: 'Fresh visual archive spanning Web, Branding, Product UI, Motion, and 3D.',
  },
  {
    id: 'rebrand-gallery',
    name: 'Rebrand Gallery',
    source: 'tier2',
    url: 'https://www.rebrand.gallery/',
    endpoints: ['https://www.rebrand.gallery/'],
    tags: ['branding', 'rebrand', 'identity', 'color', 'typography', 'logo'],
    summary: 'Brand redesign case studies showing logo, color palette, and typographic system evolution.',
  },
  {
    id: 'hugeicons',
    name: 'Hugeicons',
    source: 'tier2',
    url: 'https://hugeicons.com/',
    endpoints: ['https://hugeicons.com/'],
    tags: ['icons', 'svg', 'react', 'stroke', 'outline', 'ui-chrome'],
    summary: '60,000+ consistent icons across 10 styles and 59 categories for React/Web/Figma.',
  },
  {
    id: 'createui',
    name: 'Create UI',
    source: 'tier2',
    url: 'https://createui.co',
    endpoints: ['https://createui.co'],
    tags: ['components', 'states', 'radix', 'tailwind', 'react', 'upload', 'journey', 'edge-cases'],
    summary: 'React + Radix + Tailwind components engineered for complete user journeys and full state coverage (loading/paused/limit/error/done).',
  },
  {
    id: 'tooey-design',
    name: 'Tooey',
    source: 'tier2',
    url: 'https://tooey.design',
    endpoints: ['https://tooey.design'],
    tags: ['tui', 'terminal', 'cli', 'grid', 'ascii', 'monospace', 'devtools'],
    summary: 'Terminal UI (TUI) grid, box-drawing border, and flex layout design workbench.',
  },
  {
    id: 'uizze',
    name: 'Uizze',
    source: 'tier2',
    url: 'https://uizze.com',
    endpoints: ['https://uizze.com'],
    tags: ['ui', 'components', 'patterns', 'gallery', 'inspiration', 'micro-interaction'],
    summary: 'Curated UI component and interaction pattern reference gallery.',
  },
];

const OSS_BENCHMARKS = [
  {
    id: 'paperclip',
    name: 'Paperclip (paperclipai/paperclip)',
    source: 'oss',
    url: 'https://github.com/paperclipai/paperclip',
    archetype: 'Operations Control Plane / Agent Governance Hub',
    layoutParadigm: 'Fixed left rail + fixed-column-track tabular operational lists + governance approval cards + 2-col identity/policy inspector',
    tags: ['control-plane', 'ops', 'dashboard', 'admin', 'table', 'governance', 'agent', 'dark', 'oklch', 'mono', 'queue', 'error-boundary'],
    keyTokens: {
      canvas: 'oklch(0.205 0 0)',
      surface: 'oklab(0.205 0 0 / 0.86)',
      border: '1px oklch(1 0 0 / 0.1)',
      fonts: 'InterVariable + Paper Mono (machine values strictly monospace)',
      radius: 'Multiplicative scale anchored on --radius: 0.5rem (0.6x/0.8x/1x/1.4x/1.8x)',
    },
    borrowableMechanisms: [
      'Separate chip color tokens vs bare-icon WCAG AA color tokens (bare icons darkened to >= 3:1)',
      'color-mix(in oklab, ...) deriving light/dark 4%/12% fills and 25% borders from one base hue',
      'Honest queue state: drop fake spinner after 30s into calm "Waiting to start" with exact slot position',
      'Warm human touch (agent gradient capsule avatars) inside an otherwise achromatic operator console',
    ],
  },
  {
    id: 'understand-anything',
    name: 'Understand-Anything (Egonex-AI/Understand-Anything)',
    source: 'oss',
    url: 'https://github.com/Egonex-AI/Understand-Anything',
    archetype: 'Interactive Knowledge Graph / Code Architecture Explorer',
    layoutParadigm: 'Top progressive complexity ladder (Overview -> Learn -> Deep Dive) + 75% interactive canvas + 25% (360px) guided tour companion rail',
    tags: ['graph', 'canvas', 'knowledge', 'architecture', 'visualization', 'onboarding', 'editorial-dark', 'serif', 'brass', 'tour', 'search'],
    keyTokens: {
      canvas: '#0a0a0a -> #111111 -> #141414 -> #1a1a1a + 3% SVG film grain',
      text: '#f5f0eb (warm parchment) / #a39787 / #6b5f53',
      accent: '#d4a574 (muted antique brass), borders rgba(212,165,116,0.12-0.25)',
      fonts: 'DM Serif Display + Inter + JetBrains Mono',
    },
    borrowableMechanisms: [
      'Progressive complexity ladder defaulting to <= 10 architectural layer cards instead of 200-node hairball',
      'Editorial Dark palette (obsidian + parchment + antique brass + serif display) replacing cyber-neon defaults',
      'Honest AI freshness/trust banner stating data staleness and exact refresh command without blocking reading',
      'Inline Fuzzy|Semantic search toggle + domain filter pills right below top bar',
    ],
  },
  {
    id: 'cc-switch',
    name: 'CC-Switch (farion1231/cc-switch)',
    source: 'oss',
    url: 'https://github.com/farion1231/cc-switch',
    archetype: 'Desktop Developer Config & Multi-Provider Control Panel',
    layoutParadigm: '200px segmented native left rail + 52px context topbar + inline full-canvas faceted drill-down for large (>15 item) pickers',
    tags: ['devtools', 'settings', 'config', 'desktop', 'tauri', 'dark-mode', 'cjk', 'empty-state', 'drill-down', 'faceted-search', 'provider'],
    keyTokens: {
      canvas: '#161618 (rail) -> #1c1c1e (canvas) -> #26262a (control) -> #2e2e33 (card)',
      text: '#e4e4e7 (never pure #fff) / #ababb3 / #9a9aa2',
      accent: '#f97316 -> dark filled #ea580c / link #fb923c / desaturated focus ring #d77a3c / tint rgba(249,115,21,0.12)',
      fonts: 'System native (-apple-system, SF Pro Text, PingFang SC); compact 14px body / 16px H1',
    },
    borrowableMechanisms: [
      '4 dark-mode color calibration rules: non-white #e4e4e7 body, darkened solid CTA, desaturated focus ring, 12% translucent warm tint (avoid muddy brown)',
      'Replace cramped modals/dropdowns with inline full-canvas faceted drill-down (auto-focused search + left count facets) for >15 options',
      'Reassuring empty state: explain safety boundary + low-friction import + primary create action',
    ],
  },
  {
    id: 'newsnow',
    name: 'NewsNow (ourongxing/newsnow)',
    source: 'oss',
    url: 'https://github.com/ourongxing/newsnow',
    archetype: 'High-Density Real-Time Reading Feed / Intel Board',
    layoutParadigm: 'Centered 3-column equal-height independent-scroll Bento source trays + floating capsule category bar',
    tags: ['feed', 'news', 'high-density', 'cjk', 'chinese', 'bento', 'borderless', 'reading', 'cards', 'realtime', 'aggregator'],
    keyTokens: {
      canvas: '#1c1c1e',
      trayLayering: '40% brand-tinted 16px outer tray + 70% dark #1c1c1e inner liner (zero 1px borders)',
      text: '#d4d4d4 soft light gray, 16/24 system CJK sans',
      indexChip: '6px radius #a3a3a3/10 left-aligned rank chip anchoring jagged CJK titles',
    },
    borrowableMechanisms: [
      'Borderless tinted-tray + dark-liner color layering: preserves source identity while protecting body legibility',
      '6px subtle index chips creating a clean vertical scan spine for variable-length CJK headlines',
      'Per-card fault isolation: single failed source shows quiet inline failure + retry without disrupting other cards',
    ],
  },
  {
    id: 'voicebox',
    name: 'Voicebox (jamiepine/voicebox)',
    source: 'oss',
    url: 'https://github.com/jamiepine/voicebox',
    archetype: 'Creative Media / Local AI Audio Workstation',
    layoutParadigm: '68px ultra-slim icon rail + 50/50 split (left material picker & floating pill composer dock / right chronological output stream)',
    tags: ['creative', 'audio', 'media', 'studio', 'generator', 'ai-tool', 'composer', 'floating-dock', 'brass', 'hardware', 'human-touch'],
    keyTokens: {
      canvas: '#0a0a0a (68px rail) -> #0f0f0f (canvas) -> #141414 (elevated), 1px #1f1f1f border',
      accent: '#ac8c39 satin brass (hsl(43 50% 45%)), dock border rgba(172,140,57,0.5)',
      radius: '32px floating pill composer dock / 16px cards / pill buttons',
      fonts: 'System sans + Caveat handwritten annotation for single interactive callout',
    },
    borrowableMechanisms: [
      'Domain material metaphor (recording-studio vinyl + satin brass) instead of generic tech blue/purple',
      'Left input + floating 32px pill composer dock paired with right live output timeline for iterative generation',
      'One restrained handwritten annotation ("try me!") pointing to a live interactive demo element',
    ],
  },
  {
    id: 't3code',
    name: 'T3 Code (pingdotgg/t3code)',
    source: 'oss',
    url: 'https://github.com/pingdotgg/t3code',
    archetype: 'Multi-Thread AI Coding Agent Workspace',
    layoutParadigm: '3-pane workspace: left repo-grouped thread timeline / center clean chat with collapsed execution summaries / right worktree & environment drawer',
    tags: ['agent', 'coding', 'chat', 'workspace', 'threads', 'worktree', 'oled', 'z-index', 'view-transitions', 'base-ui', 'cobalt'],
    keyTokens: {
      canvas: '#000000 -> #0d0d0d, border 1px rgba(255,255,255,0.08-0.14)',
      accent: 'oklch(0.571 0.21 264) crisp electric cobalt',
      geometry: '--control-radius: 8px, --sidebar-content-inset: 8px, explicit z-index ladder (45/46/47-49/50+)',
      fonts: 'Inter Variable + system monospace; landing H1 76/79.8 (-2.28px)',
    },
    borrowableMechanisms: [
      'Collapse noisy tool logs into single-line summaries ("Worked for 20s >") so human decisions stay focal',
      'Explicit CSS spatial geometry insets & semantic z-index contract (zero z-[9999])',
      'Native CSS View Transitions (::view-transition-group) with 35%-65% staggered crossfade morphing centered prompt to bottom dock',
    ],
  },
  {
    id: 'recordly',
    name: 'Recordly (webadderallorg/Recordly)',
    source: 'oss',
    url: 'https://github.com/webadderallorg/Recordly',
    archetype: 'De-complexified Screen Recording & Timeline Editor',
    layoutParadigm: '3-zone reduction: 5-icon category rail + visual swatch/slider inspector (with Reset) + centered 16:9 stage & minimal bottom timeline',
    tags: ['editor', 'video', 'timeline', 'inspector', 'container-query', 'squircle', 'electron', 'desktop', 'native-feel', 'creative'],
    keyTokens: {
      canvas: 'Local oklch(0.12 0.005 285.8); landing warm charcoal #0a0908 framing crisp light app window',
      accent: '#0059ff cobalt primary Export / Download CTA',
      geometry: 'Progressive corner-shape: squircle with 1.84x radius compensation; @container editor-header toolbar collapse',
      fonts: 'DM Sans Variable (local) / Inter Display (landing)',
    },
    borrowableMechanisms: [
      'Translate pro controls into visual thumbnail grids + sliders with one-click Reset + immediate live stage preview',
      'Use CSS @container queries (not brittle viewport media queries) to collapse editor toolbars into 36x36 icon buttons',
      'Native desktop shell triad: user-select: none outside inputs, quiet scrollbars, progressive squircle corners',
    ],
  },
  {
    id: 'html-ppt-blueprint',
    name: 'HTML PPT Blueprint (lewislulu/html-ppt-skill)',
    source: 'oss',
    url: 'https://github.com/lewislulu/html-ppt-skill',
    archetype: 'Narrative Report / Architecture Deck & Multi-Theme Token System',
    layoutParadigm: 'Structured slide/report grid with crisp eyebrow/footer rules + 1-of-N saturated focal hero card',
    tags: ['deck', 'ppt', 'report', 'blueprint', 'editorial', 'light', 'paper', 'cjk', 'chinese', 'focal-point', 'tokens', 'anti-slop'],
    keyTokens: {
      canvas: '#f0eae0 warm archival paper -> #ffffff cards',
      text: '#1a1a1a ink black, Inter + Noto Sans SC (900 display 66/71.28, body 16/25.6)',
      accent: '#b5392a terracotta vermilion (used strictly on 1 focal hero card + matching title accent)',
      border: '2px solid #1a1a1a crisp print border + 1px #cec8be hairline dividers',
    },
    borrowableMechanisms: [
      '1-of-N solid focal hero card creates instant 3-second reading flow without decorating every card',
      'Warm archival paper + ink-black print borders + single vermilion accent as high-craft light editorial baseline',
      'Structural HTML decoupled from CSS token themes (36 themes via pure CSS custom properties)',
    ],
  },
];

// ---------------------------------------------------------------------------
// Argument parsing & scoring
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const opts = {
    queryParts: [],
    source: 'all',
    live: false,
    localDsDir: null,
    limit: 10,
    json: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '--live') {
      opts.live = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--source') {
      const v = argv[++i];
      if (!['all', 'tier1', 'tier2', 'oss', 'local-ds'].includes(v)) {
        throw new Error(`Invalid --source value: ${v}. Expected all|tier1|tier2|oss|local-ds.`);
      }
      opts.source = v;
    } else if (arg.startsWith('--source=')) {
      const v = arg.slice('--source='.length);
      if (!['all', 'tier1', 'tier2', 'oss', 'local-ds'].includes(v)) {
        throw new Error(`Invalid --source value: ${v}. Expected all|tier1|tier2|oss|local-ds.`);
      }
      opts.source = v;
    } else if (arg === '--local-ds-dir') {
      opts.localDsDir = argv[++i];
      if (!opts.localDsDir) throw new Error('--local-ds-dir requires a path');
    } else if (arg.startsWith('--local-ds-dir=')) {
      opts.localDsDir = arg.slice('--local-ds-dir='.length);
    } else if (arg === '--limit') {
      const v = Number(argv[++i]);
      if (!Number.isInteger(v) || v < 1) throw new Error('--limit must be a positive integer');
      opts.limit = v;
    } else if (arg.startsWith('--limit=')) {
      const v = Number(arg.slice('--limit='.length));
      if (!Number.isInteger(v) || v < 1) throw new Error('--limit must be a positive integer');
      opts.limit = v;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      opts.queryParts.push(arg);
    }
  }
  opts.query = opts.queryParts.join(' ').trim();
  return opts;
}

function tokenize(query) {
  return query
    .toLowerCase()
    .split(/[\s,;/|]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function scoreItem(item, tokens) {
  if (tokens.length === 0) return 1;
  const idStr = (item.id || '').toLowerCase();
  const nameStr = (item.name || '').toLowerCase();
  const tagsStr = (item.tags || []).join(' ').toLowerCase();
  const bodyStr = JSON.stringify(item).toLowerCase();

  let score = 0;
  for (const tok of tokens) {
    if (idStr === tok || nameStr === tok) score += 10;
    else if (idStr.includes(tok) || nameStr.includes(tok)) score += 6;
    if ((item.tags || []).some((t) => t.toLowerCase() === tok)) score += 5;
    else if (tagsStr.includes(tok)) score += 3;
    if (bodyStr.includes(tok)) score += 1;
  }
  return score;
}

function searchOfflinePool(pool, tokens, limit) {
  const scored = pool
    .map((item) => ({ item, score: scoreItem(item, tokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => ({ ...x.item, matchScore: x.score }));
}

// ---------------------------------------------------------------------------
// Optional Zero-Daemon Local Design Systems Lookup
// ---------------------------------------------------------------------------

function resolveLocalDsDir(cliOverride) {
  if (cliOverride) {
    const p = path.resolve(cliOverride);
    return fs.existsSync(p) && fs.statSync(p).isDirectory() ? { dir: p, origin: 'cli' } : { dir: null, origin: 'cli-missing', requested: p };
  }
  if (process.env.BEAUTI_LOCAL_DS_DIR) {
    const p = path.resolve(process.env.BEAUTI_LOCAL_DS_DIR);
    return fs.existsSync(p) && fs.statSync(p).isDirectory() ? { dir: p, origin: 'env' } : { dir: null, origin: 'env-missing', requested: p };
  }
  const optionalDefault = path.join(os.homedir(), 'AI', 'git', 'open-design', 'design-systems');
  if (fs.existsSync(optionalDefault) && fs.statSync(optionalDefault).isDirectory()) {
    return { dir: optionalDefault, origin: 'auto-detected-readonly' };
  }
  return { dir: null, origin: 'absent' };
}

function readHeaderChunk(filePath, maxBytes = 2048) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(maxBytes);
    const bytesRead = fs.readSync(fd, buf, 0, maxBytes, 0);
    return buf.subarray(0, bytesRead).toString('utf8');
  } finally {
    fs.closeSync(fd);
  }
}

function searchLocalDesignSystems(dsDir, tokens, limit) {
  const entries = fs.readdirSync(dsDir, { withFileTypes: true });
  const results = [];
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const designMd = path.join(dsDir, ent.name, 'DESIGN.md');
    if (!fs.existsSync(designMd)) continue;

    const head = readHeaderChunk(designMd, 2048);
    const titleMatch = head.match(/^#\s+(.+)$/m);
    const categoryMatch = head.match(/^>\s*Category:\s*(.+)$/mi);
    const descLines = head
      .split(/\r?\n/)
      .filter((l) => l.startsWith('>') && !/category:/i.test(l))
      .map((l) => l.replace(/^>\s*/, '').trim());

    const title = titleMatch ? titleMatch[1].trim() : ent.name;
    const category = categoryMatch ? categoryMatch[1].trim() : '';
    const summary = descLines[0] || '';
    const haystack = `${ent.name} ${title} ${category} ${head}`.toLowerCase();

    let score = tokens.length === 0 ? 1 : 0;
    for (const tok of tokens) {
      if (ent.name.toLowerCase() === tok) score += 12;
      else if (ent.name.toLowerCase().includes(tok)) score += 7;
      if (title.toLowerCase().includes(tok)) score += 5;
      if (category.toLowerCase().includes(tok)) score += 4;
      if (haystack.includes(tok)) score += 1;
    }

    if (score > 0) {
      const tokensCss = path.join(dsDir, ent.name, 'tokens.css');
      const componentsHtml = path.join(dsDir, ent.name, 'components.html');
      results.push({
        id: ent.name,
        name: title,
        source: 'local-ds',
        category,
        summary,
        designMdPath: designMd,
        tokensCssPath: fs.existsSync(tokensCss) ? tokensCss : null,
        componentsHtmlPath: fs.existsSync(componentsHtml) ? componentsHtml : null,
        matchScore: score,
      });
    }
  }
  results.sort((a, b) => b.matchScore - a.matchScore || a.id.localeCompare(b.id));
  return results.slice(0, limit);
}

// ---------------------------------------------------------------------------
// Explicit --live Network Queries (8s AbortController timeout, graceful fallback)
// ---------------------------------------------------------------------------

async function fetchWithTimeout(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'beauti-ref-lookup/1.0 (zero-telemetry)' },
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
    }
    return await resp.text();
  } finally {
    clearTimeout(timer);
  }
}

async function queryLiveEndpoints(tokens, limit, source) {
  const liveHits = [];
  const liveErrors = [];
  const includeTier1 = source === 'all' || source === 'tier1';
  const includeTier2 = source === 'all' || source === 'tier2';

  if (!includeTier1 && !includeTier2) {
    return { liveHits, liveErrors };
  }

  const tasks = [];

  if (includeTier1) {
    // 1. ui-skills.com TSV registry (Tier 1)
    tasks.push((async () => {
      const url = 'https://www.ui-skills.com/skills/registry.txt';
      try {
        const text = await fetchWithTimeout(url, 8000);
        const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
        const matches = [];
        for (const line of lines) {
          const low = line.toLowerCase();
          let score = tokens.length === 0 ? 1 : 0;
          for (const tok of tokens) {
            if (low.includes(tok)) score += 2;
          }
          if (score > 0) {
            const cols = line.split('\t');
            matches.push({
              provider: 'ui-skills.com',
              tier: 'tier1',
              slug: cols[0] || line.slice(0, 60),
              category: cols[1] || '',
              summary: cols.slice(2).join(' — ').slice(0, 180),
              url: cols[0] ? `https://www.ui-skills.com/skills/${cols[0]}` : url,
              score,
            });
          }
        }
        matches.sort((a, b) => b.score - a.score);
        liveHits.push(...matches.slice(0, limit));
      } catch (err) {
        liveErrors.push({ endpoint: url, error: err.name === 'AbortError' ? 'Timeout (8s)' : err.message });
      }
    })());

    // 2. Aceternity UI JSON components API (Tier 1)
    tasks.push((async () => {
      const url = 'https://ui.aceternity.com/api/components';
      try {
        const text = await fetchWithTimeout(url, 8000);
        const parsed = JSON.parse(text);
        const items = Array.isArray(parsed) ? parsed : (parsed.components || parsed.data || []);
        const matches = [];
        for (const item of items) {
          const hay = JSON.stringify(item).toLowerCase();
          let score = tokens.length === 0 ? 1 : 0;
          for (const tok of tokens) {
            if ((item.name || item.title || '').toLowerCase().includes(tok)) score += 4;
            else if (hay.includes(tok)) score += 1;
          }
          if (score > 0) {
            const slug = item.slug || item.id || item.name || '';
            matches.push({
              provider: 'ui.aceternity.com',
              tier: 'tier1',
              slug: String(item.name || item.title || slug),
              category: String(item.category || 'component'),
              summary: String(item.description || '').slice(0, 180),
              url: item.url || (slug ? `https://ui.aceternity.com/components/${slug}` : url),
              score,
            });
          }
        }
        matches.sort((a, b) => b.score - a.score);
        liveHits.push(...matches.slice(0, limit));
      } catch (err) {
        liveErrors.push({ endpoint: url, error: err.name === 'AbortError' ? 'Timeout (8s)' : err.message });
      }
    })());
  }

  if (includeTier2) {
    // 3. Refero Styles XML sitemap (Tier 2)
    tasks.push((async () => {
      const url = 'https://styles.refero.design/sitemaps/styles.xml';
      try {
        const text = await fetchWithTimeout(url, 8000);
        const locs = [...text.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim());
        const matches = [];
        for (const loc of locs) {
          const low = loc.toLowerCase();
          let score = tokens.length === 0 ? 1 : 0;
          for (const tok of tokens) {
            if (low.includes(tok)) score += 3;
          }
          if (score > 0) {
            const slug = loc.split('/').filter(Boolean).pop() || loc;
            matches.push({
              provider: 'styles.refero.design',
              tier: 'tier2',
              slug,
              category: 'design-system',
              summary: `Refero style reference for ${slug}`,
              url: loc,
              score,
            });
          }
        }
        matches.sort((a, b) => b.score - a.score);
        liveHits.push(...matches.slice(0, limit));
      } catch (err) {
        liveErrors.push({ endpoint: url, error: err.name === 'AbortError' ? 'Timeout (8s)' : err.message });
      }
    })());
  }

  await Promise.all(tasks);
  liveHits.sort((a, b) => b.score - a.score);
  return { liveHits: liveHits.slice(0, limit * 2), liveErrors };
}

// ---------------------------------------------------------------------------
// Human output formatter
// ---------------------------------------------------------------------------

function formatHuman(payload) {
  const lines = [
    `Reference Lookup | query="${payload.query || '*'}" | source=${payload.source} | live=${payload.live}`,
  ];

  if (payload.results.tier1.length > 0) {
    lines.push('\n[Tier 1 — Machine-Readable Endpoints]');
    for (const r of payload.results.tier1) {
      lines.push(`  • ${r.name} (${r.id}) — ${r.url}`);
      lines.push(`    ${r.summary}`);
      lines.push(`    Endpoints: ${r.endpoints.join(', ')}`);
    }
  }

  if (payload.results.tier2.length > 0) {
    lines.push('\n[Tier 2 — Curated Directories & Sitemaps]');
    for (const r of payload.results.tier2) {
      lines.push(`  • ${r.name} (${r.id}) — ${r.url}`);
      lines.push(`    ${r.summary}`);
    }
  }

  if (payload.results.oss.length > 0) {
    lines.push('\n[OSS Archetype Benchmarks — Live-Inspected]');
    for (const r of payload.results.oss) {
      lines.push(`  • ${r.name} — ${r.archetype}`);
      lines.push(`    Layout: ${r.layoutParadigm}`);
      lines.push(`    Borrow: ${r.borrowableMechanisms[0]}`);
    }
  }

  if (payload.results.localDs.length > 0) {
    lines.push(`\n[Local Design Systems — Read-Only (${payload.localDsMeta.dir})]`);
    for (const r of payload.results.localDs) {
      lines.push(`  • ${r.name} (${r.id})${r.category ? ` [${r.category}]` : ''}`);
      lines.push(`    DESIGN.md: ${r.designMdPath}`);
      if (r.tokensCssPath) lines.push(`    tokens.css: ${r.tokensCssPath}`);
    }
  } else if (payload.source === 'local-ds' && !payload.localDsMeta.dir) {
    lines.push(`\n[Local Design Systems] Not configured or directory absent (${payload.localDsMeta.origin}). Set --local-ds-dir or BEAUTI_LOCAL_DS_DIR.`);
  }

  if (payload.live) {
    lines.push('\n[Live Endpoint Results]');
    if (payload.liveResults.length === 0) {
      lines.push('  No live matches returned.');
    } else {
      for (const h of payload.liveResults) {
        lines.push(`  • [${h.provider}] ${h.slug} — ${h.url}`);
        if (h.summary) lines.push(`    ${h.summary}`);
      }
    }
    for (const e of payload.liveErrors) {
      lines.push(`  [WARN] Live fetch failed (${e.endpoint}): ${e.error}`);
    }
  }

  const total =
    payload.results.tier1.length +
    payload.results.tier2.length +
    payload.results.oss.length +
    payload.results.localDs.length +
    payload.liveResults.length;

  if (total === 0) {
    lines.push('\nNo matching references found. Try broader keywords (e.g. "motion", "dark", "dashboard", "design.md", "cjk").');
  }

  return lines.join('\n');
}

async function main() {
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

  const tokens = tokenize(opts.query);
  const localDsMeta = resolveLocalDsDir(opts.localDsDir);

  const results = {
    tier1: [],
    tier2: [],
    oss: [],
    localDs: [],
  };

  if (opts.source === 'all' || opts.source === 'tier1') {
    results.tier1 = searchOfflinePool(TIER1_INDEX, tokens, opts.limit);
  }
  if (opts.source === 'all' || opts.source === 'tier2') {
    results.tier2 = searchOfflinePool(TIER2_INDEX, tokens, opts.limit);
  }
  if (opts.source === 'all' || opts.source === 'oss') {
    results.oss = searchOfflinePool(OSS_BENCHMARKS, tokens, opts.limit);
  }
  if ((opts.source === 'all' || opts.source === 'local-ds') && localDsMeta.dir) {
    results.localDs = searchLocalDesignSystems(localDsMeta.dir, tokens, opts.limit);
  }

  let liveResults = [];
  let liveErrors = [];
  if (opts.live) {
    const live = await queryLiveEndpoints(tokens, opts.limit, opts.source);
    liveResults = live.liveHits;
    liveErrors = live.liveErrors;
  }

  const payload = {
    query: opts.query,
    source: opts.source,
    live: opts.live,
    localDsMeta,
    results,
    liveResults,
    liveErrors,
  };

  if (opts.json) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(formatHuman(payload));
  }
  process.exitCode = 0;
}

main();
