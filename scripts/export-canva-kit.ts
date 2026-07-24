import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

type Profile = {
  colors?: {
    bg?: string;
    text?: string;
    accent?: string;
    muted?: string;
    stroke?: string;
  };
  fonts?: {
    heading?: string;
    body?: string;
  };
  tokens?: {
    radius?: number;
    bodySize?: number;
    labelSize?: number;
  };
};

type Intake = {
  brandName?: string;
  productName?: string;
  tagline?: string;
  launchLine?: string;
};

type Options = {
  profilePath: string;
  dataPath: string;
  outDir: string;
  style: string;
};

type StylePreset = {
  name: string;
  colors: {
    bg: string;
    text: string;
    accent: string;
    muted: string;
    stroke: string;
  };
};

const STYLE_PRESETS: Record<string, StylePreset> = {
  auto: {
    name: 'Auto (from active profile)',
    colors: {
      bg: '',
      text: '',
      accent: '',
      muted: '',
      stroke: ''
    }
  },
  'fashion-editorial': {
    name: 'Fashion Editorial',
    colors: {
      bg: '#2C2D30',
      text: '#F4F1EC',
      accent: '#C9BCAC',
      muted: '#ADA396',
      stroke: '#4A4A4E'
    }
  }
};

function parseArgs(argv: string[]): Options {
  const defaults: Options = {
    profilePath: fs.existsSync('run/active-profile.json') ? 'run/active-profile.json' : 'profiles/default.json',
    dataPath: 'run/intake.json',
    outDir: 'output/canva-kit',
    style: 'auto'
  };

  const options: Options = { ...defaults };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];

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

    if (arg === '--outDir' && next) {
      options.outDir = next;
      index += 1;
      continue;
    }

    if (arg === '--style' && next) {
      options.style = next;
      index += 1;
      continue;
    }

    if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: npm run export-canva-kit -- [--profile path] [--data path] [--style auto|fashion-editorial] [--outDir output/canva-kit]'
      );
      process.exit(0);
    }
  }

  if (!STYLE_PRESETS[options.style]) {
    throw new Error(`Unknown style preset: ${options.style}`);
  }

  if (options.outDir === 'output/canva-kit' && options.style !== 'auto') {
    options.outDir = `output/canva-kit-${options.style}`;
  }

  return options;
}

