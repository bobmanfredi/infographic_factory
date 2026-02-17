import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";
import Handlebars from "handlebars";
import yaml from "js-yaml";

type StyleProfile = any;

function readJson(p: string) {
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}
function readYaml(p: string) {
  return yaml.load(fs.readFileSync(p, "utf-8")) as any;
}

function ensureDir(p: string) {
  fs.mkdirSync(p, { recursive: true });
}

function compileTemplate(templatePath: string) {
  const raw = fs.readFileSync(templatePath, "utf-8");
  return Handlebars.compile(raw);
}

async function renderOne(page: any, html: string, outPath: string, width: number, height: number) {
  await page.setViewport({ width, height, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: "networkidle0" });
  await page.screenshot({ path: outPath });
}

async function main() {
  const styleProfilePath = "run/style_profile.json";
  if (!fs.existsSync(styleProfilePath)) {
    console.error("Missing run/style_profile.json. Run: npm run intake");
    process.exit(1);
  }

  const style: StyleProfile = readJson(styleProfilePath);

  // Determine brand/product from environment variables (for batching) or fall back to defaults
  const BRAND = process.env.BRAND || 'rhwc';
  const PRODUCT = process.env.PRODUCT || 'lark';

  const brandPath = `brands/${BRAND}/brand.json`;
  const productPath = `brands/${BRAND}/products/${PRODUCT}/product.yml`;
  const brand = readJson(brandPath);
  const product = readYaml(productPath);

  const ctxBase = {
    brandName: brand.brandName,
    colors: {
      bg: style.brandTokens?.colors?.bg || brand.colors.bg,
      text: style.brandTokens?.colors?.text || brand.colors.text,
      accent: style.brandTokens?.colors?.accent || brand.colors.accent,
      muted: brand.colors.muted || "#B8B8B8",
      stroke: brand.colors.stroke || "#242424"
    },
    fonts: {
      heading: style.brandTokens?.fonts?.heading || brand.fonts.heading || "Inter",
      body: style.brandTokens?.fonts?.body || brand.fonts.body || "Inter"
    },
    tokens: style.tokens,
    ...product
  };

  // Plugin / hook: load optional hooks from brand to allow context mutation
  try {
    const hookJs = path.join('brands', BRAND, 'hooks.mjs');
    if (fs.existsSync(hookJs)) {
      const hookUrl = new URL(path.resolve(hookJs), import.meta.url).href;
      const mod = await import(hookUrl);
      if (typeof mod.default === 'function') {
        await mod.default(ctxBase);
      }
    }
  } catch (err) {
    // ignore hook errors
  }

  const selectedTemplate = style.template || 'specs';
  const templateFile = style.templateFile || `${selectedTemplate}.hbs`;
  const tplPath = path.join('templates', templateFile);
  // register global plugins (helpers, filters)
  try {
    const { registerPlugins } = await import('./scripts/plugins.ts');
    await registerPlugins(Handlebars);
  } catch (err) {
    // ignore
  }

  const template = compileTemplate(tplPath);

  // Asset/font loader: look for local fonts under brands/<id>/assets/fonts
  const brandDir = path.join('brands', 'rhwc');
  let extraStyles = '';
  try {
    const fontsDir = path.join(brandDir, 'assets', 'fonts');
    if (fs.existsSync(fontsDir)) {
      const fontFiles = fs.readdirSync(fontsDir).filter(f => /\.(woff2|woff|ttf|otf)$/i.test(f));
      for (const f of fontFiles) {
        const name = path.parse(f).name.replace(/[-_]/g, ' ');
        const filePath = path.resolve(path.join(fontsDir, f));
        const url = `file://${filePath}`;
        extraStyles += `@font-face { font-family: '${name}'; src: url('${url}') format('woff2'); font-weight: normal; font-style: normal; }
`;
      }
    }
  } catch (err) {
    // ignore
  }

  // provide extraStyles into template context

  const sets = [
    { name: "ks", frame: { width: 1600, height: 1000 } },
    { name: "social-45", frame: { width: 1080, height: 1350 } },
    { name: "social-story", frame: { width: 1080, height: 1920 } }
  ];

  // Allow using a locally-installed Chrome/Chromium by setting PUPPETEER_EXECUTABLE_PATH
  const launchOptions: any = { args: ['--no-sandbox', '--disable-setuid-sandbox'] };
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    // prefer headless mode for CI/docker
    launchOptions.headless = 'new';
  }
  const browser = await puppeteer.launch(launchOptions);
  const page = await browser.newPage();

  for (const s of sets) {
    const outDir = path.join("output", "rhwc", "lark", s.name);
    ensureDir(outDir);

    const html = template({ ...ctxBase, frame: s.frame, extraStyles });
    const outPath = path.join(outDir, "specs.png");
    await renderOne(page, html, outPath, s.frame.width, s.frame.height);
    console.log("✅ Wrote", outPath);
  }

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
