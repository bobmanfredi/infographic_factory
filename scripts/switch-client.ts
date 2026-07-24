import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

type Specs = {
  caseSize: string;
  thickness: string;
  movement: string;
  waterResistance: string;
  crystal: string;
  materials: string;
};

type IntakeData = {
  productName: string;
  tagline: string;
  launchLine: string;
  brandName: string;
  logoUrl?: string;
  heroImageUrl?: string;
  clientSlug: string;
  specs: Specs;
};

type BrandProfile = {
  clientName?: string;
};

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);

function slugifyClientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function printUsage(): void {
  console.log('Usage: npm run switch-client -- "Client Name"');
  console.log('Example: npm run switch-client -- "Richard Harvey Watch Co"');
}

function titleCaseFromSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function safeReadJson<T>(filePath: string): T | undefined {
  if (!fs.existsSync(filePath)) {
    return undefined;
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  try {
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

function toPosixPath(value: string): string {
  return value.split(path.sep).join('/');
}

function pickFirstAssetFile(folderPath: string): string | undefined {
  if (!fs.existsSync(folderPath)) {
    return undefined;
  }

  const entries = fs
    .readdirSync(folderPath, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => ALLOWED_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((left, right) => left.localeCompare(right));

  if (entries.length === 0) {
    return undefined;
  }

  return path.join(folderPath, entries[0]);
}

function defaultSpecs(): Specs {
  return {
    caseSize: 'TBD',
    thickness: 'TBD',
    movement: 'TBD',
    waterResistance: 'TBD',
    crystal: 'TBD',
    materials: 'TBD'
  };
}

function main(): void {
  const clientNameInput = process.argv.slice(2).join(' ').trim();

  if (!clientNameInput) {
    printUsage();
    process.exit(1);
  }

  const referencesRoot = path.resolve('references');
  const directPath = path.join(referencesRoot, clientNameInput);
  const slug = slugifyClientName(clientNameInput);
  const slugPath = path.join(referencesRoot, slug);

  const clientRoot = fs.existsSync(directPath) ? directPath : slugPath;

  if (!fs.existsSync(clientRoot)) {
    throw new Error(
      `Client folder not found for: ${clientNameInput}.\n` +
        'Create it first with `npm run new-client -- "Client Name"`.'
    );
  }

  const clientSlug = path.basename(clientRoot);
  const brandProfilePath = path.join(clientRoot, 'copy', 'brand-profile.json');
  const brandProfile = safeReadJson<BrandProfile>(brandProfilePath);

  const brandName = brandProfile?.clientName?.trim() || titleCaseFromSlug(clientSlug);

  const logoFile = pickFirstAssetFile(path.join(clientRoot, 'logos'));
  const heroFile =
    pickFirstAssetFile(path.join(clientRoot, 'product-photos-optimized')) ??
    pickFirstAssetFile(path.join(clientRoot, 'product-photos'));

  const nextIntake: IntakeData = {
    productName: 'New Campaign',
    tagline: 'Add campaign-ready value proposition here.',
    launchLine: 'Add launch line here.',
    brandName,
    clientSlug,
    specs: defaultSpecs()
  };

  if (logoFile) {
    nextIntake.logoUrl = toPosixPath(path.relative(process.cwd(), logoFile));
  }

  if (heroFile) {
    nextIntake.heroImageUrl = toPosixPath(path.relative(process.cwd(), heroFile));
  }

  const intakePath = path.resolve('run', 'intake.json');
  fs.mkdirSync(path.dirname(intakePath), { recursive: true });
  fs.writeFileSync(intakePath, `${JSON.stringify(nextIntake, null, 2)}\n`, 'utf8');

  const activeClientPath = path.resolve('run', 'active-client.json');
  fs.writeFileSync(
    activeClientPath,
    `${JSON.stringify(
      {
        clientName: brandName,
        clientSlug,
        switchedAt: new Date().toISOString()
      },
      null,
      2
    )}\n`,
    'utf8'
  );

  console.log(`Switched active client: ${brandName} (${clientSlug})`);
  console.log('Updated files:');
  console.log(' - run/intake.json');
  console.log(' - run/active-client.json');
  console.log(`Logo detected: ${nextIntake.logoUrl ?? 'none'}`);
  console.log(`Hero detected: ${nextIntake.heroImageUrl ?? 'none'}`);
}

main();
