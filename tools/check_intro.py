"""Test the three starter lessons against Vite or a single offline HTML file."""
import os
from pathlib import Path
import shutil
from playwright.sync_api import expect, sync_playwright

url = os.environ.get("LEMASE_URL", "http://localhost:3000/")
offline_file = os.getenv("OFFLINE_HTML")
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(offline=bool(offline_file))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    el = page.locator
    if offline_file:
        page.set_content(Path(offline_file).read_text())
    else:
        page.goto(url)
    expect(el(".intro-tile")).to_have_count(3)
    el(".chips button").last.click()
    el(".intro-strip a").click()
    expect(el(".intro-index .intro-tile")).to_have_count(3)
    for width in [320, 375, 501, 675, 741, 891, 1051, 1280]:
        page.set_viewport_size({"width": width, "height": 850})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
    for name, width, filename in [
        ("Arduino", 1366, "miltillash.ino"),
        ("Raspberry", 390, "harorat.py"),
        ("ESP32", 320, "hisoblagich.ino"),
    ]:
        page.set_viewport_size({"width": width, "height": 850})
        el("nav a[href='#intro']").click()
        el("input[type=search]").fill(name)
        expect(el(".intro-tile")).to_have_count(1)
        el(".intro-tile .save").click()
        el(".intro-tile h3 button").click()
        el(".guide-photo img").wait_for()
        assert el(".guide-photo img").evaluate("async img=>{await img.decode();return img.naturalWidth>=350}")
        expect(el(".marker")).to_have_count(4)
        if not offline_file:
            el(".guide-choice button").last.click()
            expect(el(".sensor-actions .primary")).to_be_disabled()
            for button in el(".pin-list button").all():
                button.click()
            el(".sensor-actions .primary").click()
            el(".sensor-value input").press("End")
            expect(el(".sensor-value output")).to_contain_text({"Arduino":"150 cm","Raspberry":"1500 lx","ESP32":"100 % RH"}[name])
            assert el(".sensor-pair img").last.evaluate("async img=>{await img.decode();return img.naturalWidth>250}")
            el(".sensor-card summary").click()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            el(".guide-choice button").first.click()
        for marker in el(".marker").all():
            marker.click()
            expect(el("figcaption h3")).to_contain_text(marker.get_attribute("title"))
        el(".guide-tools button").click()
        expect(el(".marker")).to_have_count(0)
        el(".guide-tools button").click()
        expect(el(".marker")).to_have_count(4)
        el(".intro-next .primary").click()
        expect(el(".intro-content li")).to_have_count(3)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        el(".intro-next .primary").click()
        el(".codebar").wait_for()
        if not offline_file:
            page.reload()
            el(".codebar").wait_for()
        with page.expect_download() as saved:
            el(".codebar a").click()
        assert saved.value.suggested_filename == filename
        code = saved.value.path().read_text()
        assert code == el("pre").inner_text()
        if filename.endswith(".py"):
            compile(code, filename, "exec")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        el(".intro-next .primary").click()
        if name == "ESP32":
            el(".experiment button").first.click()
            expect(el("output")).to_contain_text("1")
            el(".experiment button").last.click()
            expect(el("output")).to_contain_text("0")
        else:
            el(".experiment input").press("End")
            expect(el("output")).to_contain_text("1500" if name == "Arduino" else "80.0")
        el(".intro-next .primary").click()
        el(".intro-finish").wait_for()
        print(name, "verified", flush=True)
    for route in ["saved", "learn"]:
        el(f"nav a[href='#{route}']").click()
        expect(el(".intro-strip .intro-tile")).to_have_count(3)
        expect(el(".blank")).to_have_count(0)
    el(".intro-tile h3 button").first.click()
    el(".intro-finish button").click()
    expect(el(".intro-overline")).to_contain_text("1 / 4")
    browser.close()
assert not errors, errors
