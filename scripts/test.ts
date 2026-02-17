import { spawnSync } from 'child_process';
import fs from 'fs';
import Handlebars from 'handlebars';

console.log('Running basic smoke tests...');

// 1) validation
console.log(' - validating styles/products');
let r = spawnSync('npx', ['tsx', 'scripts/validate.ts'], { stdio: 'inherit', shell: true });
if (r.status !== 0) process.exit(r.status || 1);

// 2) list templates/styles
console.log(' - listing templates and styles');
spawnSync('npx', ['tsx', 'scripts/list-templates.ts'], { stdio: 'inherit', shell: true });
spawnSync('npx', ['tsx', 'scripts/list-styles.ts'], { stdio: 'inherit', shell: true });

// 3) compile a template with a sample context
console.log(' - compiling template');
const tpl = fs.readFileSync('templates/specs.hbs', 'utf8');
const template = Handlebars.compile(tpl);
const sample = {
  productName: 'Test',
  tagline: 'Tag',
  specs: { caseSize: 'TBD', thickness: 'TBD', movement: 'TBD', waterResistance: 'TBD', crystal: 'TBD', materials: 'TBD' },
  brandName: 'Brand',
  colors: { bg: '#000', text: '#fff', accent: '#f00', muted: '#888', stroke: '#222' },
  fonts: { heading: 'Inter', body: 'Inter' },
  tokens: { radius: 10, padding: 40, gap: 16, h1Size: 64, h2Size: 36, bodySize: 24, labelSize: 14, borderWidth: 2 },
  frame: { width: 800, height: 600 }
};
const html = template(sample);
if (!html || typeof html !== 'string' || !html.includes(sample.productName)) {
  console.error('Template compilation failed');
  process.exit(1);
}

console.log('All smoke tests passed.');
