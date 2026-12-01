# CI320 — Visual Asset Lifecycle & Integrity
Approved 2026-12-01. Baseline CI319 / regression #330, f7ac6a404029e48022508860264c377ad280777c.
## Audit
AssetStore uses separate nexus-art-assets-v1/catalogs, transactional quotas and caller-supplied project scope. VisualAsset has optional dimensions/thumbnail, no digest or lineage. ArtDocument freezes source and geometry/effects snapshots; no persistent asset identity. ProjectStorage uses aether_studio_v9, hashes outside transactions and checks ownership; voice publication also checks revision and authorization. Project backup v1 excludes the separate Art catalog. No cross-database atomicity is available.
## Implementation sequence
1. Add versioned immutable metadata and SHA-256 helpers, original and derivative constructors, duplicate ID and lineage validation. Preserve legacy records and quota semantics.
2. Integrate verified metadata into real import and explicit derivative save; validate stored digests, parent ownership, deletion policy and revision conflicts. No implicit migration or overwriting original bytes.
3. Add bilingual inspector, provenance (unknown by default), browser acceptance, and document backup compatibility. ProjectStorage modifications require separate approval; no claims of atomic registry/catalog updates.
## Acceptance
Metadata, immutable original, derivative lineage, integrity, revision guard, storage compatibility, provenance/localization/lifecycle browser tests. Retain all CI319 markers and Live Edge. Verify both freeze refs. No AI provider calls, protected module edits, merge or deployment.

## Compensation boundary
After derivative commit, re-read project and source authorization; on failure remove only the matching newly written derivative. This is best-effort compensation, not atomic across databases: another tab can observe the write before confirmation, a crash can interrupt cleanup, and project changes after confirmation remain possible. Full isolation requires a shared transaction or a protocol honored by all writers; protected ProjectStorage is unchanged.

## Provenance hardening
Provenance is a user-supplied snapshot copied from the live original when a derivative is created; subsequent edits do not propagate. URLs must be absolute HTTP(S), without credentials or whitespace. Metadata writes check registry revision before and after commit, and conditionally restore previous provenance on conflict. Compensation remains best effort and cannot distinguish identical concurrent writes (ABA); no cross-database atomicity or crash recovery is claimed. Metadata V2 identity and dimensions remain in the asset envelope and catalog key; backup v1 excludes this catalog. Inspector contextual help is inline, not yet integrated into global Smart Help.
