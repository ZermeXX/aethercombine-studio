import os
from playwright.sync_api import sync_playwright, expect
base="http://127.0.0.1:3186"
with sync_playwright() as p:
    browser=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    page=browser.new_page()
    page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base+"/") else r.abort())
    page.goto(base+"/studio.html")
    def connect():
        page.locator("#voice_engine_select").select_option("edgetts")
        page.get_by_label("Edge TTS access token").fill(os.environ["EDGE_TTS_ACCESS_TOKEN"])
        page.get_by_role("button",name="Подключить Edge",exact=True).click()
        expect(page.get_by_text("Каталог подключён",exact=True)).to_be_visible(timeout=60000)
        page.get_by_label("Search voices").fill("en-US-AriaNeural")
        voice=page.get_by_text("en-US-AriaNeural",exact=True)
        expect(voice).to_be_visible(timeout=15000)
        voice.click()
        return voice
    voice=connect()
    page.get_by_role("button",name="Прослушать демо",exact=False).click()
    expect(page.get_by_role("region",name="Original voice preview player")).to_be_visible(timeout=90000)
    page.get_by_role("button",name="Stop",exact=True).click()
    page.get_by_label("Nexus Voice narration script").fill("History preserves remarkable discoveries.")
    generate=page.get_by_role("button",name="Сгенерировать master_voiceover.mp3",exact=False)
    endpoint=base+"/api/tts/edge/synthesize"
    page.route(endpoint,lambda r:r.fulfill(status=503,body="fixture error"))
    generate.click()
    expect(generate).to_be_enabled(timeout=15000)
    expect(page.get_by_label("Test publications")).to_be_empty()
    page.unroute(endpoint)
    generate.click()
    expect(page.get_by_label("Test publications")).to_have_text("A:master_voiceover.mp3",timeout=90000)
    pending=[]
    page.route(endpoint,lambda r:pending.append(r))
    generate.click()
    expect(page.get_by_role("button",name="Остановить генерацию")).to_be_visible()
    page.wait_for_timeout(500)
    assert pending, "No active synthesis request"
    page.get_by_role("button",name="Остановить генерацию").click()
    expect(generate).to_be_enabled(timeout=15000)
    expect(page.get_by_label("Test publications")).to_have_text("A:master_voiceover.mp3")
    for route in pending:
        route.abort()
    pending.clear()
    generate.click()
    page.wait_for_timeout(500)
    assert pending, "No active request before project switch"
    page.get_by_role("button",name="Switch test project").click()
    expect(page.get_by_label("Nexus Voice narration script")).to_have_value("")
    expect(page.get_by_label("Test publications")).to_have_text("A:master_voiceover.mp3")
    expect(page.get_by_label("Nexus Voice generated audio")).to_have_count(0)
    for route in pending:
        route.abort()
    page.unroute_all(behavior="wait")
    print("CI289_STUDIO_UI_PASS")
    browser.close()