function readJson<T>(filePath: string): T {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing file: ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function writeFile(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function svgDoc(width: number, height: number, content: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${content}\n</svg>\n`;
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const profile = readJson<Profile>(options.profilePath);
  const intake = readJson<Intake>(options.dataPath);
  const stylePreset = STYLE_PRESETS[options.style];

  const colors = {
    bg: stylePreset.colors.bg || profile.colors?.bg || '#0F1115',
    text: stylePreset.colors.text || profile.colors?.text || '#F5F5F5',
    accent: stylePreset.colors.accent || profile.colors?.accent || '#CDB7A2',
    muted: stylePreset.colors.muted || profile.colors?.muted || '#B5B5B5',
    stroke: stylePreset.colors.stroke || profile.colors?.stroke || '#2C2F36'
  };

  const fonts = {
    heading: profile.fonts?.heading || 'Inter',
    body: profile.fonts?.body || 'Inter'
  };

  const tokens = {
    radius: profile.tokens?.radius ?? 16,
    bodySize: profile.tokens?.bodySize ?? 22,
    labelSize: profile.tokens?.labelSize ?? 12
  };

  const brandName = intake.brandName || 'Brand Name';
  const productName = intake.productName || 'Campaign Headline';
  const tagline = intake.tagline || 'Add campaign message.';
  const launchLine = intake.launchLine || 'Add launch line.';

  const outDir = path.resolve(options.outDir);
  const blocksDir = path.join(outDir, 'blocks');

  const brandKit = {
    brandName,
    stylePreset: options.style,
    colors,
    fonts,
    tokens,
    notes: [
      'Import blocks/*.svg into Canva as editable components.',
      'Duplicate blocks and replace text/photos in Canva.',
      'Use board.svg as a visual map of component combinations.'
    ]
  };

  writeFile(path.join(outDir, 'brand-kit.json'), `${JSON.stringify(brandKit, null, 2)}\n`);

  const relativeBlocksDir = path.relative(process.cwd(), blocksDir).split(path.sep).join('/');
  const guide = `Canva Kit Guide\n\n1) Open Canva design (1080x1350).\n2) Upload SVG files from ${relativeBlocksDir}/.\n3) Drop blocks in place and replace text/images.\n4) Keep color consistency using brand-kit.json.\n\nSuggested first blocks:\n- header-brand.svg\n- hero-photo-frame.svg\n- headline-block.svg\n- specs-block.svg\n- offer-badge.svg\n- cta-footer.svg\n\nStyle preset: ${options.style} (${stylePreset.name})\n`;
  writeFile(path.join(outDir, 'canva-guide.txt'), guide);

  const headerBrand = svgDoc(
    1080,
    220,
    `  <rect x="0" y="0" width="1080" height="220" fill="${colors.bg}"/>\n  <text x="64" y="90" fill="${colors.accent}" font-size="14" font-family="${esc(fonts.body)}" letter-spacing="4">${esc(
      brandName.toUpperCase()
    )}</text>\n  <text x="64" y="160" fill="${colors.text}" font-size="56" font-weight="800" font-family="${esc(fonts.heading)}">${esc(
      productName.toUpperCase()
    )}</text>\n  <rect x="880" y="44" rx="20" ry="20" width="160" height="44" fill="${colors.accent}" opacity="0.22"/>\n  <text x="960" y="72" text-anchor="middle" fill="${colors.text}" font-size="12" letter-spacing="1.2" font-family="${esc(
      fonts.body
    )}">CAMPAIGN</text>`
  );

  const heroFrame = svgDoc(
    1080,
    720,
    `  <rect x="0" y="0" width="1080" height="720" fill="#ece9e4"/>\n  <rect x="86" y="86" width="908" height="548" rx="${tokens.radius}" ry="${tokens.radius}" fill="#d8d2ca" stroke="${colors.stroke}" stroke-width="2"/>\n  <text x="540" y="330" text-anchor="middle" fill="#5b5550" font-size="42" font-family="${esc(fonts.heading)}" font-weight="700">DROP PHOTO HERE</text>\n  <text x="540" y="380" text-anchor="middle" fill="#6f6963" font-size="18" font-family="${esc(fonts.body)}">Canva: Replace image in frame</text>`
  );

  const headlineBlock = svgDoc(
    1080,
    520,
    `  <rect x="0" y="0" width="1080" height="520" fill="#f4f2ee"/>\n  <text x="72" y="132" fill="#1f2126" font-size="86" font-family="${esc(fonts.heading)}" font-weight="800">${esc(
      productName.toUpperCase()
    )}</text>\n  <text x="72" y="206" fill="#1f2126" font-size="86" font-family="${esc(fonts.heading)}" font-weight="800">IN FOCUS</text>\n  <text x="72" y="286" fill="#4f535a" font-size="30" font-family="${esc(fonts.body)}">${esc(tagline)}</text>\n  <line x1="72" y1="344" x2="1008" y2="344" stroke="#d1ccc5"/>\n  <text x="72" y="400" fill="#70757d" font-size="16" font-family="${esc(fonts.body)}">Edit this block text in Canva</text>`
  );

  const specsBlock = svgDoc(
    1080,
    760,
    `  <rect x="0" y="0" width="1080" height="760" fill="${colors.bg}"/>\n  <text x="72" y="92" fill="${colors.accent}" font-size="14" letter-spacing="3" font-family="${esc(fonts.body)}">FACTS + FIGURES</text>\n  <rect x="72" y="130" width="936" height="560" rx="${tokens.radius}" fill="#171a22" stroke="${colors.stroke}" stroke-width="2"/>\n  <g fill="${colors.text}" font-family="${esc(fonts.body)}">\n    <text x="110" y="220" font-size="18">CASE SIZE</text><text x="970" y="220" text-anchor="end" font-size="26">TBD</text>\n    <text x="110" y="300" font-size="18">THICKNESS</text><text x="970" y="300" text-anchor="end" font-size="26">TBD</text>\n    <text x="110" y="380" font-size="18">MOVEMENT</text><text x="970" y="380" text-anchor="end" font-size="26">TBD</text>\n    <text x="110" y="460" font-size="18">MATERIALS</text><text x="970" y="460" text-anchor="end" font-size="26">TBD</text>\n  </g>\n  <g stroke="${colors.stroke}">\n    <line x1="110" y1="240" x2="970" y2="240"/>\n    <line x1="110" y1="320" x2="970" y2="320"/>\n    <line x1="110" y1="400" x2="970" y2="400"/>\n  </g>`
  );

  const offerBadge = svgDoc(
    1080,
    360,
    `  <rect x="0" y="0" width="1080" height="360" fill="#f6f4ef"/>\n  <rect x="88" y="72" width="904" height="216" rx="${tokens.radius}" fill="#1e2027"/>\n  <text x="540" y="158" text-anchor="middle" fill="#ffffff" font-size="64" font-weight="800" font-family="${esc(
      fonts.heading
    )}">30% OFF</text>\n  <text x="540" y="206" text-anchor="middle" fill="#d5d8de" font-size="28" font-family="${esc(
      fonts.body
    )}">EVERYTHING</text>\n  <text x="540" y="250" text-anchor="middle" fill="#b7bcc5" font-size="15" font-family="${esc(
      fonts.body
    )}">Swap text for your campaign offer</text>`
  );

  const ctaFooter = svgDoc(
    1080,
    260,
    `  <rect x="0" y="0" width="1080" height="260" fill="${colors.bg}"/>\n  <text x="72" y="110" fill="${colors.accent}" font-size="26" letter-spacing="1.2" font-family="${esc(fonts.body)}">${esc(
      launchLine.toUpperCase()
    )}</text>\n  <rect x="72" y="146" width="280" height="52" rx="26" fill="${colors.accent}"/>\n  <text x="212" y="179" text-anchor="middle" fill="#13151b" font-size="16" font-family="${esc(
      fonts.heading
    )}" font-weight="700">SHOP NOW</text>`
  );

  writeFile(path.join(blocksDir, 'header-brand.svg'), headerBrand);
  writeFile(path.join(blocksDir, 'hero-photo-frame.svg'), heroFrame);
  writeFile(path.join(blocksDir, 'headline-block.svg'), headlineBlock);
  writeFile(path.join(blocksDir, 'specs-block.svg'), specsBlock);
  writeFile(path.join(blocksDir, 'offer-badge.svg'), offerBadge);
  writeFile(path.join(blocksDir, 'cta-footer.svg'), ctaFooter);

  const board = svgDoc(
    1740,
    1160,
    `  <rect x="0" y="0" width="1740" height="1160" fill="#ebe7e1"/>\n  <text x="48" y="64" fill="#21242a" font-size="30" font-family="${esc(fonts.heading)}" font-weight="700">${esc(
      brandName
    )} — Canva Component Kit</text>\n  <text x="48" y="96" fill="#6b6f77" font-size="16" font-family="${esc(
      fonts.body
    )}">Drag these blocks into Canva and edit text/photos directly.</text>\n  <image href="blocks/header-brand.svg" x="48" y="130" width="820" height="170"/>\n  <image href="blocks/headline-block.svg" x="890" y="130" width="802" height="386"/>\n  <image href="blocks/hero-photo-frame.svg" x="48" y="320" width="820" height="546"/>\n  <image href="blocks/specs-block.svg" x="890" y="540" width="802" height="564"/>\n  <image href="blocks/offer-badge.svg" x="48" y="884" width="820" height="214"/>\n  <image href="blocks/cta-footer.svg" x="48" y="1110" width="820" height="197" transform="translate(0,-138)"/>`
  );

  writeFile(path.join(outDir, 'board.svg'), board);

  const previewHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Canva Kit Preview</title>
    <style>
      body { margin: 0; padding: 24px; background: #111318; color: #e7ebf2; font-family: Inter, system-ui, sans-serif; }
      h1 { margin: 0 0 8px; font-size: 24px; }
      p { margin: 0 0 20px; color: #aeb6c7; }
      .grid { display: grid; gap: 16px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .card { background: #171b23; border: 1px solid #2a3140; border-radius: 12px; padding: 12px; }
      .card h2 { margin: 0 0 8px; font-size: 14px; color: #b8c0d4; text-transform: uppercase; letter-spacing: 0.06em; }
      img { width: 100%; display: block; border-radius: 8px; background: #10141b; }
      .wide { grid-column: 1 / -1; }
    </style>
  </head>
  <body>
    <h1>Canva Component Kit Preview</h1>
    <p>Import any block SVG into Canva and edit text/images as separate elements.</p>
    <div class="grid">
      <div class="card wide"><h2>Component Board</h2><img src="board.svg" alt="Component board" /></div>
      <div class="card"><h2>Header Brand</h2><img src="blocks/header-brand.svg" alt="header" /></div>
      <div class="card"><h2>Headline Block</h2><img src="blocks/headline-block.svg" alt="headline" /></div>
      <div class="card"><h2>Hero Photo Frame</h2><img src="blocks/hero-photo-frame.svg" alt="hero" /></div>
      <div class="card"><h2>Specs Block</h2><img src="blocks/specs-block.svg" alt="specs" /></div>
      <div class="card"><h2>Offer Badge</h2><img src="blocks/offer-badge.svg" alt="offer" /></div>
      <div class="card"><h2>CTA Footer</h2><img src="blocks/cta-footer.svg" alt="cta" /></div>
    </div>
  </body>
</html>
`;

  writeFile(path.join(outDir, 'preview.html'), previewHtml);

  console.log('Canva kit export complete');
  console.log(` - Folder : ${path.relative(process.cwd(), outDir)}`);
  console.log(` - Board  : ${path.relative(process.cwd(), path.join(outDir, 'board.svg'))}`);
  console.log(` - Preview: ${path.relative(process.cwd(), path.join(outDir, 'preview.html'))}`);
  console.log(` - Style  : ${options.style} (${stylePreset.name})`);
}

main();
