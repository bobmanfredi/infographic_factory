# Infographic Factory - Standard Operating Procedure

## Overview
Infographic Factory is a minimal bootstrap tool for generating infographics using Puppeteer (browser automation), Handlebars (templating), and custom style packs. It enables batch rendering of branded infographics with different style options.

**Key Capabilities:**
- Generate high-quality infographics programmatically
- Support multiple brands with custom configurations
- Apply different visual styles to the same content
- Batch render multiple infographics
- Live preview server for development
- Plugin system for custom Handlebars helpers

**Primary Users**: Developers creating dynamic infographic systems, design tool integrations

---

## Prerequisites

### System Requirements
- Node.js (v18+)
- npm or yarn
- Supported OS: macOS, Linux, Windows (with WSL recommended)

### Dependencies
All handled by npm, but key ones:
- **Puppeteer** - Browser automation for rendering
- **Handlebars** - Template engine
- **inquirer** - Interactive CLI prompts
- **js-yaml** - YAML parsing for brand configs

### Knowledge Prerequisites
- Basic TypeScript/JavaScript
- Familiarity with Handlebars template syntax
- Understanding of HTML/CSS for styling
- YAML configuration format (for brand configs)

---

## Installation & Setup

### Local Development Setup

1. **Clone/Navigate to the project**
   ```bash
   cd /Users/bobbymanfredi/Developer/Apps/Digital\ Products\ Lab/infographic-factory
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Verify installation**
   ```bash
   npx tsx scripts/list-styles.ts
   ```
   Should display available style packs

4. **Type-check the project**
   ```bash
   npx tsc --noEmit
   ```

### Project Structure
```
infographic-factory/
├── scripts/           # CLI and generation scripts
├── templates/         # Handlebars templates (.hbs)
├── styles/            # CSS and style assets (.json)
├── brands/            # Brand configs, hooks, and products
├── plugins/           # Custom Handlebars helpers
├── output/            # Generated infographics (output location)
├── run/               # Runtime files (style_profile.json)
├── docs/              # Documentation
├── tests/             # Test files
└── schemas/           # JSON schemas for validation
```

---

## Basic Usage

### Quick Start - Interactive Workflow

The fastest way to create an infographic:

```bash
npm run start
```

Or run steps individually:
```bash
# Step 1: Interactive style selection
npm run intake

# Step 2: Render with selected style
npm run render
```

This will:
1. Guide you through selecting a brand, product, and style
2. Create/update `run/style_profile.json`
3. Generate infographic in `output/` folder

---

## Core Features

### 1. Style Selection & Management

**List all available styles:**
```bash
npm run list-styles
```

Output shows style names available for rendering:
```
Available styles:
- professional
- modern
- retro
- minimalist
- tech
- beautiful
- brand-match
```

**Style files location**: `styles/` directory (JSON format)

**Style specification**: Each style defines visual properties that Handlebars applies during rendering

### 2. Template Management

**List all available templates:**
```bash
npm run list-templates
```

Shows available Handlebars templates in `templates/` directory

**Template format**: `.hbs` (Handlebars)

**Location**: `templates/registry.json` - Controls which templates are available

### 3. Interactive Style Intake

**Create a custom style profile:**
```bash
npm run intake
```

This interactive CLI:
1. Prompts for brand selection
2. Prompts for product selection
3. Prompts for style selection
4. Saves to `run/style_profile.json`

The profile file drives the rendering process.

### 4. Rendering

**Render using current profile:**
```bash
npm run render
```

Generates infographic based on `run/style_profile.json` and saves to `output/`

**Render with specific brand/product/style:**
```bash
npx tsx scripts/render.ts --brand rhwc --product lark --style professional
```

### 5. Development Server

**Start live preview with watch:**
```bash
npm run dev-server
```

Features:
- Live reload on file changes
- Preview server for testing
- Great for iterating on templates and styles

### 6. Batch Rendering

**Render all brands/products:**
```bash
npm run batch
```

**Control concurrency:**
```bash
CONCURRENCY=2 npm run batch
```

Renders all brand/product combinations in parallel (adjust `CONCURRENCY` for performance)

### 7. Validation

**Validate configuration and schemas:**
```bash
npm run validate
```

Checks:
- Product schema compliance
- Style schema compliance
- Configuration validity

---

## Usage Examples

### Example 1: Generate a Single Infographic

```bash
# Start the interactive process
npm run start

