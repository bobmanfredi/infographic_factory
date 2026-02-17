import { readdir } from 'fs/promises';
import path from 'path';
import { spawn } from 'child_process';

const CONCURRENCY = Number(process.env.CONCURRENCY) || 3;

async function listBrands() {
  const entries = await readdir('brands', { withFileTypes: true });
  return entries.filter(e => e.isDirectory()).map(d => d.name);
}

async function listProducts(brand: string) {
  const dir = path.join('brands', brand, 'products');
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries.filter(e => e.isDirectory()).map(d => d.name);
  } catch {
    return [];
  }
}

function runRenderFor(brand: string, product: string) {
  return new Promise<void>((resolve, reject) => {
    const env = { ...process.env, BRAND: brand, PRODUCT: product };
    console.log('[batch] starting render', brand, product);
    const p = spawn('npx', ['tsx', 'scripts/render.ts'], { env, stdio: 'inherit', shell: true });
    p.on('exit', code => code === 0 ? resolve() : reject(new Error('render failed: ' + code)));
  });
}

async function main() {
  const brands = await listBrands();
  const tasks: Array<() => Promise<void>> = [];
  for (const b of brands) {
    const products = await listProducts(b);
    for (const p of products) {
      tasks.push(() => runRenderFor(b, p));
    }
  }

  console.log(`[batch] queued ${tasks.length} renders`);

  // simple concurrency pool
  const pool: Promise<void>[] = [];
  while (tasks.length) {
    while (pool.length < CONCURRENCY && tasks.length) {
      const task = tasks.shift()!;
      const p = task().catch(err => { console.error(err); });
      pool.push(p);
    }
    await Promise.race(pool);
    // remove resolved
    for (let i = pool.length - 1; i >= 0; i--) {
      if ((pool[i] as any).resolved) pool.splice(i, 1);
    }
    // cleanup by filtering finished promises
    for (let i = pool.length - 1; i >= 0; i--) if ((pool[i] as any).isFulfilled) pool.splice(i,1);
    // naive: wait small delay to allow promises to settle
    await new Promise(r => setTimeout(r, 200));
  }

  // wait for remaining
  await Promise.all(pool);
  console.log('[batch] done');
}

main().catch(err => { console.error(err); process.exit(1); });
