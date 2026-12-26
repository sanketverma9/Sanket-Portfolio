import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const projectData = JSON.parse(readFileSync(new URL('projects.json', import.meta.url), 'utf8'));
const casePaths = projectData.map(project => 'work/' + project.id + '/index.html');
const paths = ['index.html', 'chronicle/index.html', 'brief/index.html', 'solutions/index.html', 'research/diagnosis/index.html', ...casePaths];
const html = new Map(paths.map(path => [
  new URL(path, root).pathname,
  readFileSync(new URL(path, root), 'utf8'),
]));
const matches = (page, pattern) => [...page.matchAll(pattern)].map(match => match[1]);
let links = 0;

for (const path of paths) {
  const pageUrl = new URL(path, root);
  const page = html.get(pageUrl.pathname);
  const ids = matches(page, /\bid="([^"]+)"/g);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate IDs in ' + path);
  assert.equal((page.match(/<h1\b/g) ?? []).length, 1, 'Expected one H1 in ' + path);
  for (const link of matches(page, /\b(?:href|src)="([^"]+)"/g)) {
    if (/^[a-z]+:/i.test(link)) continue;
    const destination = new URL(link, pageUrl);
    assert.ok(destination.pathname.startsWith(root.pathname), path + ' links outside the site: ' + link);
    assert.ok(existsSync(fileURLToPath(destination)), path + ' has a broken link: ' + link);
    if (destination.hash && html.has(destination.pathname)) {
      const target = html.get(destination.pathname);
      const id = decodeURIComponent(destination.hash.slice(1));
      assert.ok(matches(target, /\bid="([^"]+)"/g).includes(id),
        path + ' has a broken anchor: ' + link);
    }
    links++;
  }
}

const homepage = html.get(new URL('index.html', root).pathname);
const linkedCases = matches(homepage, /href="(work\/[^"]+\/index\.html)" data-legacy-case/g);
assert.deepEqual([...linkedCases].sort(), [...casePaths].sort(), 'Homepage must link to every case study.');

const review = homepage.match(/<section class="shell review-routes"[\s\S]*?<\/section>/)?.[0];
assert.ok(review, 'Role-based review must be available without JavaScript.');
assert.equal((review.match(/class="route-card"/g) ?? []).length, 4);
for (const target of ['work/delivery/index.html#architecture','work/data/index.html#evidence','work/identity/index.html#architecture','chronicle/index.html#lab-id','work/finops/index.html#results','work/finops/index.html#benchmark','work/itsm/index.html#architecture','chronicle/index.html#lab-ai']) {
  assert.ok(review.includes('href="' + target + '"'), 'Missing review route: ' + target);
}
assert.ok(review.includes('production results are project-reported') && review.includes('synthetic inputs'));
assert.ok(homepage.includes('href="#review"'), 'Homepage needs a direct review entry point.');

assert.ok(homepage.includes('href="brief/index.html"'), 'Professional brief must be discoverable.');
const brief = html.get(new URL('brief/index.html', root).pathname);
assert.ok(brief.includes('rel="canonical" href="https://sanketverma.online/brief/"'));
assert.ok(brief.includes('project-reported') && brief.includes('integration pending'));
assert.ok(!/<script\b/i.test(brief), 'Professional brief must remain script-free.');
assert.ok(readFileSync(new URL('sitemap.xml', root), 'utf8').includes('https://sanketverma.online/brief/'));

const solutions = html.get(new URL('solutions/index.html', root).pathname);
assert.ok(homepage.includes('href="solutions/index.html"'), 'Solution areas must be discoverable.');
assert.equal((solutions.match(/class="route-card" id="domain-\d+"/g) ?? []).length, 14);
assert.ok(solutions.includes('not a completed client implementation'));
assert.ok(solutions.includes('not claims of production experience'));
assert.ok(readFileSync(new URL('sitemap.xml', root), 'utf8').includes('https://sanketverma.online/solutions/'));

