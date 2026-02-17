import fs from 'fs';
import path from 'path';

describe('style packs', () => {
  it('each style JSON has required tokens and rules', () => {
    const dir = path.resolve('styles');
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const obj = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      expect(typeof obj.name).toBe('string');
      expect(obj.tokens).toBeTruthy();
      expect(typeof obj.rules).toBe('object');
      const req = ['radius','padding','gap','h1Size','h2Size','bodySize','labelSize','borderWidth'];
      for (const k of req) expect(typeof obj.tokens[k]).toBe('number');
    }
  });
});
