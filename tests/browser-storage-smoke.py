from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    markers = []
    page.on("console", lambda msg: markers.append(msg.text))
    page.goto("http://127.0.0.1:8765/")
    page.wait_for_function("document.body.textContent.includes('BROWSER_STORAGE_')", timeout=30000)
    result = page.locator("body").inner_text()
    print(result)
    assert result == "BROWSER_STORAGE_PASS", result
    for marker in ("CI319_ART_QUOTAS_BROWSER_PASS", "CI320_ART_REVISION_GUARD_PASS", "CI320_ART_COMPENSATION_BROWSER_PASS", "CI320_ART_PROVENANCE_SAFETY_BROWSER_PASS", "CI321_ART_LIFECYCLE_SNAPSHOT_BROWSER_PASS", "CI321_ART_BACKUP_BROWSER_PASS", "CI321_ART_RESTORE_BROWSER_PASS", "CI321_ART_RESTORE_QUOTA_BROWSER_PASS", "CI321_ART_ARCHIVE_DELETE_BROWSER_PASS", "CI321_ART_CRASH_RECOVERY_PASS", "CI321_ART_ID_HISTORY_RECOVERY_PASS", "CI321_ART_PREDELETE_RECOVERY_PASS", "CI321_PROJECT_ID_TOMBSTONE_PASS"):
        assert marker in markers, markers
        print(marker)
    browser.close()
