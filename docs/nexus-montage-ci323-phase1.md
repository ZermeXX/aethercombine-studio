# CI323 Phase 1 — subtitle integrity

Base: 2ba99819b0e1d5ce8c2729485a9b6c86098f8e60. Separate development branch; no Freeze changes.

Remove fabricated translation fallback; generate only original text, skip empty cues, preserve exact imported SRT text and timestamps, validate timing and size, stop language changes from regenerating content. TXT import is disabled because it has no timings; real translation is deliberately not implemented. Existing stored subtitles are not automatically rewritten; review them manually. New tests cover source text and SRT preservation/validation. Browser and full Regression acceptance pending; no new Freeze.

## Regression gate
55 unique required markers (53 existing + CI323_SUBTITLE_CONTENT_PASS and CI323_SRT_TIMING_PASS); missing any marker fails the gate. Automatic push and manual dispatch on the Phase 1 branch run both regression and live Edge jobs, with isolated preview artifact. UTF-8 file decoding explicitly preserves BOM and rejects invalid encoding. Static review only; browser integration, existing saved subtitle validation and manifest export validation remain follow-up work. No new Freeze until exact SHA passes.

## Browser acceptance extension
Independent Chromium context, local fixtures only: real SRT import, BOM/CRLF byte-exact download, irregular timestamps, all language selectors, malformed timing rejection, full JSON manifest subtitle fields, save/reload, two projects in Histoviva and one in The Whisker Trio. Two diagnostic browser markers are printed only after assertions. Existing 55 mandatory markers unchanged; browser suite failure independently fails Regression. Pending execution on new commit; no Freeze created.
