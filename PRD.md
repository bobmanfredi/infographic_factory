# Infographic Factory — Full PRD

## 1. Executive Summary

A local, code-based infographic/carousel renderer (JSON + style profile → Handlebars template → Puppeteer-rendered PNG) that already exists and already works, but has never been evaluated against the manual Canva carousel pipeline it structurally competes with. This PRD exists to formalize what it is, confirm what it can currently do, and set the evaluation bar before any production adoption decision — not to greenlight a switch. Built now because tonight's Canva debugging session (see `SOPs/ledgers/2026-07-12__content-distribution-execution__ledger.md`) surfaced that the manual template-editing pain (2-3 hours/topic/week) is a structural property of hand-editing a design canvas, and this tool sidesteps that entirely by generating layout from data.

## 2. Source Context And Evidence

| Source | Why it matters | Currentness |
|---|---|---|
| `Apps/infographic-factory/README.md` | Full operating instructions, capability list | Current as of last commit |
| `Apps/infographic-factory/package.json` | Confirms actual dependency stack (Puppeteer, Handlebars, cheerio, inquirer) and available scripts | Verified 2026-07-12 |
| `git log` on the app folder | Last real commit 2026-06-01 — dormant ~6 weeks, not abandoned-old | Verified 2026-07-12 |
| `SOPs/2026-07-12__content-distribution-execution__sop.md`, Section 2a | The content-model rule this tool needs to satisfy to be adoption-viable | Current |

## 3. Audience, Buyer, And Operator

- **Primary user:** Bob and/or Codex, running commands from the project root — not currently client-facing.
- **Buyer/stakeholder:** internal only; no client pays for this directly, it's a production-efficiency tool.
- **Internal operator:** Codex owns code/build/render; Claude owns evaluating output against content-model and brand-fit requirements.
- **Maintenance owner:** whoever picks this back up — currently unowned/dormant.
- **Client/private-data boundary:** client asset folders exist under `references/[client]/` (logos, product photos) — treat as client-private, same handling as any other client asset folder.

## 4. Problem Statement

The Canva carousel pipeline requires hand-building templates, hand-fixing overflow per post, and hand-repositioning elements every time content changes shape — this is expensive in Bob's time and produces the exact class of bug documented in the Content Distribution Execution ledger (oversized `[stat]` field, box/font mismatch). A data-driven renderer removes the "hand-edit a canvas" step entirely, but this specific tool was built, partially used for one client (Richard Harvey), then went dormant with no PRD, no SOP, and no formal evaluation of whether it's actually production-ready.

## 5. Product Promise

Content goes in as structured data; a correctly-typed, on-brand infographic/carousel image comes out — without a human manually resizing boxes or guessing font sizes to prevent overflow.

## 6. Current Workflow

Manual: content package (Component A) → Bob or Claude hand-builds/edits a Canva design from a template that isn't reliably sized for real content → manual per-post fixes (font size, box position, sometimes splitting a field into three) → export → Metricool schedule.

## 7. Future Workflow (pending evaluation)

Content package → data mapped into `run/intake.json` per the app's content schema → `npm run render` (or `client-preview` for full pipeline) → output PNG reviewed by Bob → either used directly or, via `export-canva-kit`, imported into Canva as editable component blocks for a final polish pass → Metricool schedule. Full replacement of Canva is not assumed — the export-to-Canva bridge path may end up being the actual adopted workflow rather than a clean swap.

## 8. Functional Requirements

