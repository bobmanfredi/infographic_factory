import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';

type JsonObject = Record<string, unknown>;

type Concept = {
  id: string;
  title: string;
  direction: string;
  templatePath: string;
  profileOverrides: JsonObject;
  dataOverrides: JsonObject;
};

type LabOptions = {
  profilePath: string;
  dataPath: string;
  outDir: string;
  guidance: string;
  vibe: string;
  count: number;
};

function parseArgs(argv: string[]): LabOptions {
  const defaults: LabOptions = {
    profilePath: fs.existsSync('run/active-profile.json') ? 'run/active-profile.json' : 'profiles/default.json',
    dataPath: 'run/intake.json',
    outDir: 'output/creative-lab',
    guidance: '',
    vibe: 'bold-tech',
    count: 4
  };

  const options: LabOptions = { ...defaults };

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

    if (arg === '--guidance' && next) {
      options.guidance = next;
      index += 1;
      continue;
    }

    if (arg === '--vibe' && next) {
      options.vibe = next;
      index += 1;
      continue;
    }

    if (arg === '--count' && next) {
      const parsed = Number.parseInt(next, 10);
      if (Number.isNaN(parsed) || parsed < 1 || parsed > 6) {
        throw new Error('--count must be between 1 and 6');
      }
      options.count = parsed;
      index += 1;
      continue;
    }

    if (arg === '--help' || arg === '-h') {
      console.log('Usage: npm run creative-lab -- [--guidance "text"] [--vibe "text"] [--count 4] [--profile path] [--data path]');
      process.exit(0);
    }
  }

  return options;
}

function readJson(filePath: string): JsonObject {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing file: ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as JsonObject;
}

function isPlainObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeDeep(base: JsonObject, override: JsonObject): JsonObject {
  const merged: JsonObject = { ...base };

  for (const [key, overrideValue] of Object.entries(override)) {
    const baseValue = merged[key];

    if (isPlainObject(baseValue) && isPlainObject(overrideValue)) {
      merged[key] = mergeDeep(baseValue, overrideValue);
      continue;
    }

    merged[key] = overrideValue;
  }

  return merged;
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function conceptLibrary(vibe: string, guidance: string): Concept[] {
  const guidanceLine = guidance.trim() ? `Guidance: ${guidance.trim()}` : 'Guidance: none provided';
  const vibeLine = `Vibe seed: ${vibe}`;

  return [
    {
      id: 'concept-01-editorial-quiet-luxury',
      title: 'Editorial Quiet Luxury',
      direction: `${vibeLine} • Minimal cream/charcoal aesthetic, high whitespace, premium calm. ${guidanceLine}`,
      templatePath: 'templates/creative-lab/editorial-magazine.hbs',
      profileOverrides: {
        colors: { bg: '#2F3033', text: '#F3EFE9', accent: '#D6C9B9', muted: '#AFA79D', stroke: '#4A4B4E' },
        tokens: { h1Size: 104, bodySize: 22, gap: 24, padding: 62 }
      },
      dataOverrides: {
        tagline: 'Refined essentials, presented with confident restraint.',
        launchLine: 'Editorial release sequence now active.'
      }
    },
    {
      id: 'concept-02-neon-kinetic-social',
      title: 'Neon Kinetic Social',
      direction: `${vibeLine} • Aggressive social-energy contrast, electric accents, punchy hierarchy. ${guidanceLine}`,
      templatePath: 'templates/creative-lab/tech-dashboard.hbs',
      profileOverrides: {
        colors: { bg: '#080B14', text: '#F2F7FF', accent: '#2BEEFF', muted: '#8FA5C4', stroke: '#1D2F50' },
        tokens: { h1Size: 118, bodySize: 23, gap: 30, padding: 56 }
      },
      dataOverrides: {
        tagline: 'Engineered to stop the scroll in under one second.',
        launchLine: 'Drop incoming // watch this space.'
      }
    },
    {
      id: 'concept-03-brutalist-poster',
      title: 'Brutalist Poster',
      direction: `${vibeLine} • Hard-grid visual language, stark text blocks, direct utility tone. ${guidanceLine}`,
      templatePath: 'templates/creative-lab/brutalist-poster.hbs',
      profileOverrides: {
        colors: { bg: '#131313', text: '#F7F7F5', accent: '#F4D35E', muted: '#BFBFB8', stroke: '#3A3A36' },
        tokens: { h1Size: 122, bodySize: 22, gap: 18, padding: 52 }
      },
      dataOverrides: {
        tagline: 'Built for signal clarity, speed, and decisive action.',
        launchLine: 'Next model: April 2026 // stay tuned.'
      }
    },
    {
      id: 'concept-04-cinematic-dark-mode',
      title: 'Cinematic Dark Mode',
      direction: `${vibeLine} • Glossy highlights, soft glow depth, premium trailer mood. ${guidanceLine}`,
      templatePath: 'templates/creative-lab/catalog-split.hbs',
      profileOverrides: {
        colors: { bg: '#090909', text: '#F6F4F2', accent: '#E7BA7A', muted: '#A89A8B', stroke: '#332920' },
        tokens: { h1Size: 112, bodySize: 22, gap: 28, padding: 60 }
      },
      dataOverrides: {
        tagline: 'Performance, elevated through cinematic presentation.',
        launchLine: 'Premiere window: April 2026.'
      }
    },
    {
      id: 'concept-05-clean-tech-grid',
      title: 'Clean Tech Grid',
      direction: `${vibeLine} • Product-spec precision, crisp spacing, high readability. ${guidanceLine}`,
      templatePath: 'templates/creative-lab/tech-dashboard.hbs',
      profileOverrides: {
        colors: { bg: '#0F1522', text: '#F4F8FF', accent: '#79D5FF', muted: '#97A9C2', stroke: '#233249' },
        tokens: { h1Size: 98, bodySize: 21, gap: 26, padding: 58 }
      },
      dataOverrides: {
        tagline: 'Clarity-first creative for product-led campaigns.',
        launchLine: 'The next release is approaching.'
      }
    },
    {
      id: 'concept-06-warm-premium-commerce',
      title: 'Warm Premium Commerce',
      direction: `${vibeLine} • Commerce-forward elegance, warm neutrals, conversion-focused CTA hierarchy. ${guidanceLine}`,
      templatePath: 'templates/creative-lab/editorial-magazine.hbs',
      profileOverrides: {
        colors: { bg: '#2B2724', text: '#F6F1EB', accent: '#E0B97F', muted: '#B8A691', stroke: '#4A3E35' },
        tokens: { h1Size: 102, bodySize: 22, gap: 24, padding: 60 }
      },
      dataOverrides: {
        tagline: 'Built to convert attention into high-intent action.',
        launchLine: 'Campaign drop lands April 2026.'
      }
    }
  ];
}

function runRender(templatePath: string, profilePath: string, dataPath: string, htmlOut: string, pngOut: string): void {
  const result = spawnSync(
    'npx',
    [
      'tsx',
      'scripts/render.ts',
      '--template',
      templatePath,
      '--profile',
      profilePath,
      '--data',
      dataPath,
      '--html',
      htmlOut,
      '--png',
      pngOut
    ],
    { stdio: 'inherit' }
  );

  if (result.status !== 0) {
    throw new Error('Render command failed during creative lab generation.');
  }
}

function buildIndexHtml(runDir: string, concepts: Concept[]): string {
  const cards = concepts
    .map(
      (concept) => `
      <article class="card">
        <h2>${concept.title}</h2>
        <p>${concept.direction}</p>
        <img src="${concept.id}/infographic.png" alt="${concept.title}" />
      </article>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Creative Lab Output</title>
    <style>
      body { margin: 0; padding: 24px; background: #0f1218; color: #e7ecf7; font-family: Inter, system-ui, sans-serif; }
      h1 { margin: 0 0 8px; font-size: 28px; }
      p.sub { margin: 0 0 20px; color: #a7b0c4; }
      .grid { display: grid; gap: 18px; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); }
      .card { background: #161b24; border: 1px solid #283246; border-radius: 12px; padding: 12px; }
      .card h2 { margin: 6px 0 8px; font-size: 16px; }
      .card p { margin: 0 0 10px; font-size: 13px; color: #b2bdd3; line-height: 1.35; }
      .card img { width: 100%; border-radius: 8px; display: block; }
      .meta { margin-top: 16px; color: #95a0b8; font-size: 12px; }
    </style>
  </head>
  <body>
    <h1>Creative Lab Concepts</h1>
    <p class="sub">Multiple intentional directions generated from one brief. Pick one to refine or blend.</p>
    <section class="grid">${cards}
    </section>
    <p class="meta">Folder: ${runDir}</p>
  </body>
</html>`;
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));

  const baseProfile = readJson(options.profilePath);
  const baseData = readJson(options.dataPath);

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const runSlug = `creative-${timestamp}`;
  const runDir = path.resolve(options.outDir, runSlug);
  fs.mkdirSync(runDir, { recursive: true });

  const selectedConcepts = conceptLibrary(options.vibe, options.guidance).slice(0, options.count);

  for (const concept of selectedConcepts) {
    const conceptDir = path.join(runDir, concept.id);
    fs.mkdirSync(conceptDir, { recursive: true });

    const profile = mergeDeep(baseProfile, concept.profileOverrides);
    const data = mergeDeep(baseData, concept.dataOverrides);

    const profilePath = path.join(conceptDir, 'profile.json');
    const dataPath = path.join(conceptDir, 'intake.json');
    const htmlOut = path.join(conceptDir, 'render.html');
    const pngOut = path.join(conceptDir, 'infographic.png');

    fs.writeFileSync(profilePath, `${JSON.stringify(profile, null, 2)}\n`, 'utf8');
    fs.writeFileSync(dataPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    fs.writeFileSync(path.join(conceptDir, 'direction.txt'), `${concept.direction}\n`, 'utf8');

    runRender(concept.templatePath, profilePath, dataPath, htmlOut, pngOut);
  }

  const indexHtmlPath = path.join(runDir, 'index.html');
  fs.writeFileSync(indexHtmlPath, buildIndexHtml(path.relative(process.cwd(), runDir), selectedConcepts), 'utf8');

  const lastRunPath = path.resolve(options.outDir, 'last-run.json');
  fs.mkdirSync(path.dirname(lastRunPath), { recursive: true });
  fs.writeFileSync(
    lastRunPath,
    `${JSON.stringify(
      {
        runDir: path.relative(process.cwd(), runDir),
        createdAt: new Date().toISOString(),
        vibe: options.vibe,
        guidance: options.guidance,
        count: options.count,
        concepts: selectedConcepts.map((item) => ({ id: item.id, title: item.title }))
      },
      null,
      2
    )}\n`,
    'utf8'
  );

  console.log('Creative lab complete');
  console.log(` - Run folder: ${path.relative(process.cwd(), runDir)}`);
  console.log(` - Review   : ${path.relative(process.cwd(), indexHtmlPath)}`);
}

main();
