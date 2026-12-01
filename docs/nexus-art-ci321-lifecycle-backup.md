# CI321 — Asset lifecycle and backup compatibility

Baseline: CI320 Freeze 31e13310ddeccd9eb03fdd938664529caee349e8, Regression #345.

## Scope and findings
Art catalogs and used IDs are in a separate IndexedDB database. Project Storage V1 export/import does not include them. Project deletion does not atomically remove Art catalogs. Web Locks serialize Art writes but do not make registry and Art transactions atomic across crashes.

## First increment
Read-only lifecycleSnapshot checks current ownership, archive state and revision before and after reading under the Art write lock. It verifies existing V2 asset digests; legacy records remain unverified. Browser acceptance covers archived snapshots, stale revisions and cross-workspace denial. Existing list and clear semantics remain unchanged for compatibility; this is not a universal read-access guard.

## Next increments
Design bounded standalone Art backup with explicit source identity, binary checksums, lineage, provenance, used-ID history and validation before publication. Reject cross-workspace import, stale destination and malformed data; define explicit restore policy. Audit deleted catalog cleanup and crash recovery before destructive operations. Integrated project backup and atomic registry changes require separate approval for protected Project Storage. No provider, Cover, Montage or Connection Hub changes.
