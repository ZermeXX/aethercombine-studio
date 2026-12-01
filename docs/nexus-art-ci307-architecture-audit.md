# CI307 — Nexus Art Architecture & Visual Asset Pipeline Audit
2026-12-01. CI306 roadmap approved. CI305 frozen SHA 9ed61ef4aab989ca08d32edab909b2e8d9aae14b; backup/v9-connection-hub-freeze-ci305-2026-12-01 retained.

## Source inventory
Reviewed ImageArtEditorView.tsx (~138 KB), ThumbnailStudioView.tsx (~218 KB), MontageCombineView.tsx (~267 KB), projectStorage.ts, projectPayload.ts, IsolatedProjectEditor.tsx and connection-hub.ts. Source inspection, not new functional acceptance.
Art: geometry, pan/zoom, rotation/flip, automatic segmentation, magic wand, feather, effects, mask history, timeline SVG/PNG, export and atomic flattened Art/Cover A handoff. Unsaved canvas edits temporary; hardcoded RU strings. Preserve existing functions before refactoring.
Cover: A/B/C, typography, feed comparison, video frame extraction, legacy AI Horde/Cloudflare, accepted 4K/HD exports and release attachment. External generation disabled in isolated preview.
Storage: fixed project-image:art/A/B/C and release-thumbnail, generic assets, SHA256, transactional ownership. Image writes check workspace but do not have the same expected-revision/archive/authorization checks as saveMasterVoiceover. Import v1 limits 32 MiB per asset, 64 MiB aggregate, 1000 assets; base64 memory overhead. Generic asset metadata is not a visual library. Do not change existing v1 contract without compatibility tests.
Montage: NarrativeSceneItem.image_reference and assets.image_reference strings; no accepted project asset ID resolver. Keep renderer filename contract, map explicit verified asset IDs to manifest files only at export; no blob URLs in manifest.
Providers: AI Horde legacy anonymous submit/poll, 4 variants, resolution fallback; Cloudflare legacy POST body accountId/apiToken/prompt/count; Gemini registered server-managed but not accepted. Audit server logging, origin/auth, redirects, remote URL validation, cancellation, costs/licensing before enabling. ComfyUI candidate only. No live calls, pricing or licensing verified.

## Proposed architecture
Art workspace -> pure processing engine -> project visual asset service -> existing IndexedDB -> Cover and Montage adapters. Immutable original and derived IDs, typed metadata (MIME, dimensions, digest, source, parent, provenance, license status), explicit save and revision guard; no credentials or ephemeral URLs in backups. Validate decoded dimensions, byte signatures, pixel limits, SVG sanitization, resource cleanup. Reject cross-project and archived writes, stale revisions, revoked grants; transactional publication. Preserve fixed slots as compatibility adapters. Design bounded binary archive/streaming backup with v1 import compatibility before expanding library limits. Historical timelines and maps remain distinct tools; AI imagery marked illustrative, not archival evidence.

## Roadmap (proposed)
CI308: baseline functional inventory/tests, module boundary and UX specification; preserve current controls.
Stage 2: premium responsive RU/EN UI, Smart Help, keyboard/focus, no feature removal.
Stage 3: extract canvas processing, nondestructive document model, undo/redo, explicit save/recovery, pixel limits, worker feasibility.
Stage 4: project visual library, metadata, immutable originals/derivatives, transactional revision guard, backup compatibility, quota tests.
Stage 5: one provider adapter first (Cloudflare candidate), Hub capability authorization, sanitized diagnostics, explicit cost/resolution, cancellation/stale result tests, mocked then approved live acceptance. AI Horde/Gemini/ComfyUI only after separate review.
Stage 6: image export/processing, actual decoded PNG/JPEG/WebP and transparent SVG/PNG tests, quality/size gates.
Stage 7: Art->Cover atomic compatibility, explicit asset selection for Montage scenes, verified manifest mapping; no renderer dispatch.
Stage 8: full browser lifecycle, reload/import/export, cross-workspace, revocation, mobile RU/EN, legacy regression, manual visual acceptance, freeze.
Acceptance: existing tests retained; new tests for original immutability, invalid bytes/oversized pixels, archive/revision conflict, interrupted publication, duplicate/import references, no credential leakage, object URL cleanup, actual image output, historical provenance. No paid requests without approval.
Documentation only; no runtime changes, no new CI, no merge/deploy. Provider terms and renderer image support not independently verified.
