# Nexus Montage CI323 Phase 2 — final audit

Accepted 2026-12-03. Exact HEAD `27067362834e79c44e589927d7b8c51bc406c320`; [Regression #401](https://github.com/ZermeXX/story-nexus-studio/actions/runs/47199722660) completed 20:51:14 UTC. Both jobs succeeded: regression 144587674055 and Live Edge Functional Acceptance 144587673533. All 64 required markers and CI323_PHASE2_FINAL_AUDIT_PASS matched actual regression log lines. Zero missing.

## Evidence and scope
- #397: 60/60 initial security acceptance. #398: ambiguous scenario/QC input; #399: attempted save of unchanged duplicate; #400: actions menu state. Fixed in test code without weakening security assertions. #401: 64/64.
- Actual exported storyboard exercised in Chromium on controlled shared HTTP origin: literal hostile strings, CSP blocking inline unauthorized scripts and network requests, search, review state, reload, distinct UUIDs across workspaces and duplicated projects, rename and reordered scene IDs.
- Deterministic File.text and mocked audio metadata races exercised; stale result rejection and object URL release confirmed by browser assertions.
- Existing 60 markers preserved; all four new browser markers mandatory. Synthetic loop FFmpeg and preview packaging passed; narrative subtitle rendering and cloud dispatch lifecycle are not certified by this phase. File:// storage persistence remains browser dependent. Legacy title-based approvals intentionally not migrated; legacy exports use individual export UUIDs. Semantic JSON validation remains outside this phase. Same-origin storage keys provide logical isolation, not a security boundary against arbitrary same-origin scripts.

## Freeze
[backup/v9-nexus-montage-phase2-final-freeze-ci323-2026-12-03](https://github.com/ZermeXX/story-nexus-studio/tree/backup/v9-nexus-montage-phase2-final-freeze-ci323-2026-12-03) at exact accepted SHA. Documentation on separate audit branch. No merge/deployment or production-head change. Existing 46 backup branches retained; new branch is a reference snapshot, not server-enforced immutability.

| Mandatory marker | Actual log result |
|---|---|
| `CI315_ART_HISTORY_PASS` | PASS |
| `CI316_ART_MEMORY_PASS` | PASS |
| `CI313_ART_MASK_HISTORY_PASS` | PASS |
| `CI319_ART_HEADER_PASS` | PASS |
| `CI319_ART_HEADER_FORMATS_PASS` | PASS |
| `CI314_ART_DOCUMENT_PASS` | PASS |
| `CI319_ART_EXPORT_REVISION_PASS` | PASS |
| `CI317_ART_LIBRARY_PASS` | PASS |
| `CI318_ART_LIBRARY_SAFETY_PASS` | PASS |
| `CI320_ART_METADATA_PASS` | PASS |
| `CI320_ART_IMMUTABLE_ORIGINAL_PASS` | PASS |
| `CI320_ART_DERIVATIVE_LINEAGE_PASS` | PASS |
| `CI320_ART_INTEGRITY_PASS` | PASS |
| `CI319_ART_QUOTAS_BROWSER_PASS` | PASS |
| `CI320_ART_REVISION_GUARD_PASS` | PASS |
| `CI320_ART_COMPENSATION_BROWSER_PASS` | PASS |
| `CI320_ART_PROVENANCE_SAFETY_BROWSER_PASS` | PASS |
| `CI321_ART_LIFECYCLE_SNAPSHOT_BROWSER_PASS` | PASS |
| `CI321_ART_BACKUP_BROWSER_PASS` | PASS |
| `CI321_ART_RESTORE_BROWSER_PASS` | PASS |
| `CI321_ART_RESTORE_QUOTA_BROWSER_PASS` | PASS |
| `CI321_ART_ARCHIVE_DELETE_BROWSER_PASS` | PASS |
| `CI321_ART_CRASH_RECOVERY_PASS` | PASS |
| `CI321_ART_ID_HISTORY_RECOVERY_PASS` | PASS |
| `CI321_ART_PREDELETE_RECOVERY_PASS` | PASS |
| `CI321_PROJECT_ID_TOMBSTONE_PASS` | PASS |
| `CI321_ART_CLEANUP_ABORT_PASS` | PASS |
| `CI321_ART_MULTITAB_LOCK_PASS` | PASS |
| `CI319_ART_EXPORT_RACE_BROWSER_PASS` | PASS |
| `CI320_ART_LIFECYCLE_BROWSER_PASS` | PASS |
| `CI322_COVER_DECODE_INVALIDATION_PASS` | PASS |
| `CI322_COVER_BLOB_LIFECYCLE_PASS` | PASS |
| `CI322_COVER_EXPORT_LIMIT_PASS` | PASS |
| `CI322_COVER_EXPORT_UNMOUNT_PASS` | PASS |
| `CI322_COVER_HEADER_BROWSER_PASS` | PASS |
| `CI322_COVER_SLOT_CARDS_BROWSER_PASS` | PASS |
| `CI322_COVER_RESPONSIVE_PREVIEW_PASS` | PASS |
| `CI322_COVER_EXPORT_PANEL_PASS` | PASS |
| `CI322_COVER_LOCAL_SOURCES_PASS` | PASS |
| `CI322_COVER_LOCAL_GALLERY_PASS` | PASS |
| `CI322_COVER_TYPOGRAPHY_ISOLATION_PASS` | PASS |
| `CI322_COVER_TYPOGRAPHY_RELOAD_PASS` | PASS |
| `CI322_COVER_VIDEO_KEYFRAME_PASS` | PASS |
| `CI322_COVER_STYLE_LAB_PASS` | PASS |
| `CI322_COVER_BADGE_FILL_ISOLATION_PASS` | PASS |
| `CI322_COVER_INDIVIDUAL_BADGE_ISOLATION_PASS` | PASS |
| `CI322_COVER_BADGE_ICONS_PASS` | PASS |
| `CI322_COVER_ICON_CUSTOMIZATION_PASS` | PASS |
| `CI322_COVER_BADGE_PRO_ISOLATION_PASS` | PASS |
| `CI322_COVER_BADGE_FILL_RELOAD_PASS` | PASS |
| `CI322_COVER_INDIVIDUAL_BADGE_RELOAD_PASS` | PASS |
| `CI322_COVER_ICON_CUSTOMIZATION_RELOAD_PASS` | PASS |
| `CI322_COVER_BADGE_PRO_RELOAD_PASS` | PASS |
| `CI323_SUBTITLE_CONTENT_PASS` | PASS |
| `CI323_SRT_TIMING_PASS` | PASS |
| `CI323_SRT_BROWSER_IMPORT_EXPORT_PASS` | PASS |
| `CI323_SRT_BROWSER_RELOAD_ISOLATION_PASS` | PASS |
| `CI323_STORYBOARD_ESCAPE_PASS` | PASS |
| `CI323_STORYBOARD_SCOPE_PASS` | PASS |
| `CI323_ASYNC_LIFECYCLE_PASS` | PASS |
| `CI323_STORYBOARD_XSS_CSP_BROWSER_PASS` | PASS |
| `CI323_STORYBOARD_UUID_RELOAD_BROWSER_PASS` | PASS |
| `CI323_SCENARIO_RACE_BROWSER_PASS` | PASS |
| `CI323_AUDIO_RACE_BROWSER_PASS` | PASS |
| `CI323_PHASE2_FINAL_AUDIT_PASS` | PASS |
