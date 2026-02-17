import fetch from "node-fetch";
import * as cheerio from "cheerio";

function pickHexFromCssVars(vars: Record<string, string>) {
  const candidates = Object.entries(vars)
    .filter(([k, v]) => /color/i.test(k) && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim()))
    .map(([k, v]) => ({ k, v: v.trim() }));

  const byPriority = (needle: RegExp) => candidates.find(c => needle.test(c.k))?.v;

  return {
    bg: byPriority(/background|bg/i),
    text: byPriority(/text|foreground|fg/i),
    accent: byPriority(/accent|primary|brand/i)
  };
}

function extractCssVars(cssText: string) {
  const vars: Record<string, string> = {};
  const rootBlocks = cssText.match(/:root\s*{[^}]*}/g) || [];
  for (const block of rootBlocks) {
    const matches = block.match(/--[a-zA-Z0-9-_]+\s*:\s*[^;]+;/g) || [];
    for (const m of matches) {
      const [rawKey, rawVal] = m.split(":");
      const key = rawKey.trim().replace(";", "");
      const val = rawVal.replace(";", "").trim();
      vars[key] = val;
    }
  }
  return vars;
}

function extractFonts(cssText: string) {
  const fontMatches = cssText.match(/font-family\s*:\s*[^;]+;/g) || [];
  const cleaned = fontMatches
    .map(m => m.split(":")[1].replace(";", "").trim())
    .map(s => s.split(",")[0].replace(/["']/g, "").trim())
    .filter(Boolean);

  const unique = [...new Set(cleaned)];
  return {
    heading: unique[0] || "Inter",
    body: unique[1] || unique[0] || "Inter"
  };
}

export async function extractBrandFromUrl(url: string) {
  if (!url) {
    return {
      brandName: "Unknown",
      colors: { bg: "#0B0B0B", text: "#F4F4F3", accent: "#FFC700" },
      fonts: { heading: "Inter", body: "Inter" }
    };
  }

  const res = await fetch(url);
  const html = await res.text();
  const $ = cheerio.load(html);

  const title = $("title").text().trim() || "Unknown";
  const inlineCss = $("style").map((_, el) => $(el).text()).get().join("\n\n");

  const vars = extractCssVars(inlineCss);
  const picked = pickHexFromCssVars(vars);
  const fonts = extractFonts(inlineCss);

  return {
    brandName: title,
    colors: {
      bg: picked.bg || "#0B0B0B",
      text: picked.text || "#F4F4F3",
      accent: picked.accent || "#FFC700"
    },
    fonts
  };
}
