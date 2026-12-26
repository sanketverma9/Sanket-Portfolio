import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { studies } from './research.mjs';
import reconciliation from '../evidence/finops/reconcile.js';

const projects = JSON.parse(readFileSync(new URL('./projects.json', import.meta.url), 'utf8'));
const benchmark = JSON.parse(readFileSync(new URL('../evidence/finops/benchmark-results.json', import.meta.url), 'utf8'));
const homepage = 'https://sanketverma.online/';
const linkedIn = 'https://www.linkedin.com/in/sanket-verma-azure/';
const github = 'https://github.com/sanketverma9';
const featured = {
  finops: {
    title: 'Governed Azure cost reporting',
    status: 'Production · project-reported',
    summary: 'Designed and built a FinOps platform that gives finance and engineering reconciled actual and amortized spend.',
    result: '20.9 s → 7.0 s',
    resultLabel: 'One reported workflow',
    inspection: ['Reproduce the reconciliation check', 'evidence'],
  },
  itsm: {
    title: 'Making AI-driven decisions safe to automate',
    status: 'Architecture · prototype',
    summary: 'Designed catalog-constrained AI classification, deterministic routing and approval policies that abstain when information is incomplete.',
    result: 'Classify → constrain → abstain',
    resultLabel: 'Policy-controlled automation',
    inspection: ['Inspect the routing experiment', 'evidence'],
  },
  identity: {
    title: 'Approval controls for Azure access changes',
    status: 'Implemented · integration pending',
    summary: 'Built an access workflow that binds approval to an exact plan and checks it again before execution.',
    result: 'Plan → approve → verify',
    resultLabel: 'Separate execution identity',
    inspection: ['Test a stale access approval', 'evidence'],
  },
};
const labs = {
  finops: { anchor: 'lab-fin', label: 'Open the full FinOps lab' },
  identity: { anchor: 'lab-id', label: 'Try the access approval simulation' },
  itsm: { anchor: 'lab-ai', label: 'Try the service routing simulation' },
};
const roleHistory = [
  ['Nov 2025 – present', 'Cloud Engineer', 'Godrej Industries Group',
    'Designed and built reconciled FinOps reporting across business units and a reviewable access workflow. Contributed to shared Terraform delivery and investigated private connectivity and workload startup failures.'],
  ['Aug 2025 – Oct 2025', 'Security Engineer II', 'Kroll',
    'Assessed cloud and application security, reviewed Zero Trust controls, and recommended remediation.'],
  ['2022 – Aug 2025', 'Cloud Engineer → Senior Cloud Engineer', 'Intelegain Technologies',
    'Progressed from cloud intern to senior cloud engineer. Scoped client migrations, delivered Azure infrastructure, and mentored five engineers. Projects covered AWS-to-Azure IoT, private Azure data connectivity, and Microsoft 365 tenant migrations.'],
];
const technicalOrder = ['delivery', 'data', 'sap'];
const noteOrder = ['containers', 'sso', 'toolkit', 'snapshot', 'dns', 'remedy', 'aws'];
const moreOrder = [...technicalOrder, ...noteOrder];
const caseIds = ['finops', 'delivery', 'identity', 'itsm', 'toolkit', 'containers', 'data', 'sso', 'snapshot', 'dns', 'sap', 'remedy', 'aws'];
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const projectById = id => projects.find(project => project.id === id);
const caseFeatured = { finops: featured.finops, identity: featured.identity, delivery: {
    title: 'Federated Azure infrastructure delivery',
    status: 'Implementation · UAT reported',
    summary: 'Improved shared Terraform delivery with federated credentials and diagnosed private connectivity and startup failures in UAT.',
    result: 'OIDC + Terraform',
    resultLabel: 'Federated Azure deployments',
    inspection: ['Inspect the deployment architecture', 'architecture'],
  } };
const projectTitle = project => caseFeatured[project.id]?.title ?? project.title;
const caseFile = id => 'work/' + id + '/index.html';
const casePath = id => 'work/' + id + '/';
const arrow = '<span aria-hidden="true">↗</span>';

