import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import Handlebars from 'handlebars';

export async function registerPlugins(handlebars: typeof Handlebars) {
  const dir = path.resolve('plugins');
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.mjs') || f.endsWith('.js'));
  for (const f of files) {
    try {
      const url = pathToFileURL(path.join(dir, f)).href;
      const mod = await import(url);
      if (typeof mod.register === 'function') {
        await mod.register(handlebars);
      }
      if (typeof mod.default === 'function') {
        // support default export as register
        await mod.default(handlebars);
      }
    } catch (err) {
      console.warn('Failed loading plugin', f, err?.message || err);
    }
  }
}

export default registerPlugins;
