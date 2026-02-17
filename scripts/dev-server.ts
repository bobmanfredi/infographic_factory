import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const WATCH_DIRS = ['templates', 'styles', 'run', 'brands'];

let clients: http.ServerResponse[] = [];

function sendEvent(data: string) {
  for (const res of clients) {
    res.write(`data: ${data}\n\n`);
  }
}

function debounce(fn: () => void, delay = 300) {
  let t: NodeJS.Timeout | null = null;
  return () => {
    if (t) clearTimeout(t);
    t = setTimeout(() => { t = null; fn(); }, delay);
  };
}

function runRender() {
  console.log('[dev] running renderer...');
  const p = spawn('npx', ['tsx', 'scripts/render.ts'], { stdio: 'inherit', shell: true });
  p.on('exit', (code) => {
    console.log('[dev] renderer exited', code);
    sendEvent('reload');
  });
}

const debouncedRender = debounce(runRender, 500);

for (const d of WATCH_DIRS) {
  try {
    if (fs.existsSync(d)) {
      fs.watch(d, { recursive: true }, (ev, fname) => {
        console.log('[dev] change detected', d, ev, fname);
        debouncedRender();
      });
    }
  } catch (err) {
    // ignore
  }
}

const server = http.createServer((req, res) => {
  const url = req.url || '/';
  if (url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><html><head><meta charset="utf-8"><title>Infographic Factory — Preview</title></head><body>
      <h3>Infographic Factory — Live Preview</h3>
      <p>Preview (auto-reloads):</p>
      <iframe id="preview" src="/run/preview.html" style="width:100%;height:80vh;border:1px solid #ccc"></iframe>
      <script>
        const evt = new EventSource('/events');
        evt.onmessage = e => { if (e.data === 'reload') { document.getElementById('preview').src = '/run/preview.html?ts=' + Date.now(); } };
      </script>
    </body></html>`);
    return;
  }

  if (url === '/events') {
    // SSE endpoint
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });
    res.write('\n');
    clients.push(res);
    req.on('close', () => { clients = clients.filter(r => r !== res); });
    return;
  }

  // Serve run and output files
  if (url.startsWith('/run/') || url.startsWith('/output/') || url.startsWith('/brands/') || url.startsWith('/styles/')) {
    const filePath = path.join('.', decodeURIComponent(url));
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      const ext = path.extname(filePath).toLowerCase();
      const map: Record<string,string> = { '.html':'text/html', '.css':'text/css', '.js':'application/javascript', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml' };
      res.writeHead(200, { 'Content-Type': map[ext] || 'application/octet-stream' });
      res.end(data);
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`[dev] Server listening at http://localhost:${PORT}`);
  // initial run
  runRender();
});
