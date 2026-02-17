export default async function(ctx) {
  // Example hook: ensure accent is slightly brighter for renders
  try {
    if (ctx.colors && ctx.colors.accent && ctx.colors.accent.startsWith('#')) {
      // noop: placeholder for real adjustments
      ctx.colors.accent = ctx.colors.accent;
    }
  } catch (err) {
    // ignore
  }
}