# When prompted:
# 1. Select brand: "rhwc" (Real Housewives Corporate)
# 2. Select product: "lark"
# 3. Select style: "professional"

# Result: Generated infographic in output/
```

### Example 2: Render Multiple Styles for Same Brand/Product

```bash
# Create profile for first style
npm run intake
# Choose: rhwc > lark > professional
npm run render

# Create profile for second style
npm run intake
# Choose: rhwc > lark > modern
npm run render

# Output folder now has both variations
```

### Example 3: Batch Render Everything

```bash
# Render all brands/products with all available styles
CONCURRENCY=4 npm run batch

# Check output/
ls -la output/
```

### Example 4: Development Workflow

```bash
# Terminal 1: Start dev server with live reload
npm run dev-server

# Terminal 2: Edit templates or styles
# Dev server automatically refreshes on save
# Preview at http://localhost:3000
```

---

## Advanced Features

### Custom Plugins

**Create a custom Handlebars helper:**

1. Create file: `plugins/my-helper.mjs`
   ```javascript
   export function register(handlebars) {
     handlebars.registerHelper('uppercase', s => String(s||'').toUpperCase());
   }
   ```

2. Run render - plugin automatically loaded:
   ```bash
   npm run render
   ```

3. Use in templates:
   ```handlebars
   <h1>{{uppercase title}}</h1>
   ```

**Location**: `plugins/` folder

**Format**: `.mjs` or `.js` files that export `register(handlebars)` or default function

**See**: `docs/PLUGIN_SPEC.md` for full specification

### Brand Hooks

Create brand-specific logic in `brands/[brand-name]/hooks.mjs`

Allows per-brand customization of rendering context

### Custom Styles

1. Create style file: `styles/my-custom-style.json`
2. Define visual properties
3. Reference in render: `--style my-custom-style`

### Brand Configuration

**Brand structure:**
```
brands/
└── rhwc/
    ├── brand.json       # Brand metadata
    ├── hooks.mjs        # Custom hooks
    ├── lark.yml         # Product definition
    └── products/
        └── lark/
            └── product.yml
