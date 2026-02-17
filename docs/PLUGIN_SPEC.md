# Plugin Specification

Plugins live in the `plugins/` folder and should export either:

- a named `register(handlebars)` function, or
- a default export that is a function receiving the `handlebars` instance.

Example plugin (register a helper):

```js
export function register(handlebars) {
  handlebars.registerHelper('uppercase', s => String(s||'').toUpperCase());
}
```

The `scripts/plugins.ts` loader will import all `.mjs` / `.js` files in `plugins/`.

Use cases for plugins:
- Handlebars helpers and filters
- Preprocessors that mutate the rendering context (use brand hooks for per-brand logic)
- Asset transformers
