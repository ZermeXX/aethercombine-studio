# Story Nexus Studio V9 — CI291 architecture audit and proposed Master Roadmap

Baseline: CI290 f8d6b8d8d77d9083f20367694279d16315c5b6cc, 123 tests passed. Sources: README.md, src/App.tsx, src/design-system/IsolatedProjectEditor.tsx, CI290 release audit, historical project handoff. This is a source-level inventory, not fresh acceptance of every module.

## Architecture
LegacyStudio remains default; isolated editor is opt-in via v9-project-preview=1. No automatic migration. Project-scoped IndexedDB, channel and format policies, native module adapters. Heavy rendering remains in aetherflow-render under V8.1 contract. Production dispatch remains gated.

## Module inventory
- Shell CI255 and Script CI270: automated checkpoints; manual visual acceptance pending.
- Voice CI290: stable engine/component preview; isolatedEditing blocks live generation and publication callback is no-op. Upstream cancellation/hard deadline and paid ElevenLabs acceptance open.
- Art: native editor, project image handoff to Cover A.
- Cover: project image persistence and release thumbnail callback.
- Montage: native draft hydrate/capture; empty external credentials and disabled external actions.
- Ambient: scoped settings/assets; authorized strict preflight only; live cloud acceptance deferred.
- Growth: project SEO state and title transfer to Cover.
- Shorts: project format exists; standalone editor pending.
- Connection Hub: proposed shared session credential boundary, not accepted implementation.

## Proposed order (requires user approval)
1. CI292 Connection Hub / project-scoped execution contract audit: session-only secrets, explicit authorization, project identity, asset publication, cancellation and stale-result guards. Do not enable external operations before tests.
2. Complete Voice workspace integration and cancellation acceptance without redesign; paid tests only with approval.
3. Nexus Art and Cover asset pipeline acceptance.
4. Nexus Montage timeline, voice asset and manifest integration.
5. Nexus Ambient and Growth functional acceptance; standalone Shorts.
6. Resume deferred 010.6.6 live strict preflight, OAuth/Rclone, golden baseline and end-to-end 720p then approved 4K acceptance.
7. Manual desktop/mobile visual and RU/EN/help audit, release review. No merge or deployment without approval.

CI291 documentation only; CI290 tested backup retained. No new runtime acceptance claimed. No main or renderer changes.