assert.ok(!/Microsoft ecosystem and beyond|Microsoft Ecosystem Solutions/i.test(homepage + solutions + brief), 'Brand positioning must be vendor-independent.');
const workIndex = homepage.match(/<ul class="work-index"[\s\S]*?<\/ul>/)?.[0];
assert.ok(workIndex, 'Selected work needs a project index.');
assert.deepEqual(matches(workIndex, /id="case-([^"]+)"/g), ['finops','itsm','identity']);
assert.ok(homepage.includes('Engineering field notes') && homepage.includes('Technical investigations'));
assert.ok(homepage.includes('<details class="field-notes" id="field-notes">'));
assert.ok(homepage.includes('Recovering safely from ambiguous API commits'));

const workflowCase = html.get(new URL('work/sap/index.html', root).pathname);
assert.ok(workflowCase.includes('Independent experiment: the ambiguous commit'));
assert.ok(workflowCase.includes('evidence/workflow/workflow.py') && workflowCase.includes('evidence/workflow/test_workflow.py'));
assert.ok(workflowCase.includes('does not establish exactly-once behavior'));

assert.equal((workIndex.match(/class="work-preview"/g) ?? []).length,3);
assert.ok(homepage.includes('id="platform-proof"') && homepage.includes('href="solutions/index.html#engagements">Consulting</a>'));
assert.equal((solutions.match(/id="domain-\d+"/g) ?? []).length,14);
assert.equal((solutions.match(/class="technology-details"/g) ?? []).length,14);
for(const id of ['finops','itsm','identity']) assert.ok(html.get(new URL('work/'+id+'/index.html',root).pathname).includes('class="case-visual"'));

const fonts = ['assets/fonts/inter.woff2','assets/fonts/space-grotesk.woff2'];
const fontBytes = fonts.reduce((n,path) => { const b=readFileSync(new URL(path,root));assert.equal(b.subarray(0,4).toString(),'wOF2');return n+b.byteLength; },0);
assert.ok(fontBytes < 85000,'Combined local font budget exceeded');
console.log('Local variable fonts: ' + fontBytes + ' bytes.');

assert.ok(homepage.includes('Five interactive labs'));
assert.ok(homepage.includes('href="research/diagnosis/index.html"'));
assert.ok(brief.includes('five interactive labs'));
const canonicals = paths.map(path => html.get(new URL(path,root).pathname).match(/<link rel="canonical" href="([^"]+)"/)?.[1]);
assert.ok(canonicals.every(Boolean), 'Every public page must declare a canonical URL');
assert.equal(new Set(canonicals).size, paths.length);
const sitemap = readFileSync(new URL('sitemap.xml',root),'utf8');
for (const canonical of canonicals) assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'), 'Missing canonical in sitemap: '+canonical);

const critical = [
  'index.html', 'assets/styles.css', 'assets/portfolio.css', 'evidence/finops/reconcile.js',
  'evidence/network/diagnose.js', 'evidence/chronicle/models.js', 'assets/system-preview.js',
  'assets/proof.js', 'assets/legacy-links.js',
];
const rawBytes = critical.reduce((total, path) => total + readFileSync(new URL(path, root)).byteLength, 0);
assert.ok(rawBytes < 68_000, 'Homepage HTML + CSS + JS exceed 68 KB.');
for (const [name, budget] of [['platform-study.webp', 160_000], ['platform-study-small.webp', 85_000]]) {
  const image = readFileSync(new URL('assets/' + name, root));
  assert.equal(image.subarray(8, 12).toString(), 'WEBP', name + ' must be WebP');
  assert.ok(image.byteLength < budget, name + ' exceeds the image budget');
}

const preview = readFileSync(new URL('assets/social-card.png', root));
assert.equal(preview.readUInt32BE(16), 1200);
assert.equal(preview.readUInt32BE(20), 630);
const favicon = readFileSync(new URL('favicon.ico', root));
assert.equal(favicon.readUInt16LE(2), 1, 'Fallback must be an ICO icon');
assert.equal(favicon.readUInt16LE(4), 3, 'Fallback must include three tab sizes');
for (const [i, size] of [16, 32, 48].entries()) {
  const entry = 6 + i * 16;
  assert.equal(favicon[entry], size);
  assert.equal(favicon[entry + 1], size);
}
console.log(paths.length + ' pages, ' + links + ' local links/assets, ' + rawBytes + ' raw homepage bytes.');
