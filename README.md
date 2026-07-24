# Infographic Factory — Beginner Operating Guide

This project turns JSON input into an infographic image.

If you’re new to VS Code and coding workflows, use this file as your step-by-step playbook each time you return.

## What this repo is (right now)

- It is a **functional rendering tool**.
- You provide content + style inputs.
- It generates:
  - `output/render.html`
  - `output/infographic.png`

Later, this can be wrapped in an app UI. For now, this is the engine.

## Canonical Source Note

This folder is the canonical Infographic Factory source after the 2026-05-09 Developer cleanup.

The older Digital Products Lab copy was archived to:

```text
Archive/2026-05-09_developer_cleanup/duplicate-candidates/Apps--Digital-Products-Lab/
```

Useful legacy SOPs, styles, brand config, and templates were preserved for review at:

```text
legacy-review/digital-products-lab/
```

## One-time setup

From the project root:

```bash
npm install
```

## New client intake (fast)

When a new client comes in, run:

```bash
npm run new-client -- "Client Name"
```

Example:

```bash
npm run new-client -- "Acme Medical"
```

This auto-creates a full client folder in `references/` with your standard structure and starter files.

## New campaign inspiration folder (fast)

When you want another campaign inspiration bucket for an existing client:

```bash
npm run new-campaign -- "Client Name"
```

This auto-creates the next folder like `campaign-inspiration-2`, `-3`, etc.

Optional: choose the number explicitly:

```bash
npm run new-campaign -- "Client Name" 4
```

## Switch active client (fast)

When you want to work on a different client, run:

```bash
npm run switch-client -- "Client Name"
```

This updates:

- `run/intake.json` with a clean campaign starter payload
- `run/active-client.json` with the current active client

It also auto-detects first available assets from that client:

- `logos/*` → `logoUrl`
- `product-photos/*` → `heroImageUrl`

## One-command client preview (recommended)

Run this when you want: switch client + apply style + render + preview:

```bash
npm run client-preview -- "Client Name" [stylePreset]
```

Examples:

```bash
npm run client-preview -- "Richard Harvey Watch Co" bold-tech
npm run client-preview -- "Bronze Doctor Mobile Spray Tanning" punchy-social
```

Available style presets:

- `bold-tech` (default)
- `clean-minimal`
- `punchy-social`

This command updates:

- `run/intake.json`
- `run/active-client.json`
- `run/active-profile.json`
- `run/active-style.json`

## Export layered editable template (Canva/Illustrator)

Create a layered SVG template (editable pieces, not flat image):

```bash
npm run export-template
```

Output files:

- `output/templates/editable-template.svg`
- `output/templates/editable-template.txt`

You can import the SVG into Canva or Illustrator and edit text/blocks directly.

## Export Canva component kit (modular pieces)

Generate a Canva-ready block library (header, hero frame, headline, specs, offer, CTA) plus a visual board:

```bash
npm run export-canva-kit
```

Editorial preset (beige/black style):

```bash
npm run export-canva-kit -- --style fashion-editorial
```

Outputs:

- `output/canva-kit/blocks/*.svg`
- `output/canva-kit/board.svg`
- `output/canva-kit/preview.html`
- `output/canva-kit/brand-kit.json`

How to use in Canva:

1. Open Canva and create a design (recommended: 1080x1350).
2. Upload SVG files from `output/canva-kit/blocks/` (or `output/canva-kit-fashion-editorial/blocks/`).
3. Drag blocks onto the canvas and rearrange.
4. Click text to edit copy, and replace image placeholders with your photos.

## Creative Lab (off-script concept generation)

Generate multiple creative directions from one brief (not a single literal output):

```bash
npm run creative-lab -- --guidance "high-end fashion, dramatic but clean, conversion-focused" --vibe "editorial commerce" --count 4
```

Output:

- `output/creative-lab/<run>/concept-*/infographic.png`
- `output/creative-lab/<run>/index.html` (contact sheet)

Use this when you want me to explore multiple strong directions before refinement.

## Zip tools for client assets

Create an archive from a client folder (or subfolder):

```bash
npm run zip-client -- create "Client Name" [sourceSubfolder] [archiveName]
```

Examples:

```bash
npm run zip-client -- create "Richard Harvey Watch Co" product-photos photos-backup.zip
npm run zip-client -- create "Richard Harvey Watch Co"
```

Extract an archive into a client folder:

```bash
npm run zip-client -- extract "Client Name" <archivePathOrName> [targetSubfolder]
```

Example:

```bash
npm run zip-client -- extract "Richard Harvey Watch Co" photos-backup.zip imports
```

## Optimize client photos (recommended)

Create smaller working images (keep originals untouched):

```bash
npm run optimize-images -- "Client Name"
```

Defaults:

- Source folder: `product-photos`
- Target folder: `product-photos-optimized`
- Max width: `1600`
- JPEG quality: `78`

Custom example:

```bash
npm run optimize-images -- "Richard Harvey Watch Co" 1600 78 product-photos product-photos-optimized
```

## Daily workflow (safe path)

### 1) Validate code compiles

```bash
npm run build
```

### 2) Render an infographic

```bash
npm run render
```

This uses defaults:
- Template: `templates/specs.hbs`
- Profile: `profiles/default.json`
- Data: `run/intake.json`

### 3) Open output

- Auto-open both files:

```bash
npm run preview
```

- Or open manually:
  - Preview HTML: `output/render.html`
  - Final image: `output/infographic.png`

## Edit points (what to change)

- **Content/data**: `run/intake.json`
- **Style defaults**: `profiles/default.json`
- **Layout/HTML template**: `templates/specs.hbs`

## Custom render command (when needed)

```bash
npx tsx scripts/render.ts \
  --template templates/specs.hbs \
  --profile profiles/default.json \
  --data run/intake.json \
  --html output/render.html \
  --png output/infographic.png
```

Optional:
- Add `--pdf output/infographic.pdf`
- Add `--width 1080 --height 1350`

## Important current gotcha

`npm run test` currently fails because no Vitest test files exist yet (`*.test.ts` / `*.spec.ts`).

So for now, your reliable loop is:
1. `npm run build`
2. `npm run render`
3. `npm run preview`

## How to ask for design edits (yes, absolutely)

Yes — you can tell me exactly how you want the design changed, and I can edit the template/profile/data for you.

Use this format when prompting me:

```text
Goal: [what should look different]
Change type: [layout | colors | typography | spacing | content]
Current issue: [what feels wrong now]
Exact change: [specific instruction]
Constraints: [must keep brand colors, size 1080x1350, etc.]
```

Example:

```text
Goal: Make it feel more premium and less crowded
Change type: spacing + typography
Current issue: Headline feels too close to the specs block
Exact change: Increase top-level section spacing by ~24px, reduce body text size slightly, keep headline strong
Constraints: Keep output at 1080x1350 and preserve existing color palette
```

If you give me references like “more like Apple keynote style” or “more like a magazine cover,” I can translate that into concrete template/profile changes.

## VS Code survival tips (minimal)

- Open integrated terminal: **Terminal → New Terminal**
- Run commands from project root (`infographic-factory`)
- If a command fails, copy the exact error and ask Copilot to fix it
- Use source control panel to see changed files before committing

## “I’m back after a break” restart checklist

1. `npm install` (if dependencies changed)
2. `npm run build`
3. Open `run/intake.json` and update content
4. `npm run render`
5. Open `output/infographic.png`

---

If you want, the next upgrade is a tiny `npm run preview` command that opens the output automatically after each render.