function header(prefix, overview) {
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="wordmark" href="${prefix}index.html" ${overview ? 'aria-current="page"' : ''}>
        <span class="monogram" aria-hidden="true">SV</span><span>Sanket Verma</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="${overview ? '' : prefix + 'index.html'}#work">Work</a>
        <a href="${overview ? '' : prefix + 'index.html'}#evidence">Evidence</a>
        <a href="${overview ? '' : prefix + 'index.html'}#experience">Experience</a>
        ${overview ? '<a href="solutions/index.html#engagements">Consulting</a>\n        ' : ''}<a href="#contact">Contact</a>
      </nav>
    </div>
  </header>`;
}

function footer(prefix) {
  return `<footer class="site-footer" id="contact">
    <div class="shell footer-inner">
      <div><h2>Get in touch</h2>
      <p>For cloud engineering roles, connect on LinkedIn. For project work, see my <a href="${prefix}solutions/index.html">Azure consulting engagements</a>.</p></div>
      <div class="footer-links">
        <a class="button primary" href="${linkedIn}">Connect on LinkedIn ${arrow}</a>
        <a href="${github}">GitHub ${arrow}</a>
      </div>
    </div>
    <div class="shell footer-meta">
      <span>Sanket Verma · The Engineering Chronicle</span>
      <a href="${prefix}chronicle/index.html">Cinematic edition and labs ${arrow}</a>
    </div>
  </footer>`;
}

const welcome = `<div id="welcome" hidden>
  <span class="welcome-signature" aria-hidden="true">Sanket Verma</span>
  <div class="welcome-line" aria-hidden="true"><span data-greeting dir="auto"></span></div>
  <button type="button">Skip intro <span aria-hidden="true">↘</span></button>
</div>
<script>
${readFileSync(new URL('./welcome.js', import.meta.url), 'utf8').trimEnd()}
</script>`;

function document({ title, description, path = '', prefix = '', page, scripts = [], schema }) {
  const overview = !path;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101412">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${homepage + path}">
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}assets/styles.css">
  <link rel="stylesheet" href="${prefix}assets/${overview ? 'portfolio.css' : 'research.css'}">
  <meta property="og:type" content="${overview ? 'profile' : 'article'}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${homepage + path}">
  <meta property="og:site_name" content="Sanket Verma · Engineering Portfolio">
  <meta name="twitter:card" content="summary_large_image">
  <meta property="og:image" content="${homepage}assets/social-card.png">
  <meta property="og:image:alt" content="Sanket Verma, Azure platform engineering, FinOps and cloud security">
  ${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
  ${scripts.map(src => `<script src="${prefix + src}" defer></script>`).join('\n  ')}
</head>
<body class="design-site${overview ? ' portfolio-home' : ''}">
${overview ? welcome + '\n' : ''}${header(prefix, overview)}
${page}
${footer(prefix)}
</body>
</html>
`;
}

function ledgerProof(prefix, expanded = false) {
  return `<div class="proof-panel" ${expanded ? '' : 'id="platform-proof"'} data-ledger-proof>
    <div class="proof-header">
      <p class="eyebrow">Azure FinOps · Synthetic experiment</p>
      <h3>Would you publish this ledger?</h3>
      <p data-proof-description>Two charges changed by equal and opposite amounts. The total still matches.</p>
    </div>
    <div class="proof-controls" role="group" aria-label="Ledger examples">
      <button type="button" data-example="offset" aria-pressed="true" hidden>Offset errors</button>
      <button type="button" data-example="duplicate" aria-pressed="false" hidden>Duplicate</button>
      <button type="button" data-example="match" aria-pressed="false" hidden>Clean ledger</button>
    </div>
    <div class="proof-readout" aria-live="polite" aria-atomic="true">
      <div><span>Monetary variance</span><strong data-variance>$0.00</strong></div>
      <div><span>Record integrity</span><strong data-proof-result data-matched="false">FAILED · 2 amounts changed</strong></div>
    </div>
    ${expanded ? '' : '<details class="proof-records"><summary>Compare the charge records</summary>'}
    <table class="proof-table">
      <caption class="sr-only">Example source and ingested charges</caption>
      <thead><tr><th scope="col">Charge ID</th><th scope="col">Source</th><th scope="col">Ingested</th></tr></thead>
      <tbody>
        <tr><th scope="row">AZ-101</th><td>$125.00</td><td data-observed="0" data-changed="true">$150.00</td></tr>
        <tr><th scope="row">AZ-102</th><td>$75.00</td><td data-observed="1" data-changed="true">$50.00</td></tr>
        <tr data-duplicate-row hidden><th scope="row">AZ-101 (copy)</th><td>—</td><td>$125.00</td></tr>
      </tbody>
      <tfoot><tr><th scope="row">Total</th><td>$200.00</td><td data-observed-total>$200.00</td></tr></tfoot>
    </table>
    ${expanded ? '' : `</details><a class="proof-link" href="${prefix + caseFile('finops')}#evidence">Inspect the method and source ${arrow}</a>`}
  </div>`;
}

