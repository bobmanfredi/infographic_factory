import { readdir, readFile } from 'fs/promises';
import path from 'path';

const templatesDir = path.resolve(new URL('../templates', import.meta.url).pathname);
const registryPath = path.join(templatesDir, 'registry.json');

async function main() {
  let registry: Record<string, any> = {};
  try {
    const raw = await readFile(registryPath, 'utf8');
    registry = JSON.parse(raw);
  } catch {
    // ignore if missing
  }

  const files = await readdir(templatesDir).catch(() => [] as string[]);
  const hbs = files.filter(f => f.endsWith('.hbs'));

  if (Object.keys(registry).length) {
    console.log('Templates (from registry):');
    for (const [key, meta] of Object.entries(registry)) {
      console.log(`- ${key}: ${meta.title} — ${meta.description} (${meta.file})`);
    }
  } else if (hbs.length) {
    console.log('Templates:');
    for (const f of hbs) console.log('- %s', f);
  } else {
    console.log('No templates found in templates/');
  }
}

main().catch(err => { console.error(err); process.exit(1); });
