"""Controlled HTTP performance smoke test; not a production CWV assessment."""
import functools
import json
import os
import threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"))
        for path in ["/", "/chronicle/", "/solutions/", "/research/diagnosis/"]:
            context = browser.new_context(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True,reduced_motion="reduce")
            page = context.new_page()
            client = context.new_cdp_session(page)
            client.send("Network.enable")
            client.send("Network.setCacheDisabled", {"cacheDisabled":True})
            client.send("Network.emulateNetworkConditions", {"offline":False,"latency":100,"downloadThroughput":200000,"uploadThroughput":93750,"connectionType":"cellular4g"})
            client.send("Emulation.setCPUThrottlingRate", {"rate":4})
            external=[]
            page.on("request",lambda request: external.append(request.url) if not request.url.startswith(base+"/") and not request.url.startswith("data:") else None)
            page.add_init_script("""window.metrics={lcp:0,cls:0};let session=0,first=0,last=0;
              new PerformanceObserver(list=>{for(const e of list.getEntries())window.metrics.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
              new PerformanceObserver(list=>{for(const e of list.getEntries()){if(e.hadRecentInput)continue;if(!first||e.startTime-last>1000||e.startTime-first>5000){session=0;first=e.startTime}session+=e.value;last=e.startTime;window.metrics.cls=Math.max(window.metrics.cls,session)}}).observe({type:'layout-shift',buffered:true});""")
            page.goto(base+path,wait_until="load")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(1500)
            result=page.evaluate("""()=>({...window.metrics,bytes:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].reduce((n,e)=>n+e.transferSize,0)})""")
            print("HTTP_PERFORMANCE",path,json.dumps(result),flush=True)
            assert not external, (path,external)
            assert 0 < result["lcp"] <= 5000, (path,result)
            assert result["cls"] <= .1, (path,result)
            assert result["bytes"] <= 600000,(path,result)
            context.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