const studyGraphics = {
  "finops": "<svg viewBox=\"0 0 320 94\" role=\"img\" aria-label=\"Matching totals hide mismatched records\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"><rect x=\"20\" y=\"15\" width=\"90\" height=\"62\" rx=\"5\"/><rect x=\"210\" y=\"15\" width=\"90\" height=\"62\" rx=\"5\"/><path d=\"M32 37h66M32 56h66M222 37h66M222 56h66M110 45h100\" stroke-dasharray=\"3 4\"/></g><g fill=\"currentColor\" font-size=\"10\" font-family=\"monospace\"><text x=\"31\" y=\"30\">SOURCE</text><text x=\"221\" y=\"30\">INGEST</text><text x=\"32\" y=\"50\">125 / 75</text><text x=\"222\" y=\"50\">150 / 50</text><text x=\"32\" y=\"69\">200</text><text x=\"222\" y=\"69\">200</text></g><circle cx=\"160\" cy=\"45\" r=\"16\" fill=\"#fdfcf8\" stroke=\"#a34c25\"/><path d=\"m154 39 12 12m0-12-12 12\" stroke=\"#a34c25\" stroke-width=\"2\"/></svg>",
  "itsm": "<svg viewBox=\"0 0 320 94\" role=\"img\" aria-label=\"Policy routes, clarifies or defers classifier proposals\"><g stroke=\"currentColor\" stroke-width=\"1.4\" fill=\"none\"><rect x=\"15\" y=\"31\" width=\"82\" height=\"32\" rx=\"5\"/><path d=\"M97 47h23m80 0h22m0-30v60m0-60h16m-16 30h16m-16 30h16M160 18l40 29-40 29-40-29z\"/><rect x=\"238\" y=\"5\" width=\"69\" height=\"24\" rx=\"4\"/><rect x=\"238\" y=\"35\" width=\"69\" height=\"24\" rx=\"4\"/><rect x=\"238\" y=\"65\" width=\"69\" height=\"24\" rx=\"4\"/></g><g fill=\"currentColor\" font-size=\"10\" font-family=\"monospace\" text-anchor=\"middle\"><text x=\"56\" y=\"51\">CLASSIFY</text><text x=\"160\" y=\"51\">POLICY</text><text x=\"272\" y=\"21\">ROUTE</text><text x=\"272\" y=\"51\">CLARIFY</text><text x=\"272\" y=\"81\">DEFER</text></g></svg>",
  "identity": "<svg viewBox=\"0 0 320 94\" role=\"img\" aria-label=\"Approved and current plans must match before execution\"><g stroke=\"currentColor\" stroke-width=\"1.4\" fill=\"none\"><rect x=\"12\" y=\"14\" width=\"88\" height=\"28\" rx=\"4\"/><rect x=\"12\" y=\"52\" width=\"88\" height=\"28\" rx=\"4\"/><path d=\"M100 28h24v19m-24 19h24V47h13m46 0h33M160 24l23 23-23 23-23-23z\"/><rect x=\"216\" y=\"31\" width=\"92\" height=\"32\" rx=\"4\"/></g><g fill=\"currentColor\" font-size=\"10\" font-family=\"monospace\" text-anchor=\"middle\"><text x=\"56\" y=\"32\">APPROVED</text><text x=\"56\" y=\"70\">CURRENT</text><text x=\"160\" y=\"51\">=</text><text x=\"262\" y=\"51\">EXECUTE</text></g></svg>"
};

function card(id) {
  const project = projectById(id);
  const item = featured[id];
  return `<article class="work-card" id="case-${id}">
    <div class="card-top"><p class="eyebrow">${escape(project.kind)}</p>
    <span class="status">${escape(item.status)}</span></div>
    <h3><a href="${caseFile(id)}" data-legacy-case>${escape(item.title)} ${arrow}</a></h3>
    <div class="study-visual">${studyGraphics[id]}</div>
    <p>${escape(item.summary)}</p>
    <div class="card-proof"><strong>${escape(item.result)}</strong><span>${escape(item.resultLabel)}</span></div>
    <a class="card-evidence" href="${caseFile(id)}#${item.inspection[1]}">${escape(item.inspection[0])} ${arrow}</a>
  </article>`;
}

function archiveRow(id) {
  const project = projectById(id);
  return `<li id="case-${id}"><a href="${caseFile(id)}" data-legacy-case>
    <div><strong>${escape(id === 'sap' ? 'Recovering safely from ambiguous API commits' : project.title)}</strong><span>${escape(id === 'sap' ? 'Durable uncertainty, verified receipts and safe replay across system boundaries.' : project.lead)}</span></div>
    <span class="status">${escape(id === 'sap' ? 'Mock prototype · tested reference' : project.status)}</span>${arrow}</a></li>`;
}

const homeDescription = 'Sanket Verma builds Azure platforms, cost reporting and access controls. Explore case studies on Terraform and OIDC, private connectivity, FinOps and Entra ID.';
const engineeringEvidence = `<section class="evidence-section" id="evidence" aria-labelledby="evidence-title">
    <div class="shell">
      <div class="section-title"><h2 id="evidence-title">Architecture and evidence</h2></div>
      <p class="evidence-intro">Inspect the method, run the reference experiment, and see where the evidence ends.</p>
          <ul class="evidence-paths">
            <li><a href="${caseFile('finops')}#benchmark"><strong>Can the ledger be trusted?</strong> ${arrow}<small>Run the synthetic benchmark and compare totals with record-level checks.</small></a></li>
            <li><a href="${caseFile('delivery')}#architecture"><strong>How does deployment authenticate?</strong> ${arrow}<small>Inspect OIDC federation, Terraform boundaries, and what was verified in UAT.</small></a></li>
            <li><a href="${caseFile('identity')}#evidence"><strong>What makes an approval valid?</strong> ${arrow}<small>Reproduce a stale approval and see why execution is denied.</small></a></li>
            <li><a href="chronicle/index.html#lab-network"><strong>Where does the private data path stop?</strong> ${arrow}<small>Change the DNS, transport, and data access probes.</small></a></li>
          </ul>
    </div>
  </section>`;

const career = `<section class="experience-band" id="experience" aria-labelledby="experience-title">
    <div class="shell experience-grid">
      <div><h2 id="experience-title">Experience</h2>
      <p>Enterprise Azure operations, cloud consulting, and security engineering since 2022.</p>
      <a class="text-link" href="brief/index.html#brief-career">Career brief ${arrow}</a></div>
      <ol class="experience-list">
        ${roleHistory.map(([dates, title, employer, summary]) => `<li>
          <p class="eyebrow">${escape(dates)}</p><div><h3>${escape(title)}</h3>
          <p class="company">${escape(employer)}</p><p>${escape(summary)}</p></div>
        </li>`).join('\n        ')}
      </ol>
    </div>
  </section>`;

