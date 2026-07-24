import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const STANDARD_SUBFOLDERS = [
  'logos',
  'brand-assets',
  'product-photos',
  'inspiration',
  'web-screenshots',
  'website-code-snapshots',
  'copy',
  'exports',
  'campaign-inspiration-1'
] as const;

function slugifyClientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeFileIfMissing(filePath: string, content: string): void {
  if (fs.existsSync(filePath)) {
    return;
  }

  fs.writeFileSync(filePath, content, 'utf8');
}

function printUsage(): void {
  console.log('Usage: npm run new-client -- "Client Name"');
  console.log('Example: npm run new-client -- "Acme Medical"');
}

function main(): void {
  const clientName = process.argv.slice(2).join(' ').trim();

  if (!clientName) {
    printUsage();
    process.exit(1);
  }

  const clientSlug = slugifyClientName(clientName);

  if (!clientSlug) {
    throw new Error('Client name could not be converted to a valid folder name.');
  }

  const referencesRoot = path.resolve('references');
  const clientRoot = path.join(referencesRoot, clientSlug);

  ensureDir(clientRoot);

  for (const folderName of STANDARD_SUBFOLDERS) {
    ensureDir(path.join(clientRoot, folderName));
  }

  const brandProfilePath = path.join(clientRoot, 'copy', 'brand-profile.json');
  const campaignBriefPath = path.join(clientRoot, 'copy', 'campaign-brief.md');
  const campaignNotesPath = path.join(clientRoot, 'campaign-inspiration-1', 'notes.txt');

  writeFileIfMissing(
    brandProfilePath,
    `${JSON.stringify(
      {
        clientName,
        brandVoice: '',
        targetAudience: '',
        primaryColors: [],
        typography: [],
        mustUse: [],
        avoid: []
      },
      null,
      2
    )}\n`
  );

  writeFileIfMissing(
    campaignBriefPath,
    `# Campaign Brief — ${clientName}\n\n## Goal\n\n\n## Offer / Message\n\n\n## Audience\n\n\n## Deliverables\n\n- Social post\n- Story variant\n- Kickstarter-style hero\n\n## Constraints\n\n- Keep brand compliance\n- Use approved assets only\n\n## Notes\n\n`
  );

  writeFileIfMissing(
    campaignNotesPath,
    `Campaign inspiration notes for ${clientName}\n\n- Why this reference matters:\n- Mood keywords:\n- Elements to adapt:\n`
  );

  console.log(`Client scaffold ready: references/${clientSlug}`);
  console.log('Folders created/verified:');
  for (const folderName of STANDARD_SUBFOLDERS) {
    console.log(` - ${folderName}`);
  }
  console.log('Starter files:');
  console.log(` - references/${clientSlug}/copy/brand-profile.json`);
  console.log(` - references/${clientSlug}/copy/campaign-brief.md`);
  console.log(` - references/${clientSlug}/campaign-inspiration-1/notes.txt`);
}

main();
