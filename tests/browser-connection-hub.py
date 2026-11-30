from playwright.sync_api import sync_playwright, expect
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":390,"height":844})
    base="http://127.0.0.1:8765/aethercombine-studio/"
    page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    page.goto(base+"?v9-project-preview=1")
    page.get_by_role("button",name="Open isolated project editor",exact=True).click()
    toggle=page.get_by_role("button",name="Connection Hub",exact=True).or_(page.get_by_role("button",name="Центр подключений",exact=True))
    toggle.click()
    panel=page.get_by_role("region",name="Nexus Connection Hub")
    key=panel.get_by_label("Connection credential")
    expect(key).to_have_attribute("type","password")
    sentinel="fixture-secret-ci294-not-real"
    requests=[]
    page.on("request",lambda r:requests.append(r.url+" "+(r.post_data or "")))
    key.fill(sentinel)
    panel.get_by_role("button",name="Add session account").or_(panel.get_by_role("button",name="Добавить сессионный аккаунт")).click()
    expect(key).to_have_value("")
    expect(panel.get_by_role("button",name="Revoke account 1")).to_be_visible()
    assert sentinel not in page.content()
    assert sentinel not in page.evaluate("JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)])")
    assert not any(sentinel in r for r in requests)
    toggle.click()
    toggle.click()
    expect(panel.get_by_role("button",name="Revoke account 1")).to_have_count(0)
    print("CI294_CONNECTION_HUB_BROWSER_PASS")
    browser.close()
