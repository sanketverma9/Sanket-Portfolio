"""Browser-level design regression tests; screenshots optional."""
import base64
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
VIEWS = [(1440,900),(1024,768),(768,1024),(390,844),(320,568)]
def contrast(a,b):
    def lum(c):
        rgb = [int(x)/255 for x in c[4:-1].split(',')]
        v=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in rgb]
        return sum(x*y for x,y in zip(v,[.2126,.7152,.0722]))
    l1,l2=sorted([lum(a),lum(b)])
    return (l2+.05)/(l1+.05)

def open_page(browser,path,w,h):
    page=browser.new_page(viewport={"width":w,"height":h},reduced_motion="reduce")
    page.goto((ROOT/path).as_uri())
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.documentElement.scrollWidth")<=w,(path,w,"overflow")
    return page

def capture(page,key):
    if os.environ.get("DESIGN_PREVIEW")=="1":
        print("IMAGE_"+key+"="+base64.b64encode(page.screenshot(type="jpeg",quality=60)).decode(),flush=True)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"))
    for w,h in VIEWS:
        page=open_page(browser,"index.html",w,h)
        data=page.evaluate("""() => {
            const $=s=>document.querySelector(s), r=s=>$(s).getBoundingClientRect(), c=s=>getComputedStyle($(s));
            return {work:Math.round(r('.work-index').top),headline:Math.round(r('h1').height),
            height:document.documentElement.scrollHeight,fonts:[...document.fonts].map(f=>[f.family,f.status]),
            footer:[c('.footer-inner p a').color,c('.site-footer').backgroundColor],nav:[...document.querySelectorAll('.header-inner nav a')].map(e=>Math.round(e.getBoundingClientRect().height))};
        }""")
        assert all(x[1]=="loaded" for x in data["fonts"]),data
        assert page.get_by_role("heading",name="Sanket Verma",exact=True).count()==1
        assert len(data["fonts"])==2,data
        assert contrast(*data["footer"])>=4.5,data
        assert min(data["nav"])>=44,data
        if w==1440: assert data["work"]<880,data
        if w==390:
            assert page.locator('.hero-links a[href="chronicle/index.html"]').is_visible()
            assert page.locator(".hero-cta").bounding_box()["y"]<650,data
            assert page.locator(".system-modes button").first.bounding_box()["y"]<620,data
        assert page.locator(".work-index a .work-name").count()==3
        assert page.locator(".system-modes button:visible").count()==3
        assert "Sanket Verma" not in page.locator(".wordmark").inner_text()
        if w==1440:
            page.keyboard.press("Tab")
            page.keyboard.press("Tab")
            page.locator(".hero-cta").focus()
            colors=page.locator(".hero-cta").evaluate("(link) => [getComputedStyle(link).outlineColor,getComputedStyle(document.body).backgroundColor]")
            assert contrast(*colors)>=3,colors
        print("DESIGN",w,json.dumps(data),flush=True)
        if w in (1440,390): capture(page,"home-"+str(w))
        page.close()
    page=open_page(browser,"index.html",1440,900)
    project=page.locator(".work-index a").first
    preview=project.locator(".work-preview")
    project.hover()
    assert preview.evaluate("(e) => getComputedStyle(e).transform")=="none"
    page.emulate_media(reduced_motion="no-preference")
    page.wait_for_function("getComputedStyle(document.querySelector('.work-preview')).transform !== 'none'")
    if page.evaluate("CSS.supports('animation-timeline:scroll()') && CSS.supports('animation-range:0px 320px')"):
        page.evaluate("window.scrollTo({top:240,behavior:'instant'})")
        page.wait_for_function("""() => {
          const transform = getComputedStyle(document.querySelector('.hero h1')).transform;
          return transform !== 'none' && new DOMMatrixReadOnly(transform).m42 < -5;
        }""")
    page.close()
    for key,path,w,h in [("case-1440","work/finops/index.html",1440,900),("case-390","work/finops/index.html",390,844),("solutions-390","solutions/index.html",390,844),("brief-1440","brief/index.html",1440,900),("chronicle-1440","chronicle/index.html",1440,900)]:
        page=open_page(browser,path,w,h)
        print("PAGE",key,page.evaluate("document.documentElement.scrollHeight"),flush=True)
        if key.startswith("case-"):
            plate=page.locator(".engineering-plate")
            assert plate.locator("table tbody tr").count()==2
            assert plate.locator(".plate-verdict strong").inner_text()=="$0.00"
            assert plate.bounding_box()["y"]<h
        if key=="solutions-390":
            page.locator(".capability-disclosure > summary").click()
            first=page.locator(".technology-details").first
            assert first.get_attribute("open") is None
            first.locator("summary").click()
            assert first.locator("p").is_visible()
            first.locator("summary").click()
            page.locator('.domain-index a[href="#domain-9"]').click()
            assert page.locator("#domain-9").is_visible()
            page.goto((ROOT/path).as_uri())
            page.evaluate("window.scrollTo(0,0)")
        capture(page,key)
        page.close()
    for w,h in VIEWS:
        page=open_page(browser,"chronicle/index.html",w,h)
        assert page.locator(".library-grid a").count()==2
        assert page.locator(".cloud-lanes a").count()==4
        assert page.locator(".chronicle-mark").is_visible()
        data=page.evaluate("""() => ({
          width:document.documentElement.scrollWidth,
          height:document.documentElement.scrollHeight,
          nav:[...document.querySelectorAll('.mast-inner nav a')].map(e=>e.getBoundingClientRect().height),
          controls:[...document.querySelectorAll('.experiment-controls button')].map(e=>e.getBoundingClientRect().height),
          fonts:[...document.fonts].map(f=>[f.family,f.status]),
          opening:Math.round(document.querySelector('.opening').getBoundingClientRect().height)
        })""")
        assert min(data["nav"]+data["controls"])>=44,data
        assert all(x[1]=="loaded" for x in data["fonts"]),data
        assert page.locator("html").get_attribute("data-motion")=="off"
        print("CHRONICLE",w,json.dumps(data),flush=True)
        if w in (1440,390):
            capture(page,"chronicle-new-"+str(w))
            page.locator("#lab-fin").scroll_into_view_if_needed()
            capture(page,"chronicle-lab-"+str(w))
        page.close()
    if os.environ.get("DESIGN_PREVIEW")=="1":
        page=open_page(browser,"src/social-preview.html",1200,630)
        assert page.evaluate("document.documentElement.scrollHeight")==630
        print("SOCIAL_PREVIEW_PNG="+base64.b64encode(page.screenshot(type="png")).decode(),flush=True)
        page.close()
    browser.close()
print("Design regression checks passed.")
