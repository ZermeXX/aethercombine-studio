# Nexus Connection Hub V9 — CI292

Master Roadmap CI291 approved by user 2026-11-30. Baseline CI290 stable preview. Audit sources: googleDriveAuth.ts, aetherPersistence.ts, credentialSafety.ts, workspaceProjectContext.ts, VoiceStudioView.tsx, voice-provider.ts, server.ts.

## Existing boundaries
Google OAuth uses memory/sessionStorage; GitHub PAT and four ElevenLabs slots use sessionStorage. Gemini uses server environment; Cloudflare token is passed to server handler. Edge TTS uses server adapter. Do not migrate or read legacy credentials automatically in isolated mode. Existing storage is not an encrypted vault and is exposed to same-origin script. Preserve legacy contracts.

## Target architecture
Provider Registry: static allowlisted provider IDs, capabilities, auth kind, transport and billing classification; no secrets, arbitrary endpoint URLs or inferred availability. Separate configured, verified and unavailable states. Edge unofficial service, availability/terms not guaranteed.
Secure Credential Manager: memory-only new V9 credentials, explicit account selection and project grant, no serialization/logs/exports, no automatic fallback. Server environment secrets stay server-side. Expiry, revoke and account changes invalidate active operations. Browser memory is not protection from XSS. OAuth adapter migration separately reviewed.
Project Execution Context: extend existing ProjectScope rather than replace storage; bind workspace/project/revision, provider/account, operation ID and AbortSignal. Cancel on scope/account change; reject stale results; validate identity and revision atomically when publishing assets. Client checks are not server authorization. Transport cancellation must be verified separately; do not claim abort guarantees billing reversal.
UI: Connection overview, provider cards, account manager, diagnostics, usage, active requests; RU/EN, masked metadata only, explicit connection actions. No paid tests without approval. No automatic provider substitution or quota evasion.

## Implementation gates
CI292 design only; next implement pure registry and memory-only credential boundary plus scoped execution tests, then UI and adapters. Negative tests: wrong project/account, expiry, revocation, stale result, serialization, cancellation, missing authorization. Do not enable live workspace generation before acceptance. Main/V8.1 untouched.
