import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const targets = ['output/infographic.png', 'output/render.html'];

function openPath(targetPath: string): void {
  if (!fs.existsSync(targetPath)) {
    console.log(`Skip: ${targetPath} (not found)`);
    return;
  }

  const absolutePath = path.resolve(targetPath);

  if (process.platform === 'darwin') {
    spawnSync('open', [absolutePath], { stdio: 'inherit' });
    return;
  }

  if (process.platform === 'win32') {
    spawnSync('cmd', ['/c', 'start', '', absolutePath], { stdio: 'inherit' });
    return;
  }

  spawnSync('xdg-open', [absolutePath], { stdio: 'inherit' });
}

for (const target of targets) {
  openPath(target);
}
