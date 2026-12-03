"""Static regression guard; not a proof against arbitrary dynamic IndexedDB writes."""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALLOWED = {"src/utils/projectStorage.ts", "src/utils/legacyMigration.ts"}
MARKERS = """
CI315_ART_HISTORY_PASS
CI316_ART_MEMORY_PASS
CI313_ART_MASK_HISTORY_PASS
CI319_ART_HEADER_PASS
CI319_ART_HEADER_FORMATS_PASS
CI314_ART_DOCUMENT_PASS
CI319_ART_EXPORT_REVISION_PASS
CI317_ART_LIBRARY_PASS
CI318_ART_LIBRARY_SAFETY_PASS
CI320_ART_METADATA_PASS
CI320_ART_IMMUTABLE_ORIGINAL_PASS
CI320_ART_DERIVATIVE_LINEAGE_PASS
CI320_ART_INTEGRITY_PASS
CI319_ART_QUOTAS_BROWSER_PASS
CI320_ART_REVISION_GUARD_PASS
CI320_ART_COMPENSATION_BROWSER_PASS
CI320_ART_PROVENANCE_SAFETY_BROWSER_PASS
CI321_ART_LIFECYCLE_SNAPSHOT_BROWSER_PASS
CI321_ART_BACKUP_BROWSER_PASS
CI321_ART_RESTORE_BROWSER_PASS
CI321_ART_RESTORE_QUOTA_BROWSER_PASS
CI321_ART_ARCHIVE_DELETE_BROWSER_PASS
CI321_ART_CRASH_RECOVERY_PASS
CI321_ART_ID_HISTORY_RECOVERY_PASS
CI321_ART_PREDELETE_RECOVERY_PASS
CI321_PROJECT_ID_TOMBSTONE_PASS
CI321_ART_CLEANUP_ABORT_PASS
CI321_ART_MULTITAB_LOCK_PASS
CI319_ART_EXPORT_RACE_BROWSER_PASS
CI320_ART_LIFECYCLE_BROWSER_PASS
""".split()
COVER_MARKERS = ["CI322_COVER_DECODE_INVALIDATION_PASS", "CI322_COVER_BLOB_LIFECYCLE_PASS", "CI322_COVER_EXPORT_LIMIT_PASS", "CI322_COVER_EXPORT_UNMOUNT_PASS", "CI322_COVER_HEADER_BROWSER_PASS", "CI322_COVER_SLOT_CARDS_BROWSER_PASS", "CI322_COVER_RESPONSIVE_PREVIEW_PASS", "CI322_COVER_EXPORT_PANEL_PASS", "CI322_COVER_LOCAL_SOURCES_PASS", "CI322_COVER_LOCAL_GALLERY_PASS", "CI322_COVER_TYPOGRAPHY_ISOLATION_PASS", "CI322_COVER_TYPOGRAPHY_RELOAD_PASS", "CI322_COVER_VIDEO_KEYFRAME_PASS", "CI322_COVER_STYLE_LAB_PASS", "CI322_COVER_BADGE_FILL_ISOLATION_PASS", "CI322_COVER_INDIVIDUAL_BADGE_ISOLATION_PASS", "CI322_COVER_BADGE_ICONS_PASS", "CI322_COVER_ICON_CUSTOMIZATION_PASS", "CI322_COVER_BADGE_PRO_ISOLATION_PASS", "CI322_COVER_BADGE_FILL_RELOAD_PASS", "CI322_COVER_INDIVIDUAL_BADGE_RELOAD_PASS", "CI322_COVER_ICON_CUSTOMIZATION_RELOAD_PASS", "CI322_COVER_BADGE_PRO_RELOAD_PASS"]
MARKERS += COVER_MARKERS
PHASE1_MARKERS = ['CI323_SUBTITLE_CONTENT_PASS', 'CI323_SRT_TIMING_PASS']
MARKERS += PHASE1_MARKERS
PHASE2_MARKERS = ['CI323_SRT_BROWSER_IMPORT_EXPORT_PASS', 'CI323_SRT_BROWSER_RELOAD_ISOLATION_PASS', 'CI323_STORYBOARD_ESCAPE_PASS', 'CI323_STORYBOARD_SCOPE_PASS', 'CI323_ASYNC_LIFECYCLE_PASS']
MARKERS += PHASE2_MARKERS
PHASE2_BROWSER_MARKERS = ['CI323_STORYBOARD_XSS_CSP_BROWSER_PASS', 'CI323_STORYBOARD_UUID_RELOAD_BROWSER_PASS', 'CI323_SCENARIO_RACE_BROWSER_PASS', 'CI323_AUDIO_RACE_BROWSER_PASS']
MARKERS += PHASE2_BROWSER_MARKERS
PHASE3_MARKERS = ['CI323_MANIFEST_ASSET_PREFLIGHT_PASS', 'CI323_IMPORT_VALIDATION_PASS', 'CI323_UTF8_DISPATCH_PASS', 'CI323_RENDER_LOCAL_LIFECYCLE_PASS']
MARKERS += PHASE3_MARKERS
PHASE3_REMOTE_MARKERS = ['CI323_RENDER_IDENTITY_PASS', 'CI323_REMOTE_PREFLIGHT_CONTRACT_PASS', 'CI323_REAL_MEDIA_PREFLIGHT_PASS', 'CI323_NARRATIVE_FFMPEG_PASS']
MARKERS += PHASE3_REMOTE_MARKERS
PHASE3_CLOUD_MARKERS = ['CI323_CLOUD_EXACT_CANCEL_BROWSER_PASS', 'CI323_CLOUD_PROJECT_SCOPE_BROWSER_PASS']
MARKERS += PHASE3_CLOUD_MARKERS
PHASE3_SCOPE_MARKERS = ['CI323_CLOUD_TRACKING_SCOPE_PASS', 'CI323_DRIVE_SCOPE_AUTH_PASS', 'CI323_CLOUD_RECOVERY_BROWSER_PASS']
MARKERS += PHASE3_SCOPE_MARKERS
PHASE3_SECURITY_MARKERS = ['CI323_CLOUD_DRIVE_DENIED_BROWSER_PASS', 'CI323_CLOUD_DRIVE_UUID_TAMPER_BROWSER_PASS', 'CI323_CLOUD_DELAYED_API_BROWSER_PASS']
MARKERS += PHASE3_SECURITY_MARKERS

