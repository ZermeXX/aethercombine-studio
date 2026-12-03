# CI323 Phase 1 — Regression acceptance

Status: PASS on exact implementation HEAD `596e7194844fa9f781fc04c0ca37a9c6d975e0a5`. Regression #392 completed 2026-12-03 19:16:08 UTC. [Run evidence](https://github.com/ZermeXX/story-nexus-studio/actions/runs/47182463185).

Both jobs succeeded: regression 144525200747 and Live Edge Functional Acceptance 144525200209. Typecheck, unit tests, static audit, build, browser IndexedDB, synthetic loop FFmpeg, live authenticated API, preview and artifact upload succeeded. Regression #391 failed with TS2322; the required target_language type fix in 596e7194844fa9f781fc04c0ca37a9c6d975e0a5 resolved it.

55 unique required markers independently matched to actual output lines, zero missing; CI323_PHASE1_FINAL_AUDIT_PASS present. No new Freeze created. Existing 45 backup refs retained. This document is on the audit-only branch so the accepted implementation HEAD remains unchanged.

## Evidence limitations
New subtitle markers cover unit helpers, not dedicated browser import, language change, reload or narrative FFmpeg subtitle rendering; these still require targeted functional acceptance before final Phase 1 Freeze. No new production changes in this audit.

| Required marker | Result |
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


## Final browser acceptance and Phase 1 Freeze — 2026-12-03

Supersedes the earlier pending browser acceptance status. **PASS** on exact HEAD `9a1eaed8c4bc98ae1e189f85dd3589086c3fe1ff`. [Regression #395](https://github.com/ZermeXX/story-nexus-studio/actions/runs/47192772688) completed 2026-12-03 20:11:37 UTC. Both jobs succeeded (regression 144562512504; Live Edge Functional Acceptance 144562512077). All 55 required markers and both additional browser markers independently matched actual log output lines; zero missing; final audit marker present.

Regression #393 failed because of a nested Playwright locator for subtitle language selection, not an established production defect. Fixed in 9a1eaed8c4bc98ae1e189f85dd3589086c3fe1ff; #395 accepted. Browser tests cover real SRT import, multiline text, irregular millisecond timings, language selection, malformed timing rejection, byte-exact BOM/CRLF download, JSON manifest, save/reload and three-project/two-workspace isolation. External APIs are blocked in that browser fixture. Synthetic loop FFmpeg is not narrative subtitle rendering acceptance; real translation is not implemented and invalid UTF-8 rejection is not explicitly exercised by the browser fixture. Remaining Phase 2–4 work is outside this Freeze.

Freeze: [backup/v9-nexus-montage-phase1-final-freeze-ci323-2026-12-03](https://github.com/ZermeXX/story-nexus-studio/tree/backup/v9-nexus-montage-phase1-final-freeze-ci323-2026-12-03) at exact accepted SHA. Documentation is maintained on the separate audit branch; production HEAD is unchanged.

| Marker | Actual log result |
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
| `CI323_PHASE1_FINAL_AUDIT_PASS` | PASS |
