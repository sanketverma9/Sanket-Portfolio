"""Independent browser-engine smoke checks; automated accessibility findings are reported, not waived."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
PAGES=["index.html","solutions/index.html","brief/index.html","chronicle/index.html","research/diagnosis/index.html"]+["work/"+x["id"]+"/index.html" for x in json.loads((ROOT/"src/projects.json").read_text())]
with sync_playwright() as p:
 for engine in (p.firefox,p.webkit):
  browser=engine.launch()
  for w,h in [(390,844),(1440,900)]:
   page=browser.new_page(viewport={"width":w,"height":h},reduced_motion="reduce")
   errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   for path in PAGES:
    page.goto((ROOT/path).as_uri());page.evaluate("document.fonts.ready")
    assert page.locator("h1").is_visible(),(engine.name,path,w)
    assert page.evaluate("document.documentElement.scrollWidth")<=w,(engine.name,path,w,"overflow")
    assert not errors,(engine.name,path,w,errors)
   page.goto((ROOT/"research/diagnosis/index.html").as_uri())
   page.select_option('[name="catalog"]','healthy')
   page.select_option('[name="bound"]','1')
   assert page.locator("#hypotheses li").all_text_contents()==["gateway"]
   page.goto((ROOT/"chronicle/index.html").as_uri())
   page.locator('[data-ledger="clean"]').click()
   assert page.locator("#ledger-verdict").inner_text()=="Verified"
   print("CROSS_BROWSER",engine.name,w,len(PAGES),"pages passed",flush=True)
   page.close()
  browser.close()
 browser=p.chromium.launch()
 page=browser.new_page(viewport={"width":390,"height":844},reduced_motion="reduce")
 axe=ROOT/"node_modules/axe-core/axe.min.js"
 findings=[]
 for path in PAGES:
  page.goto((ROOT/path).as_uri());page.evaluate("document.fonts.ready")
  page.add_script_tag(path=axe)
  result=page.evaluate("""async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})""")
  for v in result["violations"]:
   findings.append({"page":path,"id":v["id"],"impact":v["impact"],"targets":[n["target"] for n in v["nodes"]]})
 print("AXE_FINDINGS",json.dumps(findings),flush=True)
 assert not findings, findings
 page.close();browser.close()
