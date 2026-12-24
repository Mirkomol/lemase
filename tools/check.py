"""Run against a local Vite instance with Python Playwright and Chromium."""

from playwright.sync_api import sync_playwright, expect
import os
import shutil

url = os.environ.get("LEMASE_URL", "http://localhost:3000/")
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
    )
    page = browser.new_page(viewport={"width": 1366, "height": 880})
    page.set_default_timeout(12000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    el = page.locator

    def click(selector):
        el(selector).first.click()

    el(".card").first.wait_for()
    assert el(".card").count() == 18
    click(".rail-nav button:last-child")
    expect(el(".rail-nav input")).to_have_value("1")
    el(".project-track").press("Home")
    expect(el(".rail-nav input")).to_have_value("0")
    click(".card .save")
    click('a[href="#saved"]')
    assert el(".card").count() == 1
    click(".brand")
    click(".chips button:nth-child(3)")
    assert el(".card").count() == 5
    click(".filter-btn")
    click(".filter label")
    click(".filter .primary")
    assert el(".card").count() == 3
    click(".brand")
    el("input[type=search]").fill("HC-SR04")
    assert el(".card").count() == 4
    el("input[type=search]").fill("")
    click(".hero .see3d")
    el("dialog .tools").wait_for()
    click("dialog .viewer .see3d:not(.badge)")
    page.keyboard.press("Escape")
    el("input[type=search]").fill("Aqlli robot mashina")
    click(".card:has(img.car) h3 button")
    el(".tools").wait_for()
    click(".tools button")
    assert el(".large").count()
    page.keyboard.press("Escape")
    click(".step-buttons .primary")
    page.reload()
    el(".step-select").wait_for()
    assert el(".step-select").inner_text().startswith("2 /")
    click(".tabs button:nth-child(3)")
    click(".pin:nth-of-type(4)")
    click(".wire:last-child")
    assert el(".notice strong").inner_text().startswith("BO1")
    if os.getenv("CHECK_IMAGES"):
        page.screenshot(
            path=os.getenv("CHECK_IMAGES") + "/schematic.png", full_page=True
        )
    print("Filters, bookmarks, viewer, progress and circuit passed", flush=True)
    for j, project in enumerate(
        ["drone", "arm", "tank", "weather", "bot", "radar", "light", "car"]
    ):
        page.set_viewport_size({"width": 390 if j % 2 else 1280, "height": 855})
        page.goto(url + "#home/" + project)
        el(".tools").wait_for()
        assert el(".mount canvas").is_visible()
        click(".tabs button:nth-child(2)")
        click(".part")
        click(".viewer .see3d:not(.badge)")
        click(".tabs button:nth-child(4)")
        assert len(el("pre").inner_text()) > 100
        click(".tabs button:nth-child(3)")
        assert el(".pin").count() >= el(".wire").count()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print(project, "passed", flush=True)
    click(".tabs button")
    click(".step-select")
    click(".steplist button:last-child")
    click(".step-buttons .primary")
    assert el(".content .blank").is_visible()
    click('a[href="#learn"]')
    assert el(".card").count() == 8
    for width in (320, 375, 390, 540, 680, 768, 900, 1051, 1180, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
    browser.close()
assert not errors, errors
print("All checks passed")
