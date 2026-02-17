import { readdir, readFile } from 'fs/promises';
import path from 'path';

const stylesDir = path.resolve(new URL('../styles', import.meta.url).pathname);

const files = await readdir(stylesDir);
const styleFiles = files.filter((f) => f.endsWith('.json'));

const styles: Array<{ name: string; file: string }> = [];
for (const file of styleFiles) {
  try {
    const content = await readFile(path.join(stylesDir, file), 'utf8');
    const obj = JSON.parse(content);
    styles.push({ name: obj.name ?? file.replace(/\.json$/, ''), file });
  } catch (err) {
    // skip invalid JSON
  }
}

if (styles.length === 0) {
  console.log('No styles found in styles/');
  process.exit(0);
}

console.log('Available styles:');
for (const s of styles) console.log('- %s (%s)', s.name, s.file);
