import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';

function slugifyClientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function printUsage(): void {
  console.log('Usage: npm run zip-client -- <create|extract> "Client Name" [args]');
  console.log('');
  console.log('Create archive:');
  console.log('  npm run zip-client -- create "Client Name" [sourceSubfolder] [archiveName]');
  console.log('  Example: npm run zip-client -- create "Richard Harvey Watch Co" product-photos photos-backup.zip');
  console.log('');
  console.log('Extract archive:');
  console.log('  npm run zip-client -- extract "Client Name" <archivePathOrName> [targetSubfolder]');
  console.log('  Example: npm run zip-client -- extract "Richard Harvey Watch Co" photos-backup.zip product-photos');
}

function resolveClientRoot(clientName: string): string {
  const referencesRoot = path.resolve('references');
  const directPath = path.join(referencesRoot, clientName);
  const slugPath = path.join(referencesRoot, slugifyClientName(clientName));
  const clientRoot = fs.existsSync(directPath) ? directPath : slugPath;

  if (!fs.existsSync(clientRoot)) {
    throw new Error(
      `Client folder not found for: ${clientName}.\n` +
        'Run `npm run new-client -- "Client Name"` first.'
    );
  }

  return clientRoot;
}

function ensureZipToolsAvailable(): void {
  const zipCheck = spawnSync('zip', ['-v'], { stdio: 'ignore' });
  const unzipCheck = spawnSync('unzip', ['-v'], { stdio: 'ignore' });

  if (zipCheck.status !== 0 || unzipCheck.status !== 0) {
    throw new Error('zip/unzip commands are required. On macOS they should be available by default.');
  }
}

function runZipCommand(args: string[], cwd: string): void {
  const result = spawnSync('zip', args, { cwd, stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error('zip command failed.');
  }
}

function runUnzipCommand(args: string[], cwd: string): void {
  const result = spawnSync('unzip', args, { cwd, stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error('unzip command failed.');
  }
}

function createArchive(clientRoot: string, sourceSubfolder?: string, archiveName?: string): void {
  const source = sourceSubfolder?.trim() ? sourceSubfolder : '.';
  const sourcePath = path.resolve(clientRoot, source);

  if (!sourcePath.startsWith(clientRoot)) {
    throw new Error('Source subfolder must stay inside the client folder.');
  }

  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Source not found: ${source}`);
  }

  const safeDefaultName = source === '.' ? 'client-assets.zip' : `${source.replace(/[\\/]/g, '-')}.zip`;
  const zipFileName = (archiveName?.trim() || safeDefaultName).endsWith('.zip')
    ? archiveName?.trim() || safeDefaultName
    : `${archiveName?.trim() || safeDefaultName}.zip`;

  const archivesDir = path.join(clientRoot, 'archives');
  fs.mkdirSync(archivesDir, { recursive: true });
  const zipFilePath = path.join(archivesDir, zipFileName);

  const relativeFromClientRoot = path.relative(clientRoot, sourcePath) || '.';

  if (relativeFromClientRoot === '.') {
    runZipCommand(['-r', zipFilePath, '.', '-x', 'archives/*'], clientRoot);
  } else {
    runZipCommand(['-r', zipFilePath, relativeFromClientRoot], clientRoot);
  }

  console.log(`Archive created: ${path.relative(process.cwd(), zipFilePath)}`);
}

function extractArchive(clientRoot: string, archivePathOrName: string, targetSubfolder?: string): void {
  const archiveCandidate = archivePathOrName.trim();
  const maybeAbsoluteArchive = path.resolve(process.cwd(), archiveCandidate);
  const archiveInClientArchives = path.join(clientRoot, 'archives', archiveCandidate);

  const archivePath = fs.existsSync(maybeAbsoluteArchive)
    ? maybeAbsoluteArchive
    : fs.existsSync(archiveInClientArchives)
      ? archiveInClientArchives
      : path.resolve(clientRoot, archiveCandidate);

  if (!fs.existsSync(archivePath)) {
    throw new Error(`Archive not found: ${archivePathOrName}`);
  }

  if (path.extname(archivePath).toLowerCase() !== '.zip') {
    throw new Error('Only .zip archives are supported.');
  }

  const target = targetSubfolder?.trim() || 'imports';
  const targetPath = path.resolve(clientRoot, target);

  if (!targetPath.startsWith(clientRoot)) {
    throw new Error('Target subfolder must stay inside the client folder.');
  }

  fs.mkdirSync(targetPath, { recursive: true });
  runUnzipCommand(['-o', archivePath, '-d', targetPath], clientRoot);

  console.log(`Archive extracted to: ${path.relative(process.cwd(), targetPath)}`);
}

function main(): void {
  const [mode, clientName, arg3, arg4] = process.argv.slice(2);

  if (!mode || !clientName) {
    printUsage();
    process.exit(1);
  }

  if (mode !== 'create' && mode !== 'extract') {
    printUsage();
    process.exit(1);
  }

  ensureZipToolsAvailable();
  const clientRoot = resolveClientRoot(clientName);

  if (mode === 'create') {
    createArchive(clientRoot, arg3, arg4);
    return;
  }

  if (!arg3) {
    throw new Error('Missing archive path/name for extract mode.');
  }

  extractArchive(clientRoot, arg3, arg4);
}

main();