const home = `<main id="main" tabindex="-1">
  <section class="hero-field" aria-labelledby="hero-title">
    <picture class="hero-art" aria-hidden="true">
      <source media="(max-width:680px)" srcset="assets/platform-hero-small.webp">
      <img src="assets/platform-hero.webp" alt="" width="1968" height="656" fetchpriority="high">
    </picture>
    <div class="shell hero">
      <div class="hero-copy">
        <p class="eyebrow hero-kicker">Sanket Verma · Cloud Engineer</p>
        <h1 id="hero-title">Azure platform<br> engineering<span>.</span></h1>
        <p class="hero-description">I build deployment, access and cost controls for enterprise Azure. My work spans Terraform, private networking, Entra ID and FinOps.</p>
        <p class="hero-context"><a href="#experience">Cloud engineering since 2022</a> · Cloud Engineer at Godrej Industries Group</p>
        <div class="actions">
          <a class="button primary" href="#work">Review my work <span aria-hidden="true">↓</span></a>
          <a class="button secondary" href="solutions/index.html#engagements">Discuss a project ${arrow}</a>
        </div>
        <div class="hero-links">
          <a class="hero-brief-link" href="brief/index.html">Professional brief ${arrow}</a>
          <a class="hero-brief-link" href="#review">Technical review <span aria-hidden="true">↓</span></a>
          <a class="hero-brief-link" href="chronicle/index.html">Chronicle ${arrow}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="shell selected" id="work" aria-labelledby="work-title">
    <div class="section-title"><h2 id="work-title">Selected engineering work</h2>
      <a class="text-link" href="#archive">Investigations &amp; field notes <span aria-hidden="true">↓</span></a></div>
    <div class="work-lead">
      ${card('finops')}
      ${ledgerProof('')}
    </div>
    <div class="related-work">${Object.keys(featured).filter(id => id !== 'finops').map(card).join('\n    ')}</div>
  </section>

  ${career}

  <section class="shell review-routes" id="review" aria-labelledby="review-title">
    <div class="section-title"><h2 id="review-title">Review by discipline</h2></div>
    <div class="route-grid">
      <article class="route-card">
        <p class="eyebrow">Platform &amp; architecture</p>
        <h3>Can delivery be repeatable and secure?</h3>
        <p>Federated deployment identity, Terraform boundaries, and private-network troubleshooting.</p>
        <a href="work/delivery/index.html#architecture">Inspect the architecture <span aria-hidden="true">↗</span></a>
        <a href="work/data/index.html#evidence">Run the private connectivity lab <span aria-hidden="true">↗</span></a>
      </article>
      <article class="route-card">
        <p class="eyebrow">Security &amp; identity</p>
        <h3>Can an approved change still be unsafe?</h3>
        <p>Plan-bound authorization, distinct execution identity, and stale-approval rejection.</p>
        <a href="work/identity/index.html#architecture">Review the trust boundary <span aria-hidden="true">↗</span></a>
        <a href="chronicle/index.html#lab-id">Try the approval lab <span aria-hidden="true">↗</span></a>
      </article>
      <article class="route-card">
        <p class="eyebrow">FinOps &amp; reliability</p>
        <h3>Can finance trust the numbers?</h3>
        <p>Separate cost bases, reconcile individual records, and publish a complete cache version.</p>
        <a href="work/finops/index.html#results">Read the reported findings <span aria-hidden="true">↗</span></a>
        <a href="work/finops/index.html#benchmark">Inspect the synthetic benchmark <span aria-hidden="true">↗</span></a>
      </article>
      <article class="route-card">
        <p class="eyebrow">AI &amp; automation</p>
        <h3>Where should automation stop?</h3>
        <p>Catalog-controlled service routing, confidence thresholds, and human escalation in a prototype.</p>
        <a href="work/itsm/index.html#architecture">Review the design <span aria-hidden="true">↗</span></a>
        <a href="chronicle/index.html#lab-ai">Try the routing lab <span aria-hidden="true">↗</span></a>
      </article>
    </div>
    <p class="evidence-note"><strong>How to read the evidence:</strong> production results are project-reported, UAT findings are not production measurements, and public labs use synthetic inputs. Case-study limitations explain what has not been independently verified.</p>
  </section>

  ${engineeringEvidence}

  <section class="shell archive" id="archive" aria-labelledby="archive-title">
    <div class="section-title">
      <h2 id="archive-title">Technical investigations</h2>
      <p>Implementation and diagnostic work with transferable engineering decisions.</p>
    </div>
    <ul class="archive-list">${technicalOrder.map(archiveRow).join('\n    ')}</ul>
    <details class="field-notes" id="field-notes">
      <summary>Engineering field notes <span class="status">7 supporting records</span></summary>
    <p class="archive-note">Operational references and exploratory work, separate from the selected studies.</p>
    <ul class="archive-list">${noteOrder.map(archiveRow).join('\n    ')}</ul>
    </details>
    <div class="chronicle-callout">
      <div><h3>The Engineering Chronicle</h3>
      <p>Five interactive labs, plus investigations into <a href="research/diagnosis/index.html">fault diagnosis</a> and distributed recovery.</p></div>
      <a class="button secondary" href="chronicle/index.html">Open the Chronicle ${arrow}</a>
    </div>
  </section>
</main>`;

