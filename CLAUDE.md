# CLAUDE.md

Guidance for working on Bryce Nelson's public portfolio (prewiredai.com).

## Project

Static site based on Ryan Fitzgerald's devportfolio (MIT).

- `src/config.ts` holds portfolio content and offers.
- `src/pages/` contains `index.astro`, `calculators.astro`, `templates.astro` and `templates/[slug].astro`.
- `src/templates.ts` supplies pack content and data for static page generation.
- `packs/` contains three n8n template packs, each with its own `mock_*_test.cjs`.

## Commands

```bash
npm run dev       # Local server
npm run verify    # Build the site and run pack and contract tests
npm run preview   # Preview the production build
```

Pack tests read private regex patterns from `BANNED_TERMS_FILE`, then `BANNED_TERMS` (comma or newline separated), then the ignored root file `.banned-terms.local`. Use one pattern per file line. Without patterns, only blocklist checks are skipped.

## Rules for content

- Use only facts already in `src/config.ts` or explicitly supplied for this site.
- Do not invent metrics, clients, testimonials, dates, employers, or skills.
- Mark gaps as `TODO` code comments and leave the field empty so it is hidden. Never render TODO text. Do not fill gaps with plausible placeholder copy.
- Do not name d2dcopilot's pilot client or publish pilot counts or rollout targets. Say "a national home security company."
- Offer prices stay empty ("Pricing on request") until Bryce sets them.
- Do not name the current employer. Say "operations leader at a national smart-home company."
- Do not add a phone number.
- Do not add Salesforce, Figma, or formal UX to the skills.
- Do not add a reporting-automation case study.
- Keep the MIT license and the credit to Ryan Fitzgerald.