| Requirement | Priority | Done when |
|---|---|---|
| Confirm `npm run build` and `npm run render` still work on current dependencies | Must | Clean render produced from a test intake payload |
| Test one real content package (K-Levels or similar already-produced topic) through the renderer | Must | Output visually compared against the Canva-produced equivalent |
| Verify typed-field enforcement (stat field can't silently accept prose) | Must | Either confirmed structurally enforced, or flagged as a template/schema gap to fix |
| Add missing Vitest test coverage | Should | `npm run test` passes |
| Evaluate `export-canva-kit` bridge path as a hybrid workflow | Should | One real client asset run through the full bridge, reviewed by Bob |
| Wrap in a lightweight UI (mentioned as a future upgrade in the README) | Could | Only if command-line operation proves to be a real adoption blocker |

## 9. Non-Functional Requirements

- **Reliability:** must not silently fail — a broken render should error loudly, not produce a malformed image that goes unnoticed until publish.
- **Speed:** should be faster end-to-end than the current Canva manual-fix cycle (2-3 hrs/topic) — this is the entire point; if it isn't, adoption isn't justified.
- **Portability:** must work across clients via the existing `new-client`/`switch-client` pattern, not just Richard Harvey.
- **Maintainability:** whoever adopts this owns keeping dependencies current (Puppeteer especially, given frequent Chrome-compatibility breakage in headless-browser tooling).

## 10. Data / Content Model

```json
{
  "client": "string",
  "campaign": "string",
  "template": "specs.hbs | other",
  "style_profile": "bold-tech | clean-minimal | punchy-social | custom",
  "content": {
    "headline": "string, must fit box at render time — fail loud if not, don't silently overflow",
    "stat": "number or percentage string — reject prose",
    "context": "string, supporting text",
    "cta": "string"
  },
  "assets": {
    "logoUrl": "string, auto-detected from references/[client]/logos/",
    "heroImageUrl": "string, auto-detected from references/[client]/product-photos/"
  }
}
```

Note: this schema is proposed based on the README's documented fields (`run/intake.json` structure) — needs verification against the actual current `specs.hbs` template and `profiles/default.json` before being treated as final.

## 11. Integrations And Dependencies

| System | Role | Access status | Approval needed |
|---|---|---|---|
| Puppeteer (headless Chrome) | PNG rendering | Local dependency, installed | None — local only |
| Handlebars | Template engine | Local dependency | None |
| Canva | Optional export target (component kit / SVG) | Connected (MCP), separate from this app's local export | Exact approval before any live Canva write from exported assets |

## 12. UX / Artifact Requirements

- No UI currently — command-line operation only. Acceptable for internal use; a blocker if this is ever handed to a non-technical client-facing operator.
- Output artifacts: `output/render.html` (preview), `output/infographic.png` (final), optional `output/templates/*.svg` and `output/canva-kit/*` for the Canva bridge path.

## 13. Guardrails And Forbidden Actions

- No client asset (logos, product photos) gets read, moved, or zipped without confirming the correct client folder — cross-client asset leakage is a real risk given the `switch-client` auto-detection pattern.
- No production client pipeline switch from Canva to this tool without Bob's explicit per-client approval.
- No dependency upgrade (especially Puppeteer) without testing a render afterward — headless-Chrome tooling breaks silently across versions.

## 14. File And Write Scope

| Path | Action | Notes |
|---|---|---|
| `Apps/infographic-factory/PRD.md` | Create | This document |
| `SOPs/2026-07-12__infographic-factory-operations__sop.md` | Create | Operating SOP |
| `SOPs/ledgers/2026-07-12__infographic-factory-operations__ledger.md` | Create | Evaluation log |
| `SOPs/Index.md` | Edit | Add entries |
| `Apps/infographic-factory/run/intake.json` | Read/test-write only | For evaluation test renders, not production client data without approval |

## 15. Build Plan

| Step | Work | Owner | Output | Done when |
|---|---|---|---|---|
| 1 | Confirm app still builds/runs | Codex | Clean `npm run build` + `npm run render` | Verified |
| 2 | Run one real content package through it | Claude/Codex | Test render output | Produced, compared to Canva equivalent |
| 3 | Evaluate against Section 2a content-model rule | Claude | Pass/fail assessment | Logged in ledger |
| 4 | Bob review and go/no-go on pilot | Bob | Decision logged | Explicit approval or hold |

## 16. Acceptance Criteria

- App confirmed functional on current environment (not assumed from a 6-week-old commit).
- At least one real-content test render produced and compared against the equivalent Canva output.
- Explicit Bob decision logged: pilot it, hold it, or archive it.

## 17. Verification Plan

| Check | Command / method | Expected result |
|---|---|---|
| Build works | `npm run build` | No TypeScript errors |
| Render works | `npm run render` | `output/infographic.png` produced |
| Content-model compliance | Manual visual check against Section 2a rule | Stat field holds a number, slide reads standalone |

## 18. Launch / Handoff Plan

This stays evaluation-only until Bob explicitly approves a pilot. No client production traffic moves to this tool without that approval, logged in the specific client's ledger, not just this one.

## 19. Cut Order

1. UI wrapper (command-line is fine for now)
2. Full Vitest coverage (nice-to-have, not adoption-blocking for an internal tool)
3. Multi-client rollout beyond the pilot

Never cut: the build/render verification step, the content-model compliance check, Bob's explicit go/no-go.

## 20. Decision Log

| Decision | Reason / tradeoff |
|---|---|
| Treat as evaluation candidate, not adopted tool | Six weeks dormant, zero prior formal evaluation, `npm run test` currently broken — not enough to trust with live client output yet |
| Propose Canva-bridge (export-canva-kit) as a possible hybrid rather than full replacement | Preserves Bob's manual polish/judgment pass on client-facing final output while still getting the data-driven layout benefit |

## 21. Version History

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-07-12 | Initial draft |
