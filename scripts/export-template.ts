import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

type Specs = {
  caseSize?: string;
  thickness?: string;
  movement?: string;
  waterResistance?: string;
  crystal?: string;
  materials?: string;
};

type RenderProfile = {
  colors?: {
    bg?: string;
    text?: string;
    accent?: string;
    muted?: string;
    stroke?: string;
  };
  tokens?: {
    radius?: number;
    padding?: number;
    gap?: number;
    h1Size?: number;
    bodySize?: number;
    labelSize?: number;
    borderWidth?: number;
  };
  frame?: {
    width?: number;
    height?: number;
  };
};

type IntakeData = {
  brandName?: string;
  productName?: string;
  tagline?: string;
  launchLine?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  specs?: Specs;
};

type ExportOptions = {
  profilePath: string;
  dataPath: string;
  outPath: string;
};

function printUsage(): void {
  console.log(`Usage: tsx scripts/export-template.ts [options]

Options:
  --profile <path>   JSON profile file (default: run/active-profile.json, fallback profiles/default.json)
  --data <path>      JSON data file (default: run/intake.json)
  --out <path>       Output SVG path (default: output/templates/editable-template.svg)
  --help             Show this help
`);
}

function parseArgs(argv: string[]): ExportOptions {
  const defaults: ExportOptions = {
    profilePath: fs.existsSync('run/active-profile.json') ? 'run/active-profile.json' : 'profiles/default.json',
    dataPath: 'run/intake.json',
    outPath: 'output/templates/editable-template.svg'
  };

  const options: ExportOptions = { ...defaults };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];

    if (arg === '--help' || arg === '-h') {
      printUsage();
      process.exit(0);
    }

    if (arg === '--profile' && next) {
      options.profilePath = next;
      index += 1;
      continue;
    }

    if (arg === '--data' && next) {
      options.dataPath = next;
      index += 1;
      continue;
    }

    if (arg === '--out' && next) {
      options.outPath = next;
      index += 1;
      continue;
    }

    if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function readJson<T>(filePath: string): T {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as T;
}

function asNumber(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asColor(value: string | undefined, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function wrapText(value: string, maxChars: number): string[] {
  const words = value.trim().split(/\s+/);
  if (words.length === 0) {
    return [''];
  }

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
    }

    current = word;
  }

  if (current) {
    lines.push(current);
  }

  return lines;
}

function relativeAssetPath(assetPath: string | undefined): string | undefined {
  if (!assetPath || !assetPath.trim()) {
    return undefined;
  }

  const normalized = assetPath.split(path.sep).join('/');
  const absolute = path.resolve(normalized);

  if (!fs.existsSync(absolute)) {
    return undefined;
  }

  return path.relative(path.resolve('output/templates'), absolute).split(path.sep).join('/');
}

function specRows(specs: Specs | undefined): Array<{ label: string; value: string }> {
  return [
    { label: 'Case Size', value: specs?.caseSize || 'TBD' },
    { label: 'Thickness', value: specs?.thickness || 'TBD' },
    { label: 'Movement', value: specs?.movement || 'TBD' },
    { label: 'Water Resistance', value: specs?.waterResistance || 'TBD' },
    { label: 'Crystal', value: specs?.crystal || 'TBD' },
    { label: 'Materials', value: specs?.materials || 'TBD' }
  ];
}

