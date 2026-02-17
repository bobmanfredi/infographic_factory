import { readdir } from 'fs/promises';
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

function readJson(p: string) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function readYaml(p: string) { return yaml.load(fs.readFileSync(p, 'utf8')) as any; }

function validateStyle(obj: any) {
  const errors: string[] = [];
  if (!obj || typeof obj !== 'object') return ['not an object'];
  if (!obj.name) errors.push('missing name');
  if (!obj.tokens || typeof obj.tokens !== 'object') errors.push('missing tokens');
  else {
    const req = ['radius','padding','gap','h1Size','h2Size','bodySize','labelSize','borderWidth'];
    for (const r of req) if (typeof obj.tokens[r] !== 'number') errors.push(`tokens.${r} must be number`);
  }
  if (!obj.rules || typeof obj.rules !== 'object') errors.push('missing rules');
  return errors;
}

function validateProduct(obj: any) {
  const errors: string[] = [];
  if (!obj || typeof obj !== 'object') return ['not an object'];
  if (!obj.productName) errors.push('missing productName');
  if (!obj.specs || typeof obj.specs !== 'object') errors.push('missing specs');
  return errors;
}

async function findFiles(dir: string, ext: RegExp) {
  const results: string[] = [];
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) results.push(...await findFiles(full, ext));
      else if (ext.test(e.name)) results.push(full);
    }
  } catch {
    // ignore
  }
  return results;
}

async function main() {
  let ok = true;

  // Styles
  const styleFiles = await findFiles(path.resolve('styles'), /\.json$/i);
  console.log(`Checking ${styleFiles.length} style files...`);
  for (const f of styleFiles) {
    try {
      const obj = readJson(f);
      const errs = validateStyle(obj);
      if (errs.length) {
        ok = false;
        console.error('Style validation failed:', f);
        for (const e of errs) console.error('  -', e);
      }
    } catch (err) {
      ok = false;
      console.error('Error reading/parsing', f, err.message || err);
    }
  }

  // Products (YAML)
  const productFiles = await findFiles(path.resolve('brands'), /\.ya?ml$/i);
  console.log(`Checking ${productFiles.length} product YAML files...`);
  for (const f of productFiles) {
    try {
      const obj = readYaml(f);
      const errs = validateProduct(obj);
      if (errs.length) {
        ok = false;
        console.error('Product validation failed:', f);
        for (const e of errs) console.error('  -', e);
      }
    } catch (err) {
      ok = false;
      console.error('Error reading/parsing', f, err.message || err);
    }
  }

  if (!ok) {
    console.error('\nValidation failed.');
    process.exit(1);
  }
  console.log('All validations passed.');
}

main().catch(err => { console.error(err); process.exit(1); });
