import fs from "node:fs";
import path from "node:path";
import inquirer from "inquirer";
import { extractBrandFromUrl } from "./extract-brand.ts";

type StylePack = { name: string; tokens: any; rules: any };

function readJson(p: string) {
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

function listStylePacks(): StylePack[] {
  const files = fs.readdirSync("styles").filter(f => f.endsWith(".json"));
  return files.map(f => readJson(path.join("styles", f)));
}

function ensureRunDir() {
  if (!fs.existsSync("run")) fs.mkdirSync("run");
}

async function main() {
  ensureRunDir();
  const styles = listStylePacks();

  const { styleName } = await inquirer.prompt([
    {
      type: "list",
      name: "styleName",
      message: "Choose a base style:",
      choices: styles.map(s => s.name)
    }
  ]);

  const { modifiers } = await inquirer.prompt([
    {
      type: "input",
      name: "modifiers",
      message: "Style modifiers (comma separated). Example: professional, minimalist, high-contrast",
      default: styleName === "brand-match" ? "brand-match, professional" : "professional"
    }
  ]);

  const { referencePaths } = await inquirer.prompt([
    {
      type: "input",
      name: "referencePaths",
      message: "Reference screenshot paths (optional, comma separated). Example: references/rhwc/godly1.png",
      default: ""
    }
  ]);

  // Template selection
  const templates = fs.readdirSync('templates').filter(f => f.endsWith('.hbs'));
  const templateChoices = templates.map(t => t.replace(/\.hbs$/, ''));
  const { templateName } = await inquirer.prompt([
    {
      type: 'list', name: 'templateName', message: 'Choose a template:', choices: templateChoices
    }
  ]);

  const { brandMode } = await inquirer.prompt([
    {
      type: "list",
      name: "brandMode",
      message: "Branding source:",
      choices: [
        { name: "Auto-extract from a website URL", value: "auto" },
        { name: "Manual paste (colors/fonts/logo)", value: "manual" }
      ]
    }
  ]);

  let brandTokens: any = null;

  if (brandMode === "auto") {
    const { brandUrl } = await inquirer.prompt([
      { type: "input", name: "brandUrl", message: "Brand URL to extract from:", default: "" }
    ]);
    brandTokens = await extractBrandFromUrl(brandUrl);
  } else {
    const manual = await inquirer.prompt([
      { type: "input", name: "brandName", message: "Brand name:", default: "" },
      { type: "input", name: "logoPath", message: "Logo path (optional):", default: "" },
      { type: "input", name: "bg", message: "BG color (hex):", default: "#0B0B0B" },
      { type: "input", name: "text", message: "Text color (hex):", default: "#F4F4F3" },
      { type: "input", name: "accent", message: "Accent color (hex):", default: "#FFC700" },
      { type: "input", name: "headingFont", message: "Heading font name:", default: "Inter" },
      { type: "input", name: "bodyFont", message: "Body font name:", default: "Inter" }
    ]);
    brandTokens = {
      brandName: manual.brandName || "Unknown",
      logoPath: manual.logoPath || null,
      colors: { bg: manual.bg, text: manual.text, accent: manual.accent },
      fonts: { heading: manual.headingFont, body: manual.bodyFont }
    };
  }

  const stylePack = styles.find(s => s.name === styleName) || styles[0];

  const profile = {
    created_at: new Date().toISOString(),
    style: stylePack.name,
    template: templateName,
    modifiers: modifiers.split(",").map(s => s.trim()).filter(Boolean),
    references: referencePaths
      ? referencePaths.split(",").map((s: string) => s.trim()).filter(Boolean)
      : [],
    brandMode,
    brandTokens,
    tokens: stylePack.tokens,
    rules: stylePack.rules
  };

  fs.writeFileSync("run/style_profile.json", JSON.stringify(profile, null, 2), "utf-8");
  console.log("✅ Wrote run/style_profile.json");
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