function buildSvg(profile: RenderProfile, data: IntakeData): string {
  const width = asNumber(profile.frame?.width, 1080);
  const height = asNumber(profile.frame?.height, 1350);

  const bg = asColor(profile.colors?.bg, '#0B1018');
  const text = asColor(profile.colors?.text, '#F6F8FB');
  const accent = asColor(profile.colors?.accent, '#53D8FF');
  const muted = asColor(profile.colors?.muted, '#99A8BB');
  const stroke = asColor(profile.colors?.stroke, '#1C2836');

  const pad = asNumber(profile.tokens?.padding, 56);
  const gap = asNumber(profile.tokens?.gap, 24);
  const radius = asNumber(profile.tokens?.radius, 16);
  const h1Size = asNumber(profile.tokens?.h1Size, 98);
  const bodySize = asNumber(profile.tokens?.bodySize, 22);
  const labelSize = asNumber(profile.tokens?.labelSize, 12);
  const borderWidth = asNumber(profile.tokens?.borderWidth, 2);

  const brand = escapeXml(data.brandName || 'Brand Name');
  const product = escapeXml(data.productName || 'Campaign Headline');
  const tagline = escapeXml(data.tagline || 'Add your campaign message here.');
  const launch = escapeXml(data.launchLine || 'Launch update goes here.');

  const heroPath = relativeAssetPath(data.heroImageUrl);
  const logoPath = relativeAssetPath(data.logoUrl);

  const titleLines = wrapText(product, 18);
  const titleLineHeight = Math.round(h1Size * 0.9);
  const headlineTop = pad + 130;
  const maxTitleY = headlineTop + titleLines.length * titleLineHeight;
  const taglineY = maxTitleY + 36;
  const launchY = taglineY + 52;

  const panelX = pad;
  const panelY = launchY + 64;
  const panelWidth = width - pad * 2;
  const panelHeight = height - panelY - pad;
  const rowHeight = Math.floor(panelHeight / 6);

  const rows = specRows(data.specs);

  const rowSvg = rows
    .map((row, index) => {
      const y = panelY + index * rowHeight;
      const separator =
        index < rows.length - 1
          ? `<line x1="${panelX + 20}" y1="${y + rowHeight}" x2="${panelX + panelWidth - 20}" y2="${y +
              rowHeight}" stroke="${stroke}" stroke-width="1"/>`
          : '';

      return `<g id="layer-spec-row-${index + 1}">
  <text x="${panelX + 28}" y="${y + Math.round(rowHeight / 2) - 2}" fill="${muted}" font-size="${labelSize}" letter-spacing="1.5" text-transform="uppercase" dominant-baseline="middle">${escapeXml(
          row.label.toUpperCase()
        )}</text>
  <text x="${panelX + panelWidth - 28}" y="${y + Math.round(rowHeight / 2) - 2}" fill="${text}" font-size="${bodySize}" text-anchor="end" dominant-baseline="middle">${escapeXml(
          row.value
        )}</text>
  ${separator}
</g>`;
    })
    .join('\n');

  const titleSvg = titleLines
    .map((line, index) => {
      const y = headlineTop + index * titleLineHeight;
      return `<text x="${pad}" y="${y}" fill="${text}" font-size="${h1Size}" font-weight="800" letter-spacing="0.5">${escapeXml(
        line.toUpperCase()
      )}</text>`;
    })
    .join('\n');

  const heroSvg = heroPath
    ? `<g id="layer-hero-image" opacity="0.25">
  <image href="${escapeXml(heroPath)}" x="${Math.round(width * 0.53)}" y="0" width="${Math.round(width * 0.47)}" height="${height}" preserveAspectRatio="xMidYMid slice"/>
</g>`
    : `<g id="layer-hero-placeholder" opacity="0.35">
  <rect x="${Math.round(width * 0.61)}" y="0" width="${Math.round(width * 0.39)}" height="${height}" fill="${accent}"/>
</g>`;

  const logoSvg = logoPath
    ? `<g id="layer-logo-image">
  <rect x="${pad}" y="${pad - 6}" width="54" height="54" rx="12" fill="${stroke}"/>
  <image href="${escapeXml(logoPath)}" x="${pad + 6}" y="${pad}" width="42" height="42" preserveAspectRatio="xMidYMid meet"/>
</g>`
    : `<g id="layer-logo-placeholder" opacity="0.5">
  <rect x="${pad}" y="${pad - 6}" width="54" height="54" rx="12" fill="${stroke}"/>
</g>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <title>${product} Template</title>
  <desc>Layered editable template export for Canva/Illustrator import.</desc>

  <defs>
    <linearGradient id="bgGradient" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${stroke}"/>
    </linearGradient>
  </defs>

  <g id="layer-background">
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#bgGradient)"/>
  </g>

  <g id="layer-accent-overlays" opacity="0.2">
    <polygon points="${Math.round(width * 0.58)},0 ${width},0 ${width},${height} ${Math.round(width * 0.43)},${height}" fill="${accent}"/>
    <circle cx="${Math.round(width * 0.84)}" cy="${Math.round(height * 0.1)}" r="140" fill="${accent}" opacity="0.45"/>
  </g>

  ${heroSvg}

  <g id="layer-brand-bar">
    ${logoSvg}
    <text x="${pad + 70}" y="${pad + 24}" fill="${accent}" font-size="${labelSize}" font-weight="700" letter-spacing="3">${brand.toUpperCase()}</text>
    <rect x="${width - pad - 190}" y="${pad - 2}" width="190" height="34" rx="17" fill="${accent}" opacity="0.22"/>
    <text x="${width - pad - 95}" y="${pad + 20}" fill="${text}" text-anchor="middle" font-size="12" letter-spacing="1.2">CAMPAIGN BUILD</text>
  </g>

  <g id="layer-headline">
    ${titleSvg}
  </g>

  <g id="layer-tagline">
    <text x="${pad}" y="${taglineY}" fill="${muted}" font-size="${bodySize}" font-weight="500">${tagline}</text>
  </g>

  <g id="layer-launch-line">
    <text x="${pad}" y="${launchY}" fill="${accent}" font-size="18" letter-spacing="2">${launch.toUpperCase()}</text>
  </g>

  <g id="layer-spec-panel">
    <rect x="${panelX}" y="${panelY}" width="${panelWidth}" height="${panelHeight}" rx="${radius}" fill="${bg}" fill-opacity="0.65" stroke="${stroke}" stroke-width="${borderWidth}"/>
    ${rowSvg}
  </g>

  <g id="layer-footer">
    <text x="${pad}" y="${height - 26}" fill="${accent}" font-size="${labelSize}" letter-spacing="2">EDITABLE TEMPLATE EXPORT</text>
  </g>
</svg>`;
}

function writeCompanionNotes(svgPath: string): void {
  const notesPath = svgPath.replace(/\.svg$/i, '.txt');
  const notes = `Template export notes

- File is layered SVG for Canva/Illustrator import.
- Main groups: layer-background, layer-accent-overlays, layer-hero-image, layer-brand-bar, layer-headline, layer-tagline, layer-launch-line, layer-spec-panel, layer-footer.
- Replace text directly in Canva/Illustrator after import.
- If image links are missing, place files in client logos/product-photos and rerun export.
`;

  fs.writeFileSync(notesPath, notes, 'utf8');
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));

  const profile = readJson<RenderProfile>(options.profilePath);
  const data = readJson<IntakeData>(options.dataPath);

  const svg = buildSvg(profile, data);

  const outPath = path.resolve(options.outPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, svg, 'utf8');
  writeCompanionNotes(outPath);

  console.log('Template export complete');
  console.log(` - SVG : ${path.relative(process.cwd(), outPath)}`);
  console.log(` - Notes: ${path.relative(process.cwd(), outPath).replace(/\.svg$/i, '.txt')}`);
}

main();