function privatePathLab(chronicle = false) {
  return `<div class="${chronicle ? 'network-lab' : 'path-lab'}" data-path-lab>
      ${chronicle ? '' : '<p class="eyebrow">Interactive reference experiment</p>'}
      <div class="${chronicle ? 'field-row network-fields' : 'path-inputs'}">
        <label>Private DNS<select name="dns" disabled><option value="pass" selected>Expected private address</option><option value="fail">Unexpected or failed lookup</option><option value="unknown">Not measured</option></select></label>
        <label>Transport<select name="transport" disabled><option value="pass" selected>TCP connection succeeds</option><option value="fail">Connection fails</option><option value="unknown">Not measured</option></select></label>
        <label>Data authorization<select name="authorization" disabled><option value="pass">Operation allowed</option><option value="fail" selected>Operation denied</option><option value="unknown">Not measured</option></select></label>
      </div>
      <ol class="${chronicle ? 'trace' : 'path-stages'}" aria-label="Ordered evidence boundaries">
        <li data-stage="dns" data-state="pass"><span>Private DNS</span><strong>Pass</strong></li>
        <li data-stage="transport" data-state="pass"><span>Transport</span><strong>Pass</strong></li>
        <li data-stage="authorization" data-state="fail"><span>Data access</span><strong>Fail</strong></li>
      </ol>
      <p class="${chronicle ? 'result' : 'path-verdict'}" role="status" data-path-verdict>Blocked · Data authorization</p>
      <noscript><p>The example shows successful resolution and transport followed by denied data access. The controls require JavaScript.</p></noscript>
    </div>`;
}

