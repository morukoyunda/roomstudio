# RoomStudio — Codex handoff / current product baseline
Date: 28 December 2026. This document records decisions and separates current behavior from planned work. Owner: Selman. Repository: https://github.com/morukoyunda/roomstudio ; live: https://morukoyunda.github.io/roomstudio/

## Verified starting point
V0.40 source commit ec00d969fdc8a9caaa37185479577c58df80e64f; Pages workflow completed successfully when checked. PWA cache roomstudio-v40. Historical milestone V0.28 commit dc865bd77c07e3e04e32c4822a50bb6bf24bd680 archived at baseline/v0.28-pre-redesign; preserve. V0.40 recorded 52 static/mock checks, not physical browser acceptance. Owner shared Codex setup report: Chromium startup and offline reload passed; report not independently verified. Actual Safari/iOS/Android acceptance remains open. No automated test suite/CI gate present in root at inspection. Read current HEAD before work.

## Product vision and identity
Primary audience nontechnical people designing real living spaces; precision behind simple interactions. Phase I V0.01–V0.28 engineering foundation; Phase II V0.29 onward user-centered design. Brand slogan “Hayal et. Şekillendir. Yaşa.” Approved isometric cartoon room illustration roomstudio-hero-v36.webp. Palette petrol #356B6B, sage #89BFA8, amber #E99A42, cream #FCF0DF, terracotta #C78960, dark petrol #263D40. Sketch floor #527E70, edges #C3DEC8, selected edge #FFBF69, transient snap #64D9FF. Maintain clear contrast, touch targets, simple Turkish controls and progressive disclosure. No old redundant slogan. Always start at welcome; intro skippable and preference retained; Discover contextual animations isolated from real design.

## Current implementation
Static PWA with index.html (HTML/CSS/JS), sw.js, manifest and assets. Legacy plane-based state YZ/XZ/XY, cm/degree, optional footprint for nonrectangular prism geometry; JSON export {unit:'cm',planes:state}, localStorage roomstudio.project. Existing wizard: shape, dimensions, Dynamic Sketch, review/commit, then separate 3D workspace. Sketch is temporary; no persisted canonical room polygon, no furniture engine, no room-type selection yet. Legacy inspector hidden; 3D wall editing still available. Preserve existing free design and old files until migration explicitly approved. V0.40 fixed CTA footer, visual viewport, input fallbacks, safe update notification and WebGL fallback; device validation open.

## Approved product direction, NOT implemented
1. Room type selection (salon, oturma odası, mutfak etc.; proposed full list also bedroom, study, bathroom, dining, free design). Type is a suggested catalog filter, not a restriction.
2. Shape and dimensions combined.
3. Dynamic Sketch is the authoritative room geometry editing stage; shared vertices, direct drag/numeric positioning, temporary orthogonal snap, insertion/deletion, undo/redo, closed validated geometry and safe repair. Multiple sensible alternatives show preview; avoid architecturally nonsensical acute corners/notches. Never arbitrary repair.
4. Interior design workspace: furniture/object selection and placement, 2D/3D inspection, object transforms and future materials. Hide wall add/delete and geometry controls in this normal flow. “Odayı düzenle” returns to stage 3 with existing geometry; cancel retains previous model, confirm updates room while preserving furniture and identifying conflicts. Separate room geometry and furniture persistence layers; no silent deletion. Detailed schema, migration, object catalog, collision policy and acceptance must be designed and approved before coding.

## Proposed delivery sequence
V0.41 test infrastructure and release safety (Chromium/WebKit/mobile, four stages and valid/invalid dimensions, save/reopen, offline and upgrade). V0.42 modular architecture/schema migration. V0.43 room types/new four-stage flow. V0.44 persistent room re-edit. V0.45 parametric furniture engine. V0.46 catalogs. V0.47 placement/collision. V0.48 materials. V0.49 UX/performance. V0.50 beta. These are planning labels, not blanket authorization. First audit current source and existing tests; report evidence and blockers. Owner approves each scope and merge.

## Working environment
Use existing checkout, no new repo. Current static app can be served from repository root using python3 -m http.server 8000 --bind 127.0.0.1. Verify localhost and project root. Future test dependencies and reproducible setup to be defined in V0.41; do not assume installed browsers. Do not use paid services or secrets. Cloud environment setup is separate from production deployment.

## PR #1 — V0.41-B candidate, not published

The branch now includes Playwright and the data/PWA reliability candidate.
See docs/TESTING.md and docs/ARCHITECTURE.md for exact commands and limits.
Refresh the shell digests with node scripts/cache-digests.js after static changes.
Keep both historical commits available. B09, B16 and B22 remain visible.
No merge, deployment or V0.41-C work without new owner approval.

## PR #1 — V0.41-C release safety

Read docs/RELEASE.md before any merge or deployment. Legacy main/root
publishing was still active at inspection. No administrator settings changed.
The workflow checks both official Playwright engines against one Pages artifact.
Use tests/release-cases.json and docs/TESTING.md for the full 38-case policy.
Owner approval, physical acceptance and a documented decision on B22 remain open.

## V0.42 preview

Güncel kapsam ve geri dönüş için [V0.42 teknik kabul](V042.md) belgesini izleyin. Önceki sayılar V0.41 geçmişidir. 41 senaryonun 40 tanesi zorunlu. B09 ve B22 zorunlu, B16 tarihseldir. Production onayı yoktur.

## V0.43 preview

[Güncel dört adım, v2 kayıt sözleşmesi ve kabul planı](V043.md). Önceki sürüm notları tarihseldir. TEST 43 yalnız v43/ altında yayınlanır.

## V0.43.1

[Model 01 akışı, görsel kimlik, v3 veri uyumluluğu ve test planı](V0431.md). Eski bağımsız eşya adımı kaldırıldı.

## V0.44

[Parametrik duvarlar, şema 4 ve kabul senaryosu](V044.md)

## V0.45

[Parametrik iç mekân ve şema 5](V045.md) · [Tarayıcı ölçümleri](PERF45.md)
