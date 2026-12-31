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

## Automated acceptance first
Run every automatable technical check independently. Fix confirmed defects within approved scope and rerun the entire affected regression suite after each fix. Inspect browser output, screenshots and failure traces. Cover D01–D10 as far as automation allows, including repeated rotation, viewport and keyboard changes, CTA hit testing, plan fit, touch, persistence and PWA transitions. Keep emulation, browser engines and physical devices distinct. Report unexecuted device behavior as NOT RUN. Never ask for a device retest per patch. Consolidate remaining device-only checks into one prioritized final acceptance session of at most five minutes. Justify any longer checks separately. Contact the owner during development only for a genuine technical blocker or product decision. See docs/TESTING.md.

## V0.42 preview
Keep production main, PR #1 and TEST 41.1 unchanged. Use feature/v0.42 and
the separate roomstudio-preview/v42/ path. Read docs/V042.md. Regenerate
digests after shell changes. Keep B09 and B22 mandatory. Only historical
B16 has a signature exception. Preserve the legacy plane slot and require
lossless validation and backup before changing its representation.

## V0.43
Current work uses feature/v0.43 and roomstudio-preview/v43/. Preserve the
TEST 41.1 root, TEST 42 v42/ and production V0.40. See docs/V043.md.
Keep roomType advisory and items as a selection list only. Do not infer
legacy types or silently change unsupported geometry. All 44 current cases
per engine are required. Run historical B16 too and report it separately.

## V0.43.1 preview
Keep production main and previous previews intact. Use feature/v0.43.1,
roomstudio-preview/v43-1/ and review431/ for synthetic screenshots.
Read docs/V0431.md. Model 01 is step 4. Only step 3 edits geometry.
Never enable re-edit of legacy surfaces without matching the full regenerated
model. Keep the 49 mandatory checks plus historical B16 per engine.

## V0.43.2 preview
Read docs/V0432.md. Keep Model 01 styles scoped to the workspace and use
theme.css for display colors. Preserve the 52 mandatory cases and separate
historical B16 per engine. B15 remains mandatory. Preserve v43-1/ and review431/.

## Kalıcı UX kuralları — CAD hassasiyeti, mobil uygulama kolaylığı
Teknik bilgisi ve CAD deneyimi olmayan ilk kullanıcıyı önceliklendir.
Standart oda için 1–2 dakika bir tasarım hedefidir. Gerçek kullanıcılarla ölç.
- Basitlik birinci önceliktir. Her özellik en az etkileşimle çalışsın.
- Önce basit kontrolleri sun. Gelişmiş parametrik ayarları seçimle göster.
- Gereksiz onay ve açılır pencere ekleme. Her işlemde ölçü isteme.
- Akıllı, değiştirilebilir varsayılanlar kullan.
- Dokunma, sürükleme ve bırakmayı öncele. Hassas sayısal giriş her zaman mümkün olsun.
- Geometrik işlemlerde canlı önizlemeyi ve geri almayı destekle.
- Araçlar arasında ortak, tutarlı etkileşim mantığı kullan.
- Mobil performansı, dokunmatik kullanımı, 44 px hedefleri ve 0,5 cm hassasiyeti koru.

## V0.44
Read docs/V044.md. Preserve V0.43.2 as visual baseline. Keep production and
previous previews intact. Only publish v44/ after both mandatory gates pass.

## V0.45
Read docs/V045.md and docs/PERF45.md. Keep feature/v0.44 (32b439e), earlier
previews and production unchanged. Keep the 70 required cases per engine
and the separate historical B16 signature. Run checks/engine.cjs,
checks/families.cjs and checks/mesh.cjs with Node before both browser gates.
New furniture families register builders in families.js. Never scale the entire
model, infer placements from checkboxes, or discard a conflict on a room edit.
Keep sketch, selections and the placed layer separate. Round drag results to
0.5 cm. Validate all persisted geometry, parameters and history before import.

## V0.45.0.1
Read docs/V04501.md and docs/PERF4501.md. Preserve bbd11d5 and v45/.
Keep camera, wall visibility, selection outlines, plan scale and annotation
density out of schema 5, project history and roomSolids. Group all opening
parts by their host when filtering faces and lines. Use inner-face cm
coordinates for measurements and round only for display. No editing changes
in step 3. Require all 77 mandatory cases in each browser (70 inherited,
six view tests and V0.45 upgrade), retain the separate B16 historical control
and negative release checks. Only stage v45-0-1/ in the preview repository.

## V0.45.1
Use docs/V0451.md and docs/PERF451.md. Preserve feature/v0.45.0.1
(b09602d), v45-0-1/ and production V0.40. No publishing before 83 required
tests per browser and negative controls pass. Keep B16 separate and B15
mandatory. Run checks/{engine,families,mesh,winding451,layout451,kitchen451,join451}.cjs.
Kitchen builders register with Furniture. Local +Y points to the back.
Keep mounting in z, validate every joint and the entire proposed move before
committing. Never mutate an existing pieces array. Version 6 uses reversible
scene snapshots for kitchen operations and preserves previous version 5 history.
Keep countertop meshes derived from dimensions. No kitchen controls in step 3.

## V0.45.1.1
Preserve 83 V0.45.1 cases, its upgrade case and nine stability scenarios.
Require all 93 functional passes on each engine, historical B16 separately
and negative controls before staging v45-1-1/. Never overwrite v45-1/.
Use separate persistent processes with the origin stopped for cold recovery.
Run benchmarks serially, alternating baseline and candidate. Separate device
claims from automation. Keep geometry keys independent of palette changes.
Serial insert is optional. Validate the whole group before any mutation.

## V0.45.1.2
Keep ordinary backups in the project menu. Only unresolved storage problems
may show the fixed recovery alert. Preserve all 95 required cases per engine,
the separate B16 control and negative checks. Stage only v45-1-2/.
