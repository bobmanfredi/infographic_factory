import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

function slugifyClientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function printUsage(): void {
  console.log('Usage: npm run new-campaign -- "Client Name" [number]');
  console.log('Example (auto-next): npm run new-campaign -- "Richard Harvey Watch Co"');
  console.log('Example (specific):  npm run new-campaign -- "Richard Harvey Watch Co" 4');
}

function getExistingCampaignNumbers(clientRoot: string): number[] {
  if (!fs.existsSync(clientRoot)) {
    return [];
  }

  const entries = fs.readdirSync(clientRoot, { withFileTypes: true });
  const numbers: number[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }

    const match = entry.name.match(/^campaign-inspiration-(\d+)$/);
    if (!match) {
      continue;
    }

    const parsed = Number.parseInt(match[1], 10);
    if (Number.isInteger(parsed) && parsed > 0) {
      numbers.push(parsed);
    }
  }

  return numbers;
}

function pickCampaignNumber(existingNumbers: number[], requested?: string): number {
  if (requested) {
    const parsed = Number.parseInt(requested, 10);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      throw new Error(`Invalid campaign number: ${requested}`);
    }

    return parsed;
  }

  if (existingNumbers.length === 0) {
    return 1;
  }

  return Math.max(...existingNumbers) + 1;
}

function writeFileIfMissing(filePath: string, content: string): void {
  if (fs.existsSync(filePath)) {
    return;
  }

  fs.writeFileSync(filePath, content, 'utf8');
}

function main(): void {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    printUsage();
    process.exit(1);
  }

  const maybeNumber = args.at(-1);
  const hasExplicitNumber = typeof maybeNumber === 'string' && /^\d+$/.test(maybeNumber);

  const clientName = (hasExplicitNumber ? args.slice(0, -1) : args).join(' ').trim();

  if (!clientName) {
    printUsage();
    process.exit(1);
  }

  const clientSlug = slugifyClientName(clientName);

  if (!clientSlug) {
    throw new Error('Client name could not be converted to a valid folder name.');
  }

  const clientRoot = path.resolve('references', clientSlug);

  if (!fs.existsSync(clientRoot)) {
    throw new Error(
      `Client folder not found: references/${clientSlug}.\n` +
        'Run `npm run new-client -- "Client Name"` first.'
    );
  }

  const existingNumbers = getExistingCampaignNumbers(clientRoot);
  const campaignNumber = pickCampaignNumber(existingNumbers, hasExplicitNumber ? maybeNumber : undefined);
  const campaignFolderName = `campaign-inspiration-${campaignNumber}`;
  const campaignFolderPath = path.join(clientRoot, campaignFolderName);

  fs.mkdirSync(campaignFolderPath, { recursive: true });

  const notesPath = path.join(campaignFolderPath, 'notes.txt');
  writeFileIfMissing(
    notesPath,
    `Campaign inspiration notes for ${clientName} (${campaignFolderName})\n\n- Why this reference matters:\n- Mood keywords:\n- Elements to adapt:\n`
  );

  console.log(`Campaign scaffold ready: references/${clientSlug}/${campaignFolderName}`);
  console.log(`Starter file: references/${clientSlug}/${campaignFolderName}/notes.txt`);
}

main();
