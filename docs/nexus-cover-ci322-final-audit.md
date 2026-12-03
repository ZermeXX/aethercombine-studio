# CI322 evidence audit — 2026-12-03

Status: Freeze baseline VERIFIED; requested HEAD NOT RUN (not final acceptance).

- Freeze: `backup/v9-nexus-cover-freeze-ci322-2026-12-03` at `2651dc56a51a92eefb0c7cfb36e831b81c6894c3`.
- Regression #389: https://github.com/ZermeXX/story-nexus-studio/actions/runs/47176144712 ; both jobs success. Regression job 144502427382; live edge job 144502426525.
- Requested HEAD: `2ba99819b0e1d5ce8c2729485a9b6c86098f8e60`; GitHub Actions head_sha query returned zero runs. Changed file: tests/ci321-audit.py.
- All 53 unique required markers extracted from the requested HEAD audit script were matched as actual output lines in #389 regression log (30 Art, 23 Cover; zero missing). CI322_COVER_BADGE_PRO_RELOAD_PASS and CI322_FINAL_AUDIT_PASS present. This evidence belongs only to 2651dc5.
- Typecheck, static audit, unit step, build, browser acceptance, synthetic FFmpeg integration, live edge acceptance succeeded on #389.
- Workflow push trigger is main only; dispatch on feature/v9-workspace-isolation required for exact HEAD and live edge job. No dispatch action available in the direct connector. Do not advance Freeze or claim final PASS until exact SHA, both jobs and all 53 output markers verified.
- Existing backup refs untouched. Branch list reports protected=false; consider backup ref rules separately.

Audit-only branch; no runtime changes, no merge, no deployment.
