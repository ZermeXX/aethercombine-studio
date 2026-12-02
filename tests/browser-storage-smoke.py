from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context()
    page = context.new_page()
    markers = []
    page.on("console", lambda msg: markers.append(msg.text))
    page.goto("http://127.0.0.1:8765/")
    page.wait_for_function("document.body.textContent.includes('BROWSER_STORAGE_')", timeout=30000)
    result = page.locator("body").inner_text()
    print(result)
    assert result == "BROWSER_STORAGE_PASS", result
    for marker in ("CI319_ART_QUOTAS_BROWSER_PASS", "CI320_ART_REVISION_GUARD_PASS", "CI320_ART_COMPENSATION_BROWSER_PASS", "CI320_ART_PROVENANCE_SAFETY_BROWSER_PASS", "CI321_ART_LIFECYCLE_SNAPSHOT_BROWSER_PASS", "CI321_ART_BACKUP_BROWSER_PASS", "CI321_ART_RESTORE_BROWSER_PASS", "CI321_ART_RESTORE_QUOTA_BROWSER_PASS", "CI321_ART_ARCHIVE_DELETE_BROWSER_PASS", "CI321_ART_CRASH_RECOVERY_PASS", "CI321_ART_ID_HISTORY_RECOVERY_PASS", "CI321_ART_PREDELETE_RECOVERY_PASS", "CI321_PROJECT_ID_TOMBSTONE_PASS", "CI321_HISTORICAL_PROJECT_ID_PASS", "CI321_ART_CLEANUP_ABORT_PASS"):
        assert marker in markers, markers
        print(marker)
    # Two pages in the same browser context contend for the actual catalog lock.
    other = page.context.new_page()
    other.route("**/lock-fixture", lambda route: route.fulfill(status=200, content_type="text/html", body="<html><body>Lock fixture</body></html>"))
    other.goto("http://127.0.0.1:8765/lock-fixture")
    page.evaluate("""() => { window.lockHeld = false; window.lockTask = navigator.locks.request('nexus-art-catalog-write', async () => { window.lockHeld = true; await new Promise(resolve => { window.releaseCatalogLock = resolve; }); }); }""")
    page.wait_for_function("window.lockHeld === true")
    other.evaluate("""() => { window.lockEntered = false; window.lockTask = navigator.locks.request('nexus-art-catalog-write', () => { window.lockEntered = true; }); }""")
    other.wait_for_function("navigator.locks.query().then(s => s.pending.some(l => l.name === 'nexus-art-catalog-write'))")
    assert not other.evaluate("window.lockEntered")
    page.evaluate("window.releaseCatalogLock()")
    other.wait_for_function("window.lockEntered === true")
    print("CI321_ART_MULTITAB_LOCK_PASS")
    other.close()
    browser.close()
