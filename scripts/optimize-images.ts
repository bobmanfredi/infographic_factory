import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';

const SUPPORTED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);

type StatsSummary = {
  processed: number;
  skipped: number;
  bytesBefore: number;
  bytesAfter: number;
};

function slugifyClientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function printUsage(): void {
  console.log('Usage: npm run optimize-images -- "Client Name" [maxWidth] [jpegQuality] [sourceSubfolder] [targetSubfolder]');
  console.log('Example: npm run optimize-images -- "Richard Harvey Watch Co" 1600 78 product-photos product-photos-optimized');
}

function ensureSipsAvailable(): void {
  const result = spawnSync('sips', ['--help'], { stdio: 'ignore' });
  if (result.status !== 0) {
    throw new Error('sips is required for optimize-images. This command is intended for macOS.');
  }
}

function resolveClientRoot(clientName: string): string {
  const referencesRoot = path.resolve('references');
  const directPath = path.join(referencesRoot, clientName);
  const slugPath = path.join(referencesRoot, slugifyClientName(clientName));
  const clientRoot = fs.existsSync(directPath) ? directPath : slugPath;

  if (!fs.existsSync(clientRoot)) {
    throw new Error(
      `Client folder not found for: ${clientName}.\n` +
        'Run npm run new-client -- "Client Name" first.'
    );
  }

  return clientRoot;
}

function toMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function listSourceImages(sourceDir: string): string[] {
  if (!fs.existsSync(sourceDir)) {
    return [];
  }

  return fs
    .readdirSync(sourceDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => SUPPORTED_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => a.localeCompare(b));
}

function optimizeOneImage(
  sourcePath: string,
  targetPath: string,
  maxWidth: number,
  jpegQuality: number
): { ok: boolean; sourceBytes: number; targetBytes: number } {
  const extension = path.extname(sourcePath).toLowerCase();
  const sourceBytes = fs.statSync(sourcePath).size;

  const args = ['-Z', String(maxWidth)];

  if (extension === '.jpg' || extension === '.jpeg') {
    args.push('-s', 'format', 'jpeg', '-s', 'formatOptions', String(jpegQuality));
  }

  args.push(sourcePath, '--out', targetPath);

  const result = spawnSync('sips', args, { stdio: 'ignore' });

  if (result.status !== 0 || !fs.existsSync(targetPath)) {
    return { ok: false, sourceBytes, targetBytes: 0 };
  }

  const targetBytes = fs.statSync(targetPath).size;
  return { ok: true, sourceBytes, targetBytes };
}

function main(): void {
  const [clientName, maxWidthArg, jpegQualityArg, sourceSubfolderArg, targetSubfolderArg] = process.argv.slice(2);

  if (!clientName) {
    printUsage();
    process.exit(1);
  }

  ensureSipsAvailable();

  const maxWidth = maxWidthArg ? Number.parseInt(maxWidthArg, 10) : 1600;
  const jpegQuality = jpegQualityArg ? Number.parseInt(jpegQualityArg, 10) : 78;

  if (!Number.isInteger(maxWidth) || maxWidth <= 0) {
    throw new Error(`Invalid maxWidth: ${maxWidthArg}`);
  }

  if (!Number.isInteger(jpegQuality) || jpegQuality < 20 || jpegQuality > 100) {
    throw new Error('jpegQuality must be an integer between 20 and 100.');
  }

  const sourceSubfolder = sourceSubfolderArg?.trim() || 'product-photos';
  const targetSubfolder = targetSubfolderArg?.trim() || 'product-photos-optimized';

  const clientRoot = resolveClientRoot(clientName);
  const sourceDir = path.resolve(clientRoot, sourceSubfolder);
  const targetDir = path.resolve(clientRoot, targetSubfolder);

  if (!sourceDir.startsWith(clientRoot) || !targetDir.startsWith(clientRoot)) {
    throw new Error('sourceSubfolder and targetSubfolder must stay inside the client folder.');
  }

  fs.mkdirSync(targetDir, { recursive: true });

  const sourceImages = listSourceImages(sourceDir);
  if (sourceImages.length === 0) {
    console.log(`No supported images found in ${path.relative(process.cwd(), sourceDir)}.`);
    console.log('Supported formats: .jpg, .jpeg, .png');
    return;
  }

  const summary: StatsSummary = {
    processed: 0,
    skipped: 0,
    bytesBefore: 0,
    bytesAfter: 0
  };

  for (const fileName of sourceImages) {
    const sourcePath = path.join(sourceDir, fileName);
    const extension = path.extname(fileName).toLowerCase();
    const baseName = path.basename(fileName, extension);
    const targetExt = extension === '.jpeg' ? '.jpg' : extension;
    const targetPath = path.join(targetDir, `${baseName}${targetExt}`);

    const result = optimizeOneImage(sourcePath, targetPath, maxWidth, jpegQuality);

    summary.bytesBefore += result.sourceBytes;

    if (!result.ok) {
      summary.skipped += 1;
      console.log(`Skipped: ${fileName}`);
      continue;
    }

    summary.processed += 1;
    summary.bytesAfter += result.targetBytes;
    console.log(`Optimized: ${fileName} -> ${path.basename(targetPath)}`);
  }

  console.log('');
  console.log(`Client: ${path.basename(clientRoot)}`);
  console.log(`Source: ${path.relative(process.cwd(), sourceDir)}`);
  console.log(`Target: ${path.relative(process.cwd(), targetDir)}`);
  console.log(`Processed: ${summary.processed}`);
  console.log(`Skipped: ${summary.skipped}`);
  console.log(`Before: ${toMb(summary.bytesBefore)}`);
  console.log(`After: ${toMb(summary.bytesAfter)}`);

  if (summary.bytesBefore > 0 && summary.bytesAfter > 0) {
    const savedPercent = ((summary.bytesBefore - summary.bytesAfter) / summary.bytesBefore) * 100;
    console.log(`Saved: ${savedPercent.toFixed(1)}%`);
  }
}

main();
