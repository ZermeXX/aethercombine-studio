# Nexus Voice V9 — CI290 release audit

Verified baseline: CI289, run 46385361947, b3eb3cdcabf95555de3c0b53fc739ac3b1fcd051. 123 tests passed, live Edge API, Chromium MP3 assembly and component fixture passed. Backup: backup/v9-voice-ui-acceptance-ci289-2026-11-30.

## Open release gates

- CI290 must verify route cleanup without asyncio CancelledError.
- IsolatedProjectEditor mounts VoiceStudioView with isolatedEditing and a no-op master publication callback. Live generation is deliberately disabled; project-scoped credentials and audio publication need a separate approved integration before production release.
- Edge transport checks AbortSignal before and after toFile, but does not interrupt the upstream call. The 60-second signal is not a hard transport deadline. Do not claim physical cancellation.
- Live paid ElevenLabs acceptance requires explicit approval and credentials.

Freeze scope: verified component/engine preview only, not production-ready full workspace. Do not merge main or modify V8.1. Final CI290 backup only after successful run and log review.
