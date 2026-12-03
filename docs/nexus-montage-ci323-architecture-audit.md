# Nexus Montage CI323 — preliminary static architecture audit

Base: 2ba99819b0e1d5ce8c2729485a9b6c86098f8e60. Implementation blocked on exact HEAD CI322 acceptance. No production changes.

## Evidence and risks
- MontageCombineView.tsx: 5,919 lines / 267,298 characters, 32 useState and 14 useEffect occurrences; combines UI, scene contracts, storyboard export, upload and manifest logic. Extract pure domain helpers incrementally; avoid rewriting renderer contracts.
- Storyboard HTML lines 4137–4162 uses localStorage key based on first 40 characters of safeProjectTitle; collision risk across projects sharing title prefix in same origin. Use explicit workspaceId/projectId, versioned export namespace; no implicit legacy migration. Test same titles and renames.
- IsolatedProjectEditor.tsx lines 362–363 remounts Montage by project UUID and passes blank GitHub/Drive credentials, isolatedEditing and native draft binding. Keep this deny-by-default boundary. Legacy App and aetherPersistence have global drafts; do not use for isolated generation.
- WorkspaceProjectContext exposes explicit ProjectScope, revision checks, serialized switching with flush; projectPayload validates typed production and strips unknown data. ProjectRegistry UUID/format validation. Use these boundaries, not direct IndexedDB writes.
- Connection Hub has scoped account grants and authorized execute with AbortSignal; use as policy reference and extend only in a later isolated change. No credentials in project backup, manifest, localStorage, logs or browser URLs.
- Montage contains object URL creation/revocation; verify cleanup on cancellation, unmount and stale response. Source has no AbortController; async generation needs its own cancellation and stale-result guard.
- Regression #389 verifies synthetic renderer integration at prior freeze; preserve manifestV21/manifestDispatch and pinned renderer contract. Static review is not browser/runtime verification.

## Proposed Nexus Video Engine boundary
Separate domain, provider adapters, server GPU workers, project-scoped job/asset store and Montage asset picker. Default feature flag off. Request contains workspaceId, projectId, sceneId, sourceRevision, jobId, model/version, prompt, input asset IDs, seed, duration, resolution, fps and idempotency key. Server authenticates ownership and grant; validate input/output, reject path traversal/SSRF, cap bytes/time/concurrency, no automatic external upload. States queued/running/succeeded/failed/cancelled; poll/reconcile on reload, cancellation/revocation and revision checks before publish; never auto-attach to active project after switch. Stage and probe MP4, checksum, record model/license/provenance, commit to original scope atomically with rollback, then explicit user selection into scene. Preserve FFmpeg render path. Archive/delete blocks late writes and cleans staged files; backup excludes secrets and transient jobs.

## Candidate registry (provisional, not installed)
User-visible context names Wan 2.2 TI2V-5B, Kandinsky 6.0 Lite, LongCat-Video, CogVideoX; six proposed candidates: HunyuanVideo, LTX-Video, Mochi 1, HunyuanVideo-I2V, Stable Video Diffusion, AnimateDiff. Exact versions, upstream URLs, weight/code licenses and commercial use, GPU profile, supported mode and actual availability must be verified before enabling. No claim of free compute. Register disabled by default, pin commit and weights, separate dependency environments. Start with mock adapter then one real model, expand only after smoke tests.

## Gates
Keep 53 CI322 markers; add proposed CI323 checks for same-name storyboard isolation, reload, project switch during generation, grant revocation, revision conflict, cancellation, duplicate job, quota, corrupted media, archive/delete, export/import, secret redaction, mock provider failure, manifest roundtrip and FFmpeg integration. Run both regression jobs on exact SHA; no merge/freeze until proof. Existing Freeze branches and other studios unchanged. No runtime code or model installations in this audit branch.
