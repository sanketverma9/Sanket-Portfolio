from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
root=Path(__file__).resolve().parent/'chronicle';src=(root/'index.html').read_text(encoding='utf-8');results=[]
def check(name,val,detail=None):
 results.append({'test':name,'passed':bool(val),'detail':detail}); print(('PASS' if val else 'FAIL'),name,detail or '',flush=True)
with sync_playwright() as p:
 executable=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE')
 b=p.chromium.launch(**({'executable_path': executable} if executable else {}))
 for w,h in [(1440,900),(1024,768),(768,1024),(390,844),(320,568)]:
  page=b.new_page(viewport={'width':w,'height':h});errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(src);page.wait_for_timeout(400)
  info=page.evaluate('''()=>({bodyWidth:document.body.scrollWidth,viewport:innerWidth,cta:document.querySelector('#hero-cta').getBoundingClientRect().bottom,headline:document.querySelector('h1').innerText,dups:[...document.querySelectorAll('[id]')].map(x=>x.id).filter((v,i,a)=>a.indexOf(v)!==i)})''')
  check(f'{w}px no overflow',info['bodyWidth']<=w,info);check(f'{w}px CTA visible',info['cta']<=h,round(info['cta']));check(f'{w}px unique IDs',not info['dups']);check(f'{w}px no runtime errors',not errs,errs)
  page.screenshot(path=str(root/f'review_{w}.png'))
  if w==320: check('320px timeline within viewport',page.locator('#film-scrub').evaluate('(e)=>e.getBoundingClientRect().bottom<=innerHeight'))
  page.locator('#hero-cta').click();page.wait_for_timeout(1000);check(f'{w}px professional overview reachable',page.locator('#impact').is_visible() and page.evaluate('location.hash')=='#impact')
  page.locator('.review-brief a[href="#case-finops"]').click();page.wait_for_timeout(100);check(f'{w}px brief opens FinOps case',page.locator('#case-dialog').evaluate('(d)=>d.open') and 'cost intelligence' in page.locator('#case-title').inner_text());check(f'{w}px dossier no overflow',page.locator('#case-dialog').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1'));page.locator('[data-close="case-dialog"]').click();
  if w==1440:
   page.locator('#impact').evaluate('(e)=>e.scrollIntoView({behavior:"instant"})');page.wait_for_timeout(250);page.screenshot(path=str(root/'review_overview.png'))
   ids=['finops','identity','itsm','toolkit','snapshot','delivery','sap','remedy','sso','dns','containers','data','aws']
   # use actual project array to avoid assuming IDs
   ids=json.JSONDecoder().raw_decode(src.split('const projects=')[1])[0]
   for project in ids:
    pid=project['id']; page.evaluate('(id)=>openCase(id)',pid); page.wait_for_timeout(30)
    check(f'case {pid}: opens and has complete architecture',page.locator('#case-title').inner_text()==project['title'] and page.locator('[data-stage]').count()==5)
    notes=[]
    for x in page.locator('[data-stage]').all():
     x.click();notes.append(page.locator('#flow-note').inner_text())
    check(f'case {pid}: distinct stage notes',len(set(notes))==5)
    page.locator('[data-close="case-dialog"]').click()
   # lab checks
   page.evaluate("document.querySelector('[data-open-lab=fin]')?.click()")
   page.locator('#fin-amortized').click();check('FinOps basis toggle',page.locator('#fin-amortized').get_attribute('aria-pressed')=='true')
   for scenario,word in [('duplicate','1 duplicate'),('missing','1 missing'),('offset','2 changed')]:
    page.locator('#fin-fault').select_option(scenario);page.locator('#fin-inject').click();check('FinOps '+scenario+' integrity fails',page.locator('#fin-integrity-state').inner_text()=='FAILED' and word in page.locator('#fin-integrity-detail').inner_text());
    if scenario=='offset':
     check('Offsetting errors: exact zero monetary variance', '$0.00' in page.locator('#fin-delta').inner_text());page.locator('[data-world=fin]').evaluate('(e)=>e.scrollIntoView({behavior:"instant"})');page.wait_for_timeout(400);check('Offsetting errors: visualization reports failed integrity',page.locator('[data-world=fin]').get_attribute('data-integrity')=='failed')
    page.locator('#fin-repair').click();check('FinOps '+scenario+' restore',page.locator('#fin-integrity-state').inner_text()=='MATCHED')
   print('fault controls',page.locator('#lab-fin select').evaluate_all('(es)=>es.map(e=>[e.id,[...e.options].map(o=>o.value)])'),flush=True)
   print('fault buttons',page.locator('#lab-fin button').evaluate_all('(es)=>es.map(e=>[e.id,e.innerText]).filter(e=>e[0])'),flush=True)
   page.locator('#plan').click();check('Identity requires review',page.locator('#id-state').inner_text()=='Review required');page.locator('#approve').click();check('Identity approval',page.locator('#id-state').inner_text()=='Approved');page.locator('#scope').select_option(index=1);check('Identity stale plan blocks',page.locator('#execute').is_disabled());page.locator('#role').select_option(index=2);page.locator('#plan').click();check('Identity Owner blocked',page.locator('#id-state').inner_text()=='Request blocked')
   for n,title in [(59,'Human triage'),(60,'Clarification required'),(84,'Clarification required'),(85,'Catalog route selected')]:
    page.locator('#confidence').evaluate('(e,n)=>{e.value=n;e.dispatchEvent(new Event("input"))}',n);page.locator('#route').click();check(f'ITSM threshold {n}',page.locator('#route-state').inner_text()==title)
   page.locator('#intent').select_option('unknown');page.locator('#route').click();check('ITSM unknown triage',page.locator('#route-state').inner_text()=='Human triage');check('desktop all interactions no errors',not errs,errs)
  page.close()
 page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(src);page.wait_for_timeout(400);check('reduced motion scrub disabled',page.locator('#film-scrub').is_disabled());check('reduced motion static canvas renders',page.locator('#storm-film').evaluate('(c)=>{let a=c.getContext("2d").getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data;return a[0]+a[1]+a[2]>30}'));check('reduced motion no runtime errors',not errs,errs);page.screenshot(path=str(root/'review_reduced_motion.png'));b.close()
(root/'validation.json').write_text(json.dumps({'passed':sum(x['passed'] for x in results),'total':len(results),'method':'Chromium Playwright set_content, no network; not a live-host test','checks':results},indent=2))
