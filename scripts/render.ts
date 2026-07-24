import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import Handlebars from 'handlebars';
import puppeteer from 'puppeteer';

type RenderOptions = {
  templatePath: string;
  profilePath: string;
  dataPath: string;
  htmlOut: string;
  pngOut: string;
  pdfOut?: string;
  width?: number;
  height?: number;
};

type FrameConfig = {
  width?: number;
  height?: number;
};

type RenderData = {
  frame?: FrameConfig;
  [key: string]: unknown;
};

function mimeTypeForExtension(extension: string): string {
  const normalized = extension.toLowerCase();

  if (normalized === '.png') {
    return 'image/png';
  }

  if (normalized === '.jpg' || normalized === '.jpeg') {
    return 'image/jpeg';
  }

  if (normalized === '.webp') {
    return 'image/webp';
  }

  if (normalized === '.svg') {
    return 'image/svg+xml';
  }

  if (normalized === '.gif') {
    return 'image/gif';
  }

  return 'application/octet-stream';
}

function resolveLocalAssetPath(value: string): string | undefined {
  const trimmed = value.trim();

  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return undefined;
  }

  let candidatePath = trimmed;

  if (trimmed.startsWith('file://')) {
    candidatePath = decodeURIComponent(trimmed.replace(/^file:\/\//, ''));
  }

  const absolutePath = path.isAbsolute(candidatePath) ? candidatePath : path.resolve(candidatePath);

  if (!fs.existsSync(absolutePath)) {
    return undefined;
  }

  const stat = fs.statSync(absolutePath);
  if (!stat.isFile()) {
    return undefined;
  }

  return absolutePath;
}

function inlineLocalAssets(value: unknown): unknown {
  if (typeof value === 'string') {
    const assetPath = resolveLocalAssetPath(value);

    if (!assetPath) {
      return value;
    }

    const extension = path.extname(assetPath);
    const mimeType = mimeTypeForExtension(extension);
    const fileBuffer = fs.readFileSync(assetPath);
    return `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
  }

  if (Array.isArray(value)) {
    return value.map((entry) => inlineLocalAssets(entry));
  }

  if (isPlainObject(value)) {
    const next: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      next[key] = inlineLocalAssets(entry);
    }

    return next;
  }

  return value;
}

function printUsage(): void {
  console.log(`Usage: tsx scripts/render.ts [options]

Options:
  --template <path>   Handlebars template file (default: templates/specs.hbs)
  --profile <path>    JSON profile defaults (default: profiles/default.json)
  --data <path>       JSON data/context file (default: run/intake.json)
  --html <path>       Output HTML path (default: output/render.html)
  --png <path>        Output PNG path (default: output/infographic.png)
  --pdf <path>        Optional output PDF path
  --width <number>    Viewport width override
  --height <number>   Viewport height override
  --help              Show this help
`);
}

function parseArgs(argv: string[]): RenderOptions {
  const defaults: RenderOptions = {
    templatePath: 'templates/specs.hbs',
    profilePath: 'profiles/default.json',
    dataPath: 'run/intake.json',
    htmlOut: 'output/render.html',
    pngOut: 'output/infographic.png'
  };

  const options: RenderOptions = { ...defaults };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];

    if (arg === '--help' || arg === '-h') {
      printUsage();
      process.exit(0);
    }

    if (arg === '--template' && next) {
      options.templatePath = next;
      index += 1;
      continue;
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

    if (arg === '--html' && next) {
      options.htmlOut = next;
      index += 1;
      continue;
    }

    if (arg === '--png' && next) {
      options.pngOut = next;
      index += 1;
      continue;
    }

    if (arg === '--pdf' && next) {
      options.pdfOut = next;
      index += 1;
      continue;
    }

    if (arg === '--width' && next) {
      const value = Number.parseInt(next, 10);
      if (Number.isNaN(value) || value <= 0) {
        throw new Error(`Invalid --width value: ${next}`);
      }
      options.width = value;
      index += 1;
      continue;
    }

    if (arg === '--height' && next) {
      const value = Number.parseInt(next, 10);
      if (Number.isNaN(value) || value <= 0) {
        throw new Error(`Invalid --height value: ${next}`);
      }
      options.height = value;
      index += 1;
      continue;
    }

    if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

function ensureParentDir(filePath: string): void {
  const parentDir = path.dirname(filePath);
  fs.mkdirSync(parentDir, { recursive: true });
}

function readJsonFile(filePath: string): RenderData {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(`Expected an object in JSON file: ${filePath}`);
  }

  return parsed as RenderData;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeRenderData(base: RenderData, override: RenderData): RenderData {
  const merged: Record<string, unknown> = { ...base };

  for (const [key, overrideValue] of Object.entries(override)) {
    const baseValue = merged[key];

    if (isPlainObject(baseValue) && isPlainObject(overrideValue)) {
      merged[key] = mergeRenderData(baseValue as RenderData, overrideValue as RenderData);
      continue;
    }

    merged[key] = overrideValue;
  }

  return merged as RenderData;
}

function pickViewport(options: RenderOptions, data: RenderData): { width: number; height: number } {
  const fallbackWidth = 1080;
  const fallbackHeight = 1350;

  const frameWidth = data.frame?.width;
  const frameHeight = data.frame?.height;

  const width = options.width ?? (typeof frameWidth === 'number' && frameWidth > 0 ? frameWidth : fallbackWidth);
  const height =
    options.height ?? (typeof frameHeight === 'number' && frameHeight > 0 ? frameHeight : fallbackHeight);

  return { width, height };
}

async function renderWithPuppeteer(
  html: string,
  viewport: { width: number; height: number },
  pngPath: string,
  pdfPath?: string
): Promise<void> {
  const browser = await puppeteer.launch({ headless: true });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: viewport.width, height: viewport.height, deviceScaleFactor: 2 });
    await page.setContent(html, { waitUntil: 'load', timeout: 120000 });

    await page.screenshot({ path: pngPath, type: 'png', fullPage: true, captureBeyondViewport: true });

    if (pdfPath) {
      await page.pdf({
        path: pdfPath,
        printBackground: true,
        width: `${viewport.width}px`,
        height: `${viewport.height}px`,
        preferCSSPageSize: true
      });
    }
  } finally {
    await browser.close();
  }
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(options.templatePath)) {
    throw new Error(
      `Template not found: ${options.templatePath}.\n` +
        'Create a template file or pass --template <path> to an existing .hbs file.'
    );
  }

  if (!fs.existsSync(options.profilePath)) {
    throw new Error(
      `Profile file not found: ${options.profilePath}.\n` +
        'Create a profile file or pass --profile <path> to an existing .json file.'
    );
  }

  if (!fs.existsSync(options.dataPath)) {
    throw new Error(
      `Data file not found: ${options.dataPath}.\n` +
        'Create a JSON context file or pass --data <path> to an existing .json file.'
    );
  }

  const templateSource = fs.readFileSync(options.templatePath, 'utf8');
  const profile = readJsonFile(options.profilePath);
  const data = readJsonFile(options.dataPath);
  const renderData = inlineLocalAssets(mergeRenderData(profile, data)) as RenderData;
  const template = Handlebars.compile(templateSource, { strict: false });
  const html = template(renderData);

  ensureParentDir(options.htmlOut);
  ensureParentDir(options.pngOut);
  if (options.pdfOut) {
    ensureParentDir(options.pdfOut);
  }

  fs.writeFileSync(options.htmlOut, html, 'utf8');

  const viewport = pickViewport(options, renderData);
  await renderWithPuppeteer(html, viewport, options.pngOut, options.pdfOut);

  console.log('Render complete');
  console.log(` - HTML: ${options.htmlOut}`);
  console.log(` - PNG : ${options.pngOut}`);
  if (options.pdfOut) {
    console.log(` - PDF : ${options.pdfOut}`);
  }
  console.log(` - Size: ${viewport.width}x${viewport.height}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Render failed: ${message}`);
  process.exit(1);
});
