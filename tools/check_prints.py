"""Verify downloads against our licensed print archives, including offline mode."""

import json, os, shutil, sys
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

kits = json.loads(Path("src/prints.json").read_text())
url = os.getenv("LEMASE_URL", "http://localhost:3000/")
offline = "--offline" in sys.argv
errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
    )
    page = b.new_page(offline=offline)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(15000)
    if offline:
        page.set_content(Path(os.environ["OFFLINE_HTML"]).read_text())
    else:
        page.goto(url)
    loc = page.locator
    loc(".print-mini").first.wait_for()

    for i, key in enumerate(
        ["arm", "car", "bot", "drone", "weather", "tank", "light", "radar"]
    ):
        kit = kits[key]
        page.set_viewport_size({"width": 390 if i % 2 else 1366, "height": 855})
        if not offline:
            page.goto(url+"#home/"+key)
            loc("button.print-link").click()
        else:
            loc("article").filter(has=loc("img." + key)).locator(".print-mini").click()
        loc(".print-stage canvas").wait_for()
        assert loc(".print-list button:not(.all-stl)").count() == len(kit["files"])
        assert loc(".print-dialog").evaluate("d=>d.scrollWidth<=d.clientWidth")
        if os.getenv("CHECK_IMAGES") and i < 2:
            page.screenshot(path=os.environ["CHECK_IMAGES"] + "/print-" + key + ".png")
        with page.expect_download() as event:
            loc(".kit-download").click()
        original = Path("public/prints/" + key + ".zip")
        assert event.value.path().read_bytes() == original.read_bytes()
        with ZipFile(original) as zip:
            assert "LICENSE.txt" in zip.namelist()
            assert kit["source"] in zip.read("Lemase.txt").decode()
            for j, part in enumerate(kit["files"]):
                loc(".print-list button:not(.all-stl)").nth(j).click()
                assert loc(".print-size strong").inner_text() == part["label"]
                with page.expect_download() as event:
                    loc(".single-download").click()
                assert event.value.path().read_bytes() == zip.read(part["name"])
                assert event.value.suggested_filename == part["name"]
        loc(".print-dialog .icon").click()
        print(key, "verified", len(kit["files"]), "files", flush=True)
        if offline and i == 1:
            break
    if not offline:
        page.set_viewport_size({"width": 1300, "height": 900})
        page.goto(url + "#home/car")
        loc(".print-link").click()
        loc(".print-stage canvas").wait_for()
        page.keyboard.press("Escape")
        loc(".viewer canvas").wait_for()
        if os.getenv("CHECK_IMAGES"):
            page.screenshot(path=os.environ["CHECK_IMAGES"] + "/lesson.png")
    b.close()
assert not errors, errors
