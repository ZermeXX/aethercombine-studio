# Story Nexus Studio V9 — CI306 Master Roadmap Review

Date: 2026-12-01. Tested baseline CI305 / Studio Regression #303, SHA 9ed61ef4aab989ca08d32edab909b2e8d9aae14b; 143 pass, 0 fail, 441 expect. Freeze backup backup/v9-connection-hub-freeze-ci305-2026-12-01 retained. No runtime changes, merge or deployment.

## Evidence and scope
Supersedes proposed sequencing in docs/v9-master-roadmap-ci291.md. Reviewed App.tsx, IsolatedProjectEditor.tsx, workspaces.ts, ImageArtEditorView.tsx, ThumbnailStudioView.tsx, regression workflow, browser test inventory and CI305 logs; Drive session handoff and Voice/Hub checkpoint. Source-level review, not exhaustive fresh module acceptance or renderer repository audit.

## Status
- Shell and project manager: stable automated baseline; manual desktop/mobile visual and complete localization/help acceptance pending.
- Script: CI270 accepted advanced editor; project scene and SEO transfers present.
- Voice and Connection Hub: CI305 frozen tested baseline, live Edge and mocked ElevenLabs UI asset acceptance. Paid ElevenLabs and upstream physical cancellation remain unverified.
- Art: native canvas, atomic flattened Art + Cover A publication; unsaved canvas edits temporary.
- Cover: scoped A/B/C, copy-on-edit, removal, resampling, 4K/720p PNG/JPEG and release attachment/reload confirmed in CI305 logs. External generation disabled in isolated mode.
- Montage: native draft hydrate/capture; external credentials empty and dispatch disabled.
- Ambient: scoped timeline/assets and strict preflight evidence tests; synthetic renderer passed; live cloud preflight deferred.
- Growth: native SEO state, chapters/scenes and title transfer; dedicated functional redesign pending.
- Shorts: project format supported, standalone native editor absent.
- Production: legacy default, V9 opt-in; live OAuth/Rclone, strict runner preflight, golden baseline, approved 720p/4K acceptance and merge remain HOLD.

## Proposed next sequence (user approval required)
1. CI307 Nexus Art & Cover architecture and visual asset audit: inventory existing functions, asset ownership, canvas persistence, provider boundaries and UX; define acceptance before edits.
2. Art redesign and project-scoped image asset lifecycle; preserve existing Art-to-Cover atomic contract. Provider integration only after security and licensing audit, no automatic paid calls.
3. Cover redesign and visual pipeline acceptance; preserve existing export/attachment tests.
4. Montage timeline, scene/voice/image asset integration and manifest validation.
5. Ambient and Growth functional acceptance; standalone Shorts.
6. Resume deferred 010.6.6 live strict preflight, OAuth/Rclone, golden baseline, 720p then approved 4K.
7. Manual visual, RU/EN/help, release review; no merge/deploy without approval.

No numerical overall completion percentage claimed. Freeze means tested snapshot, not branch protection or production deployment.