OLD = re.compile(r"""open\s*\(\s*['"]nexus-art-assets-v1['"]\s*,\s*[12]\s*\)""")
WRITE = re.compile(r"""(?:objectStore\s*\(\s*['"]projects['"]\s*\)|\bprojects)\s*\.\s*(?:add|put|delete|clear)\s*\(""")
def violations(path, source):
    errors = []
    for match in OLD.finditer(source):
        line = source[source.rfind("\n", 0, match.start())+1:source.find("\n", match.end()) if source.find("\n", match.end()) >= 0 else len(source)]
        # Only the existing v1 migration fixture may deliberately open an old schema.
        if path == "tests/browser-storage-smoke.ts" and match.group().endswith(",1)") and "legacyAsset" in line and "legacyKey" in line and "onupgradeneeded" in line:
            continue
        errors.append(path + ": obsolete Art schema")
    if path.startswith("src/") and path not in ALLOWED and WRITE.search(source):
        errors.append(path + ": direct projects mutation")
    return errors

def missing(log):
    observed = {line.strip().split()[0] for line in log.splitlines() if line.strip()}
    return sorted(set(MARKERS) - observed)

def self_test():
    assert len(MARKERS) == len(set(MARKERS)) == 80
    assert violations("src/x.ts", "indexedDB.open('nexus-art-assets-v1', 2)")
    assert not violations("tests/browser-storage-smoke.ts", "indexedDB.open('nexus-art-assets-v1',1); onupgradeneeded; legacyAsset; legacyKey")
    assert violations("tests/browser-storage-smoke.ts", "indexedDB.open('nexus-art-assets-v1',2)")
    assert not violations("src/x.ts", "indexedDB.open('nexus-art-assets-v1', 3)")
    assert violations("src/x.ts", "tx.objectStore('projects').add(p)")
    assert not violations("src/utils/projectStorage.ts", "projects.add(p)")
    assert not missing("\n".join(MARKERS))
    assert missing("\n".join(MARKERS[1:])) == [MARKERS[0]]
    assert missing("echo " + MARKERS[0])
    for marker in MARKERS:
        assert missing("\n".join(m for m in MARKERS if m != marker)) == [marker]
    assert set(COVER_MARKERS).issubset(missing("\n".join(m for m in MARKERS if m not in COVER_MARKERS)))

def main():
    self_test()
    errors = []
    paths = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
    for path in paths:
        if path.startswith(("src/", "tests/")) and Path(path).suffix in {".ts", ".tsx", ".js", ".jsx", ".py"} and path != "tests/ci321-audit.py":
            errors.extend(violations(path, (ROOT / path).read_text(encoding="utf-8")))
    if len(sys.argv) > 1:
        errors.extend("missing marker: " + m for m in missing("\n".join(Path(p).read_text() for p in sys.argv[1:])))
    if errors:
        raise SystemExit("\n".join(errors))
    print("CI321_FINAL_AUDIT_PASS" if len(sys.argv) > 1 else "CI321_STATIC_AUDIT_PASS")
    if len(sys.argv) > 1:
        print("CI322_FINAL_AUDIT_PASS")
        print("CI323_PHASE1_FINAL_AUDIT_PASS")
        print("CI323_PHASE2_FINAL_AUDIT_PASS")
        print("CI323_PHASE3_INITIAL_AUDIT_PASS")

if __name__ == "__main__":
    main()