const detailedEvidence = {
  sap: `<section class="case-block" id="evidence">
    <h2>Independent experiment: the ambiguous commit</h2>
    <p>A request can commit remotely and still time out before its caller receives a response. Retrying a non-idempotent operation could repeat an irreversible effect. This independently authored reference tests durable uncertainty across two separate SQLite databases, standing in for the local workflow journal and an external system.</p>
    <div class="artifact">
      <h3>Three invariants</h3>
      <ol class="architecture"><li><h3>Persist before sending</h3><p>Record the stable operation key, payload fingerprint and unknown state before attempting the side effect.</p></li><li><h3>Reconcile before guessing</h3><p>Only a matching remote receipt proves completion. A missing receipt does not prove that an in-flight request will never commit.</p></li><li><h3>Constrain replay</h3><p>Replay an uncertain operation only when the remote contract provides atomic idempotency for the same key and payload. Otherwise preserve uncertainty for investigation.</p></li></ol>
      <p>The tests exercise response loss after remote commit, interruption before local completion, conflicting payloads, missing and mismatched evidence, restart recovery, and 20 concurrent replay attempts against the idempotent reference adapter.</p>
      <pre tabindex="0" aria-label="Workflow test command"><code>python -m unittest -v test_workflow.py</code></pre>
      <div class="actions"><a class="button secondary" download href="../../evidence/workflow/workflow.py">Download implementation ↓</a><a class="button secondary" download href="../../evidence/workflow/test_workflow.py">Download tests ↓</a></div>
      <p class="small">Save both files together. Python standard library only; no SAP, cloud account, credentials or external side effects. The model stores fingerprints rather than production request payloads and assumes durable local storage, authoritative receipts and an explicit remote idempotency contract. It does not establish exactly-once behavior for SAP, Remedy or any other real API. Production adapters need separate authorization, retention, observability, reconciliation and recovery controls.</p>
    </div>
  </section>`,
  data: `<section class="case-block" id="evidence">
    <h2>Private-path fault isolation lab</h2>
    <p>Change the probe results to explore why a private DNS answer, successful TCP connection and authorized data operation are different evidence. This is a synthetic decision model, not a live Azure diagnostic.</p>
    ${privatePathLab()}
    <div class="artifact"><h3>Reproduce the model</h3><p>All 27 combinations of the three probe states are covered, plus malformed input. The model stops at the first failed or unmeasured boundary; later probes are not interpreted as proof of a working path.</p>
      <pre><code>node --test diagnose.test.js</code></pre>
      <div class="actions"><a class="button secondary" download href="../../evidence/network/diagnose.js">Download model ↓</a><a class="button secondary" download href="../../evidence/network/diagnose.test.js">Download tests ↓</a></div>
      <p class="small">Save both files together. Real Azure paths also depend on endpoint approval, TLS, service-specific firewall policy, credentials and runtime context. Consult <a href="https://learn.microsoft.com/en-us/troubleshoot/azure/private-link/troubleshoot-private-endpoint-connectivity-failure">Microsoft's private endpoint troubleshooting guide</a> for actual diagnostics. This model does not establish the cause or resolution of the original incident.</p>
    </div>
  </section>`,
  finops: `<section class="case-block" id="evidence">
    <h2>Reproduce the reconciliation check</h2>
    <p>Compare row IDs and integer cent amounts independently of the total. The same reference code runs both this example and the downloadable tests.</p>
    ${ledgerProof('../../', true)}
    <div class="artifact"><h3>Reference implementation</h3>
      <p>Run the example and its six tests with Node.js. They cover offsetting changes, duplicates, missing and unexpected records, signed amounts, invalid inputs, and order independence.</p>
      <pre><code>node reconcile.js
node --test reconcile.test.js</code></pre>
      <div class="actions">
        <a class="button secondary" download href="../../evidence/finops/reconcile.js">Download source <span aria-hidden="true">↓</span></a>
        <a class="button secondary" download href="../../evidence/finops/reconcile.test.js">Download tests <span aria-hidden="true">↓</span></a>
      </div>
      <p class="small">This independently written example uses two fictional charges. It verifies a reconciliation invariant. Production timings and coverage are reported separately below.</p>
    </div>
    <div class="artifact" id="benchmark">
      <h3>Reproducible synthetic benchmark</h3>
      <p>Two offsetting charge changes leave $0 variance. Record reconciliation detects both errors in every run.</p>
      <table class="research-table benchmark-table">
        <caption>Elapsed time per check in milliseconds. One sample run, with synthetic inputs.</caption>
        <thead><tr><th scope="col">Rows per ledger</th><th scope="col">Totals only<br>Median / p95</th><th scope="col">Record check<br>Median / p95</th></tr></thead>
        <tbody>${benchmark.results.map(row => `<tr><th scope="row">${row.recordsPerLedger.toLocaleString('en-US')}</th><td>${row.aggregate.medianMs.toFixed(3)} / ${row.aggregate.p95Ms.toFixed(3)}</td><td>${row.record.medianMs.toFixed(3)} / ${row.record.p95Ms.toFixed(3)}</td></tr>`).join('')}</tbody>
      </table>
      <details class="benchmark-method">
        <summary>Benchmark method and limits</summary>
        <p>${escape(benchmark.runtime)} · ${escape(benchmark.platform)} · ${benchmark.warmups} warm-ups and ${benchmark.repetitions} timed runs per size. Inputs are created before timing. Run order alternates. The 95th percentile uses the nearest rank, and timings include runtime and operating-system noise.</p>
        <p>This measures the trade-off between two checks on synthetic data. It does not reproduce the reported 20.9 s → 7.0 s production workflow.</p>
      </details>
      <pre><code>node benchmark.js</code></pre>
      <p class="small">Save the benchmark and reconciler in the same folder. Timings vary across machines.</p>
      <div class="actions">
        <a class="button secondary" download href="../../evidence/finops/benchmark.js">Download benchmark ↓</a>
        <a class="button secondary" download href="../../evidence/finops/benchmark-results.json">Download sample results ↓</a>
      </div>
    </div>
  </section>`,
  identity: `<section class="case-block" id="evidence">
    <h2>Walk through a stale approval</h2>
    <p>Generate a plan, approve it, change its scope, and attempt execution. The model refuses the stale request and shows the approved and current scopes side by side.</p>
    <a class="button secondary" href="../../chronicle/index.html#lab-id">Open the identity lab ${arrow}</a>
    <a class="text-link artifact-link" href="../../evidence/chronicle/models.test.js" download>Download the policy tests ↓</a>
    <p class="small">The lab models approval states with fictional resources. Production end-to-end validation and Remedy integration remain pending.</p>
  </section>`,
  itsm: `<section class="case-block" id="evidence">
    <h2>Test the routing policy</h2>
    <p>Move confidence across 60% and 85% and compare the outcomes: human triage, clarification, and catalog routing. The simulation exercises the policy rules with fictional requests.</p>
    <a class="button secondary" href="../../chronicle/index.html#lab-ai">Open the routing lab ${arrow}</a>
    <a class="text-link artifact-link" href="../../evidence/chronicle/models.test.js" download>Download the policy tests ↓</a>
    <p class="small">The thresholds illustrate the proposed design. A labeled request set and calibration are required to establish classification accuracy and routing coverage.</p>
  </section>`,
};

const decisionsAtAGlance = {
  finops: 'Reconcile the exported records before publishing costs. The public fixture shows two changed amounts that cancel out in the aggregate.',
  delivery: 'Federate the deployment identity and scope it to the Terraform environment. The available verification covers UAT.',
  identity: 'Bind approval to the exact role, scope and plan. The reference experiment shows why a changed plan must return for approval.',
  itsm: 'Constrain classifier proposals to approved catalog actions. The prototype defers requests that lack enough evidence to route.',
  data: 'Probe private DNS, transport and data authorization from the failing runtime. The public lab shows why each boundary needs its own evidence.',
  sap: 'Persist an uncertain operation and reconcile against a verified receipt before replay. The independent experiment tests response loss after commit.',
};

