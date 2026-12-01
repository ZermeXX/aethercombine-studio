# CI308 — Nexus Art Functional Baseline & Premium UI Specification
2026-12-01. CI307 approved. Preserve CI305 freeze; no production source changes.

## Baseline inventory and coverage
| Capability | Existing implementation | CI308 coverage |
|---|---|---|
| Import | image/* file input, source canvas | existing invalid MIME and stored image reload tests |
| Geometry | dimensions, aspect lock, presets, contain/cover, pan/zoom | canvas presence; detailed geometry pending |
| Transform | +/-90 degrees, horizontal/vertical flip | H flip twice and rotation round trip controls exercised; pixel equivalence pending |
| Masks | auto segmentation, contiguous/global wand, tolerance, feather, undo | inventory only; synthetic alpha fixtures required |
| Effects | color correction, warmth, sharpen | inventory only; pixel fixtures required |
| Safe zones | preview overlay, center/reset | inventory only; verify absent from export |
| Export | PNG/JPEG/WebP/SVG, optimized YouTube, quality/background | new actual PNG signature/dimensions and WebP container signature; JPEG/SVG/optimization pending |
| Timeline | editable events, styles, fonts, transparent SVG/PNG, overlay | inventory only; escaping and alpha tests pending |
| Cover A | flattened art and A atomic save | existing browser acceptance retained |
| Persistence | stored flattened art | existing reload test; editable document recovery not implemented |

New marker CI308_ART_FUNCTIONAL_BASELINE_PASS in existing browser-ui-isolation.py, already invoked by Studio Regression. No new dependency or workflow change. Tests not yet executed; #304 required. No claim of full pixel-level acceptance.

## Target component boundaries
- ArtWorkspace: layout, project identity, dirty state, command dispatch, lifecycle.
- ArtHeader: project label, source dimensions, dirty indicator, explicit save/export, help.
- ArtToolRail: Import, Geometry, Transform, Mask, Effects, Timeline, Export; future Library and AI tabs only when functional.
- ArtCanvasViewport: canvas, pan/zoom, pointer mapping, safe-zone overlay; no persistence or network.
- ArtInspector: typed controls for active tool; existing ranges and defaults preserved.
- ArtHistory: bounded undo/redo commands, later non-destructive document model.
- ArtExportPanel: format/quality/backdrop/size, actual output feedback.
- ArtAssetDock: project-scoped library adapter, future stage; no global fallback.
- ArtTimelinePanel: existing timeline renderer, text and style controls.
- Processing engine: pure geometry/pixel functions and browser canvas adapter, extracted incrementally after fixture tests.
- Persistence/provider adapters: existing isolated editor callbacks initially; future revision-guarded visual service and Hub only.

## Premium workspace specification
Desktop >=1280: header, tool rail, central canvas, inspector, collapsible asset dock. Tablet 768–1279: collapsible inspector and rail. Mobile <768: single column canvas with tool tabs and expandable inspector; no horizontal document overflow at 320px. Keep canvas usable without hiding existing controls. Use studio tokens, existing typography, consistent buttons, visible focus, keyboard access and 44px primary touch targets. RU/EN dictionary for labels, help, errors; preserve legacy text until corresponding tests migrate. Smart Help contextual per tool, no external request. Explicit distinction between download, save to project and apply to Cover A. Show unsaved state honestly; no simulated persistence, no fake AI/library controls. Confirm destructive reset and discard when editable document lifecycle exists. Keep source dimensions and export dimensions distinct. Preserve mask and timeline tools, SVG modes, WebP and YouTube optimization.

## Migration gates
First verify #304, then incremental UI-only changes with old callbacks intact. Add deterministic synthetic pixel tests before processing extraction. No provider credentials, schema changes, renderer dispatch, paid calls or legacy edits in CI308. CI305 backup untouched. Full functional coverage and visual acceptance remain pending.
