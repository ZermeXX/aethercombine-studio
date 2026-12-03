# CI322 evidence audit — 2026-12-03

Status: FINAL PASS on requested HEAD; historical baseline evidence below.

- Freeze: `backup/v9-nexus-cover-freeze-ci322-2026-12-03` at `2651dc56a51a92eefb0c7cfb36e831b81c6894c3`.
- Regression #389: https://github.com/ZermeXX/story-nexus-studio/actions/runs/47176144712 ; both jobs success. Regression job 144502427382; live edge job 144502426525.
- Requested HEAD: `2ba99819b0e1d5ce8c2729485a9b6c86098f8e60`; GitHub Actions head_sha query returned zero runs. Changed file: tests/ci321-audit.py.
- All 53 unique required markers extracted from the requested HEAD audit script were matched as actual output lines in #389 regression log (30 Art, 23 Cover; zero missing). CI322_COVER_BADGE_PRO_RELOAD_PASS and CI322_FINAL_AUDIT_PASS present. This evidence belongs only to 2651dc5.
- Typecheck, static audit, unit step, build, browser acceptance, synthetic FFmpeg integration, live edge acceptance succeeded on #389.
- Workflow push trigger is main only; dispatch on feature/v9-workspace-isolation required for exact HEAD and live edge job. No dispatch action available in the direct connector. Do not advance Freeze or claim final PASS until exact SHA, both jobs and all 53 output markers verified.
- Existing backup refs untouched. Branch list reports protected=false; consider backup ref rules separately.

Audit-only branch; no runtime changes, no merge, no deployment.

## Final acceptance — 2026-12-03

**PASS — requested HEAD verified.** This supersedes the pending status above.

- Exact SHA: `2ba99819b0e1d5ce8c2729485a9b6c86098f8e60`.
- [Studio Regression #390](https://github.com/ZermeXX/story-nexus-studio/actions/runs/47179273464), workflow_dispatch, completed success at 18:58:56 UTC.
- Jobs: regression 144513660072 and Live Edge Functional Acceptance 144513659479, both success on exact SHA.
- Matched 53/53 unique required markers against actual timestamped output lines in regression job log, zero missing; CI322_FINAL_AUDIT_PASS present.
- Existing Freeze refs remain untouched. Exact HEAD acceptance gate satisfied; CI323 isolated preparation may proceed without modifying frozen code.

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