```

---

## Configuration Options

### Style Profile (run/style_profile.json)
```json
{
  "brand": "rhwc",
  "product": "lark",
  "style": "professional"
}
```

### Environment Variables
| Variable | Purpose | Default | Example |
|----------|---------|---------|---------|
| `CONCURRENCY` | Number of parallel renders | 1 | `CONCURRENCY=4` |

### Schema Files
- `schemas/product.schema.json` - Product validation
- `schemas/style.schema.json` - Style validation

---

## npm Scripts Reference

| Script | Purpose |
|--------|---------|
| `npm run start` | Run full intake → render workflow |
| `npm run intake` | Interactive style profile creation |
| `npm run render` | Render using current profile |
| `npm run list-styles` | Show available styles |
| `npm run list-templates` | Show available templates |
| `npm run dev-server` | Start dev server with live reload |
| `npm run batch` | Batch render all brands/products |
| `npm run validate` | Validate configurations |
| `npm run dev` | Watch mode for render script |
| `npm run test:unit` | Run unit tests (vitest) |
| `npm test` | Run all tests (unit + smoke) |
| `npm run build` | TypeScript compilation |

---

## Troubleshooting

### Issue: "Module not found" error
**Symptoms**: Error when running tsx scripts
**Solution**: 
```bash
npm install
npm run build
```

### Issue: Puppeteer fails to launch browser
**Symptoms**: "Failed to launch browser" or "ENOENT" errors
**Solution**: 
```bash
# Reinstall Puppeteer (downloads Chromium)
npm install --no-save puppeteer
```

### Issue: Template not rendering correctly
**Symptoms**: Output shows `{{variable}}` instead of rendered value
**Solution**:
1. Check `run/style_profile.json` has correct data
2. Verify template file exists: `templates/`
3. Check plugin registration: `plugins/`
4. Run validation: `npm run validate`

### Issue: Batch render is slow
**Symptoms**: Batch render takes very long
**Solution**: Increase concurrency
```bash
CONCURRENCY=8 npm run batch
```

### Issue: TypeScript errors
**Symptoms**: `npm run build` fails
**Solution**:
```bash
npm install --save-dev typescript @types/node
npx tsc --noEmit  # Check errors
```

---

## Best Practices

1. **Always validate before batch rendering**
   ```bash
   npm run validate && npm run batch
   ```

2. **Use dev-server for template development**
   - Live reload saves iteration time
   - Preview changes instantly

3. **Test single render before batch**
   ```bash
   npm run intake   # Choose one style
   npm run render   # Test it
   npm run batch    # Then batch all
   ```

4. **Version control your profiles**
   - Save different `run/style_profile.json` configs
   - Useful for A/B testing styles

5. **Keep brands organized**
   - One folder per brand: `brands/[brand-name]/`
   - Clear naming conventions for products

6. **Document custom plugins**
   - Add comments in `plugins/` files
   - Follow register() pattern

---

## Performance Tips

1. **Batch rendering optimization**
   - Start with `CONCURRENCY=2`, increase gradually
   - Watch system resources (CPU, memory)
   - Recommended max: number of CPU cores

2. **Development workflow**
   - Use `dev-server` instead of repeated `render` calls
   - Saves time on template debugging

3. **Large batch renders**
   - Run during off-peak hours
   - Monitor output/ folder size
   - Cleanup old outputs before new batch

---

## Integration Points

### Upstream Dependencies
- **Puppeteer** - Provides browser automation
- **Handlebars** - Template rendering engine
- Handlebars helpers (plugins)

### Downstream Consumers
- Design systems that need dynamic infographics
- Marketing automation tools
- Content management systems

### Related Tools
- Could integrate with n8n for workflow automation
- Pairs with design tools for brand asset management

---

## Common Patterns

### Pattern 1: Generate and Archive
```bash
# Render with timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
npm run batch
mv output/ "archive/batch_$TIMESTAMP/"
```

### Pattern 2: Multi-Style Comparison
```bash
# Generate same product in all styles
npm run intake  # Choose brand/product/style1
npm run render
npm run intake  # Same brand/product/style2
npm run render
# Compare in output/
```

### Pattern 3: CI/CD Integration
```bash
#!/bin/bash
npm install
npm run validate
npm run build
npm run batch
```

---

## Maintenance

### Regular Tasks
- Review output/ folder monthly - archive old renders
- Update dependencies: `npm update`
- Check TypeScript: `npm run build`

### Updates & Upgrades
```bash
# Check for updates
npm outdated

# Update minor versions
npm update

# Update major versions (be careful)
npm install puppeteer@latest
```

---

## Support & Resources

- **PLUGIN_SPEC.md** - Plugin development guide
- **PACKAGING.md** - Docker and npm publishing
- **schemas/** - JSON schema definitions for validation
- **tests/** - Example test patterns

---

## Changelog

- **v1.0.0** - Initial release (2024)
  - Basic render pipeline
  - Style system
  - Brand configuration
  - Plugin system
  - Dev server with live reload
  - Batch rendering

---

**Last Updated**: February 16, 2026  
**Created By**: Setup Process  
**Status**: Active and Maintained
