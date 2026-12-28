# RoomStudio — Agent instructions

## Read first
Read docs/CODEX_HANDOFF.md, docs/ROADMAP.md, docs/REQUIREMENTS.md, docs/ARCHITECTURE.md, docs/DESIGN_GUIDELINES.md and docs/TEST_PLAN.md before changing code. Historical sections describe past releases; the current handoff and explicit owner instructions take precedence. Inspect current main, recent commits, working tree and relevant source before each task. Do not assume ChatGPT conversation context is available.

## Product and scope
RoomStudio is a mobile-first, precise, approachable interior design PWA, primarily for nontechnical users. Hide engineering complexity, not precision. Keep approved warm identity, Turkish UI, accessible controls, contextual Discover and existing capabilities. Owner approves scope and release. Do not introduce unrelated features, redesigns, paid dependencies or external data services without approval. Work on task branches and propose reviewable PRs; do not push directly to main or publish without explicit approval. No force pushes, destructive resets, or modification of baseline/v0.28-pre-redesign.

## Engineering
Preserve existing JSON imports, local storage, undo/redo, offline usage and geometry precision. Never silently discard unsupported legacy geometry; version and migrate schemas explicitly with fixtures, backup and non-destructive failure. Room boundary should become canonical only after approved migration; separate furniture layer. Existing implementation is static index.html, sw.js and manifest; no build required at V0.40. Inspect current code rather than assuming future architecture exists. Keep UI/rendering separate from pure geometry and persistence as modularization is approved. Validate finite dimensions, positive lengths/areas, closed non-self-intersecting polygons, and safe topology changes. Use cm and degrees. No arbitrary geometry repair or data loss.

## Testing and release
Before changes establish baseline; after changes run relevant unit, regression, real browser and PWA tests. V0.41 priority: repeatable Chromium and WebKit tests, mobile viewports and blocking CI before deployment. Until this gate is implemented, do not claim enforced release protection. WebKit automation is not physical Safari/iPhone acceptance. Test all four wizard stages, CTA visibility/clickability, invalid dimensions, sketch editing, persistence, imports, offline, upgrades, touch and WebGL fallback. Report commands, exact counts, failures, blocked/not-run tests, screenshots where useful, commit/branch, risks. Never report a mock as real browser or a skipped test as passed. For software release update displayed version and cache version together, changelog and affected docs; docs-only changes do not bump app version. Verify Pages workflow and deployed version after approved merge; keep rollback commit. If test fails, stop release, report and fix within scope. Never delete user storage to resolve cache issues.

## Communication
Turkish summaries, concise and factual. Distinguish implementation, proposals and test evidence. Provide live link only with honest release status. No personal user data, credentials or unrelated project information in repository.