function engineeringPlate(project, headline, summaryLabel) {
  const isFinOps = project.id === 'finops';
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const ledger = isFinOps ? reconciliation.demonstration() : null;
  return `<figure class="engineering-plate">
    <figcaption class="eyebrow">${isFinOps ? 'Synthetic reconciliation fixture' : 'Logical architecture'}</figcaption>
    ${ledger ? `<div class="plate-ledger">
      <table>
        <thead><tr><th scope="col">Charge</th><th scope="col">Source</th><th scope="col">Ingested</th></tr></thead>
        <tbody>${ledger.source.map(({ id, cents }, i) => `<tr><th scope="row">${escape(id)}</th>
          <td>${money.format(cents / 100)}</td><td>${money.format(ledger.examples.offset[i].cents / 100)}</td></tr>`).join('')}</tbody>
      </table>
      <p class="plate-verdict"><strong>${money.format(reconciliation.reconcileLedger(ledger.source, ledger.examples.offset).varianceCents / 100)}</strong>
        <span>Aggregate variance</span><b>Record check failed</b></p>
    </div>` : `<ol class="plate-flow" role="list">${project.flow.map(step => `<li>${escape(step)}</li>`).join('')}</ol>`}
    <p class="plate-finding"><span>${isFinOps ? 'Project-reported · One cost reporting workflow' : escape(summaryLabel)}</span>
      <strong>${escape(headline)}</strong></p>
  </figure>`;
}

function caseStudy(project) {
  const { id, kind, role, sections, flow, stageNotes, decision, chips } = project;
  const study = studies[id];
  const item = caseFeatured[id];
  const title = study.title;
  const lab = labs[id];
  const headline = id === 'finops' ? item.result : project.proof;
  const summaryLabel = id === 'finops' ? 'One reported workflow in cross-business-unit cost reporting'
    : id === 'identity' ? 'Reported test coverage; production integration pending'
    : id === 'itsm' ? 'Design choice; prototype stage'
    : item?.resultLabel ?? 'Project scope';
  const result = sections.find(([key]) => key === 'Evidence & outcome')[1];
  const outcome = id === 'finops'
    ? 'Project records report that one workflow went from 20.9 to 7.0 seconds, a 66.5% reduction in elapsed time. They also report 71 backend tests and 26 live reconciliation checks. The records available for this portfolio do not specify the benchmark workload or sample size.'
    : id === 'identity'
      ? 'Project records report deployment to separate web and executor App Services and 257 Python plus 14 frontend tests. They describe SAML setup, app registrations, and GitHub OIDC credentials. An end-to-end production run and the Remedy integration remain unverified.'
      : id === 'itsm'
        ? 'The prototype design defines up to four approval stages, delegation, escalation, and auditing. Its targets are at least 90% classification accuracy, at least 80% routing without human triage, and around 1–1.5 seconds for the notification path. Those targets still need measurement.'
        : result;
  const idx = projects.indexOf(project);
  const other = id === 'finops' ? projectById('delivery') : projects[(idx + 1) % projects.length];
  return `<main id="main" tabindex="-1" class="case-page paper">
    <div class="shell">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html#work">Selected work</a>
        <span aria-hidden="true">/</span><a href="../../chronicle/index.html#systems">Engineering Chronicle</a>
        <span aria-hidden="true">/</span><span aria-current="page">${escape(kind)}</span></nav>
      <header class="paper-heading">
        <div class="case-introduction">
          <div>
            <p class="eyebrow">${escape(kind)} <span aria-hidden="true">/</span> ${escape(item?.status ?? project.status)}</p>
            <h1>${escape(title)}</h1>
            ${decisionsAtAGlance[id] ? `<p class="decision-summary">${escape(decisionsAtAGlance[id])}</p>` : ''}
          </div>
          <div class="case-credit"><p class="eyebrow">Sanket Verma · Contribution</p><p>${escape(role)}</p>
            <div class="paper-byline"><a href="#results">Findings ↓</a>
              ${detailedEvidence[id] ? '<a href="#evidence">Run the experiment ↓</a>' : '<a href="#architecture">Inspect the architecture ↓</a>'}</div>
          </div>
        </div>
        ${engineeringPlate(project, headline, summaryLabel)}
      </header>
    </div>
    <div class="shell case-layout">
      <div class="case-body">
        <section class="case-block paper-abstract" id="abstract">
          <h2>Abstract</h2><p>${escape(study.abstract)}</p>
          <dl class="research-question"><div><dt>Research question</dt><dd>${escape(study.question)}</dd></div></dl>
        </section>
        <section class="case-block" id="contribution">
          <h2>Problem and contribution</h2>
          <p>${escape(sections.find(([key]) => key === 'Problem')[1])}</p>
          <p><strong>My contribution.</strong> ${escape(role)}</p>
        </section>
        <section class="case-block" id="architecture">
          <h2>Method and architecture</h2>
          <p>${escape(sections.find(([key]) => key === 'Design & implementation')[1])}</p>
          <figure class="method-figure">${studyGraphics[id] ? '\n            <div class="case-visual">' + studyGraphics[id] + '</div>' : ''}
            <ol class="architecture">${flow.map((stage, i) => `<li><h3>${escape(stage)}</h3><p>${escape(stageNotes[i])}</p></li>`).join('\n          ')}</ol>
            <figcaption>Figure 1. Logical stages, ordered from input to verification.</figcaption>
          </figure>
          <div class="trade-off"><h3>Alternative and trade-off</h3><p>${escape(study.comparison)}</p><p>${escape(decision)}</p></div>
        </section>
        <section class="case-block" id="results">
          <h2>Findings</h2>
          <p class="paper-metric"><strong>${escape(headline)}</strong><span>${escape(summaryLabel)}</span></p>
          <p>${escape(outcome)}</p>
          ${study.fixtures ? `<table class="research-table">
            <caption>Table 1. Observations from the synthetic experiment</caption>
            <thead><tr><th scope="col">Scenario</th><th scope="col">Input or signal</th><th scope="col">Observed decision</th></tr></thead>
            <tbody>${study.fixtures.map(([name, signal, result]) => `<tr><th scope="row">${escape(name)}</th><td>${escape(signal)}</td><td>${escape(result)}</td></tr>`).join('')}</tbody>
          </table>` : ''}
        </section>
        ${detailedEvidence[id] ?? ''}
        <section class="case-block" id="limitations">
          <h2>Limitations and next validation</h2>
          <p>${escape(sections.find(([key]) => key === 'Validation boundary')[1])}</p>
          <p><strong>Next test.</strong> ${escape(study.next)}</p>
          ${lab && id === 'finops' ? `<a class="text-link" href="../../chronicle/index.html#${lab.anchor}">${lab.label} ${arrow}</a>` : ''}
        </section>
        ${study.reference ? `<section class="case-block" id="references"><h2>Technical reference</h2>
          <p>${escape(study.reference[0])}. <a href="${study.reference[2]}">${escape(study.reference[1])}</a>.</p>
          <p class="small">Implementation context. Project findings are reported separately above.</p></section>` : ''}
        <div class="next-case"><a href="../../index.html#archive">Browse all case studies</a>
          <a href="../../${caseFile(other.id)}">Next case · ${escape(projectTitle(other))} ${arrow}</a></div>
      </div>
      <aside class="case-side">
        <nav aria-label="On this page">
          <a href="#abstract">Abstract</a><a href="#contribution">Problem and contribution</a>
          <a href="#architecture">Method and architecture</a><a href="#results">Findings</a>
          ${detailedEvidence[id] ? '<a href="#evidence">Reproduce the experiment</a>' : ''}
          <a href="#limitations">Limitations</a>${study.reference ? '<a href="#references">Technical reference</a>' : ''}
        </nav>
        <div class="paper-tools"><p class="eyebrow">Technologies</p>
          <ul class="tech-list" aria-label="Technologies">${chips.map(chip => `<li>${escape(chip)}</li>`).join('')}</ul></div>
      </aside>
    </div>
  </main>`;
}

