# CI323 Phase 1 — subtitle integrity

Base: 2ba99819b0e1d5ce8c2729485a9b6c86098f8e60. Separate development branch; no Freeze changes.

Remove fabricated translation fallback; generate only original text, skip empty cues, preserve exact imported SRT text and timestamps, validate timing and size, stop language changes from regenerating content. TXT import is disabled because it has no timings; real translation is deliberately not implemented. Existing stored subtitles are not automatically rewritten; review them manually. New tests cover source text and SRT preservation/validation. Browser and full Regression acceptance pending; no new Freeze.
