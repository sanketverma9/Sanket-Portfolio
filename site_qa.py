"""Audit all public HTML pages at three viewports, plus no-script and keyboard paths."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
PROJECTS = json.loads((ROOT/"src/projects.json").read_text())
PAGES = ["index.html", "solutions/index.html", "brief/index.html", "chronicle/index.html", "research/diagnosis/index.html"] + ["work/"+p["id"]+"/index.html" for p in PROJECTS]
VIEWS = [(320,568),(390,844),(1440,900)]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"))
    for w,h in VIEWS:
        page = browser.new_page(viewport={"width":w,"height":h}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        for path in PAGES:
            page.goto((ROOT/path).as_uri())
            page.evaluate("document.fonts.ready")
            assert page.locator("h1").count()==1,(path,w,"heading count")
            assert page.locator("main").count()==1,(path,w,"main landmark")
            assert page.evaluate("document.documentElement.lang")=="en",(path,w)
            assert page.evaluate("document.documentElement.scrollWidth")<=w,(path,w,"overflow")
            assert page.evaluate("Array.from(document.querySelectorAll('a[href]')).every(a=>a.textContent.trim()||a.getAttribute('aria-label')||a.querySelector('img[alt]'))"),(path,w,"unnamed link")
            assert page.evaluate("Array.from(document.querySelectorAll('svg[role=img]')).every(s=>s.getAttribute('aria-label')||s.querySelector('title'))"),(path,w,"unnamed SVG")
            page.keyboard.press("Tab")
            assert page.evaluate("document.activeElement.matches('a.skip')"),(path,w,"skip link is not first")
            page.keyboard.press("Enter")
            assert page.evaluate("document.activeElement.id")=="main",(path,w,"skip link did not focus main")
            assert not errors,(path,w,errors)
        print("WHOLE_SITE",w,len(PAGES),"pages passed",flush=True)
        page.close()
    page = browser.new_page(viewport={"width":390,"height":844},java_script_enabled=False)
    for path in PAGES:
        page.goto((ROOT/path).as_uri())
        assert page.locator("main h1").is_visible(),path
        assert page.evaluate("document.documentElement.scrollWidth")<=390,path
    print("NO_SCRIPT",len(PAGES),"pages readable",flush=True)
    page.close()
    page = browser.new_page(viewport={"width":390,"height":844},reduced_motion="reduce")
    page.goto((ROOT/"chronicle/index.html").as_uri())
    toggle=page.locator("#motion-control")
    assert toggle.get_attribute("aria-pressed")=="false"
    toggle.click()
    assert toggle.get_attribute("aria-pressed")=="true"
    toggle.click()
    assert toggle.get_attribute("aria-pressed")=="false"
    page.reload()
    assert toggle.get_attribute("aria-pressed")=="false"
    print("MOTION preference and control passed",flush=True)
    page.close()
    homepage=(ROOT/"index.html").as_uri()
    page=browser.new_page(reduced_motion="no-preference")
    page.add_init_script("""window.welcomeLanguages = [];
      new MutationObserver(records => {
        for (const record of records) {
          if (record.target.matches('[data-greeting]')) window.welcomeLanguages.push(record.target.lang);
        }
      }).observe(document, {subtree:true, attributes:true, attributeFilter:['lang']});""")
    page.goto(homepage)
    page.locator("#welcome").wait_for(state="detached")
    assert page.evaluate("welcomeLanguages")==["en","hi","es","fr","ar","ja","it"]
    page.evaluate("window.scrollTo(0, 400)")
    page.reload()
    page.locator("#welcome").wait_for(state="detached")
    assert page.evaluate("welcomeLanguages")==["en","hi","es","fr","ar","ja","it"]
    page.goto(homepage+"?return-visit")
    assert page.locator("#welcome").get_attribute("hidden") is not None
    page.close()
    page=browser.new_page(reduced_motion="no-preference")
    page.goto(homepage+"#work")
    assert page.locator("#welcome").get_attribute("hidden") is not None
    page.goto(homepage+"?intro-test", wait_until="domcontentloaded")
    page.keyboard.press("Tab")
    assert page.locator("#welcome").count()==0
    assert page.evaluate("document.activeElement.matches('a.skip')")
    page.close()
    print("Welcome on first visit and refresh, repeat navigation, deep links and keyboard skip passed",flush=True)
    browser.close()