const root = new URL('../', import.meta.url);
function write(path, content) {
  const url = new URL(path, root);
  mkdirSync(new URL('.', url), { recursive: true });
  writeFileSync(url, content.replace(/[ \t]+$/gm, ''));
}

const proofScripts = ['evidence/finops/reconcile.js', 'assets/proof.js'];
const ids = [...Object.keys(featured), ...moreOrder];
if (ids.length !== projects.length || new Set(ids).size !== ids.length || ids.some(id => !projectById(id) || !studies[id])) {
  throw new Error('Homepage must link to every case study exactly once.');
}

write('index.html', document({
  title: 'Sanket Verma | Azure Platform Engineering, FinOps & Cloud Security',
  description: homeDescription,
  page: home,
  scripts: [...proofScripts, 'assets/legacy-links.js'],
  schema: {
    '@context': 'https://schema.org', '@type': 'ProfilePage', url: homepage,
    mainEntity: {
      '@type': 'Person', name: 'Sanket Verma', jobTitle: 'Cloud Engineer',
      url: homepage, sameAs: [linkedIn, github],
    },
  },
}));
for (const project of projects) {
  const path = casePath(project.id);
  write(caseFile(project.id), document({
    title: studies[project.id].title + ' | Sanket Verma',
    description: studies[project.id].abstract,
    path, prefix: '../../', page: caseStudy(project),
    scripts: project.id === 'finops' ? proofScripts : project.id === 'data' ? ['evidence/network/diagnose.js', 'assets/path-lab.js'] : [],
  }));
}
const embeddedSource = file => escape(readFileSync(new URL(file, root), 'utf8').trimEnd());
write('chronicle/index.html', readFileSync(new URL('chronicle.html', import.meta.url), 'utf8')
  .replace('%%CASE_IDS%%', caseIds.join(' '))
  .replace('%%PRIVATE_PATH%%', () => privatePathLab(true))
  .replace('%%PATH_SOURCE%%', () => embeddedSource('evidence/network/diagnose.js'))
  .replace('%%RECONCILE_SOURCE%%', () => embeddedSource('evidence/finops/reconcile.js'))
  .replaceAll('%%MODEL_SOURCE%%', () => embeddedSource('evidence/chronicle/models.js')));
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['', ...projects.map(({ id }) => casePath(id)), 'chronicle/', 'brief/', 'solutions/', 'research/diagnosis/'].map(path => '  <url><loc>' + homepage + path + '</loc></url>').join('\n') +
  '\n</urlset>\n');
console.log('Built the portfolio homepage, Chronicle, and ' + projects.length + ' case studies.');
