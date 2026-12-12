import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { studies } from './research.mjs';

const projects = JSON.parse(readFileSync(new URL('./projects.json', import.meta.url), 'utf8'));
const benchmark = JSON.parse(readFileSync(new URL('../evidence/finops/benchmark-results.json', import.meta.url), 'utf8'));
const homepage = 'https://sanketverma.online/';
const linkedIn = 'https://www.linkedin.com/in/sanket-verma-azure/';
const github = 'https://github.com/sanketverma9';
const featured = {
  finops: {
    title: 'Azure cost reconciliation at scale',
    status: 'Production · project-reported',
    summary: 'Built a FinOps platform for 60+ Azure subscriptions across seven business units.',
    result: '20.9 s → 7.0 s',
    resultLabel: 'One reported workflow',
    inspection: ['Reproduce the reconciliation check', 'evidence'],
    overview: 'I built an Azure cost platform to give finance and engineering a consistent view of spend across 60+ subscriptions and seven business units. Scheduled exports and a versioned cache replaced live cost queries in the dashboard path.',
    why: 'The team gained a common way to review actual and amortized spend, allocate costs by business unit, and investigate differences against source records.',
  },
  delivery: {
    title: 'Repeatable Azure infrastructure delivery',
    status: 'Implementation · UAT reported',
    summary: 'Improved shared Terraform delivery and diagnosed private network and container startup issues.',
    result: 'OIDC + Terraform',
    resultLabel: 'Federated Azure deployments',
    inspection: ['Inspect the deployment architecture', 'architecture'],
    overview: 'I contributed to shared Terraform and GitHub Actions delivery patterns for Azure workloads. My work included UAT provisioning, workload identity federation, private endpoints, and troubleshooting DNS and container startup.',
    why: 'Federated CI uses short-lived Azure credentials. Reusable modules and explicit health checks make infrastructure changes easier to review and diagnose.',
  },
  identity: {
    title: 'Reviewable access and identity changes',
    status: 'Implemented · integration pending',
    summary: 'Built an access workflow that binds approval to an exact plan and checks it again before execution.',
    result: 'Plan → approve → verify',
    resultLabel: 'Separate execution identity',
    inspection: ['Test a stale access approval', 'evidence'],
    overview: 'I built the request, planning, and execution components for an Azure and Entra access workflow. Approval applies to a scoped plan. Before a separate executor acts, it checks that the plan and target are still valid.',
    why: 'An approval can become stale as soon as the request or environment changes. Binding approval to a plan and rechecking before execution makes the decision auditable.',
  },
};
const labs = {
  finops: { anchor: 'lab-fin', label: 'Open the full FinOps lab' },
  identity: { anchor: 'lab-id', label: 'Try the access approval simulation' },
  itsm: { anchor: 'lab-ai', label: 'Try the service routing simulation' },
};
const roleHistory = [
  ['Nov 2025 – present', 'Cloud Engineer', 'Godrej Industries Group',
    'Enterprise Azure engineering across 60+ subscriptions and seven business units. Work spans FinOps, identity governance, infrastructure automation, and application platforms.'],
  ['Aug 2025 – Oct 2025', 'Security Engineer II', 'Kroll',
    'Assessed cloud and application security, reviewed Zero Trust controls, and recommended remediation.'],
  ['2022 – Aug 2025', 'Cloud Engineer → Senior Cloud Engineer', 'Intelegain Technologies',
    'Worked on cloud modernization and automation for a portfolio of 30+ clients and mentored five engineers.'],
];
const moreOrder = ['itsm', 'toolkit', 'containers', 'data', 'sso', 'snapshot', 'dns', 'sap', 'remedy', 'aws'];
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const projectById = id => projects.find(project => project.id === id);
const projectTitle = project => featured[project.id]?.title ?? project.title;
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
        <a href="#contact">Contact</a>
      </nav>
    </div>
  </header>`;
}

function footer(prefix) {
  return `<footer class="site-footer" id="contact">
    <div class="shell footer-inner">
      <div><h2>Let’s talk Azure.</h2>
      <p>For roles in cloud architecture, platform engineering, or identity and FinOps, reach me on LinkedIn.</p></div>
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

function document({ title, description, path = '', prefix = '', page, scripts = [], schema }) {
  const overview = !path;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f5f4ef">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${homepage + path}">
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}assets/styles.css">${overview ? '' : `\n  <link rel="stylesheet" href="${prefix}assets/research.css">`}
  <meta property="og:type" content="${overview ? 'profile' : 'article'}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${homepage + path}">
  <meta property="og:site_name" content="Sanket Verma · Engineering Portfolio">
  <meta name="twitter:card" content="summary_large_image">
  <meta property="og:image" content="${homepage}assets/social-card.png">
  <meta property="og:image:alt" content="Sanket Verma, Azure cloud and platform engineer">
  ${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
  ${scripts.map(src => `<script src="${prefix + src}" defer></script>`).join('\n  ')}
</head>
<body>
${header(prefix, overview)}
${page}
${footer(prefix)}
</body>
</html>
`;
}

function ledgerProof(prefix, expanded = false) {
  const proofHeading = expanded ? 'h3' : 'h2';
  return `<div class="proof-panel" data-ledger-proof>
    <div class="proof-header">
      <p class="eyebrow">FinOps · Synthetic ledger</p>
      <${proofHeading}>When $0 variance still fails</${proofHeading}>
      <p data-proof-description>Two amounts changed in opposite directions. The total still matches.</p>
    </div>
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
    <div class="proof-readout" aria-live="polite" aria-atomic="true">
      <div><span>Monetary variance</span><strong data-variance>$0.00</strong></div>
      <div><span>Record integrity</span><strong data-proof-result data-matched="false">FAILED · 2 amounts changed</strong></div>
    </div>
    <div class="proof-controls" role="group" aria-label="Ledger examples">
      <button type="button" data-example="offset" aria-pressed="true" hidden>Offsetting changes</button>
      <button type="button" data-example="duplicate" aria-pressed="false" hidden>Duplicate charge</button>
      <button type="button" data-example="match" aria-pressed="false" hidden>Clean ledger</button>
    </div>
    ${expanded ? '' : `<a class="proof-link" href="${prefix + caseFile('finops')}#evidence">Inspect the method and source ${arrow}</a>`}
  </div>`;
}

function card(id) {
  const project = projectById(id);
  const item = featured[id];
  return `<article class="work-card" id="case-${id}">
    <div class="card-top"><p class="eyebrow">${escape(project.kind)}</p>
    <span class="status">${escape(item.status)}</span></div>
    <h3><a href="${caseFile(id)}" data-legacy-case>${escape(item.title)} ${arrow}</a></h3>
    <p>${escape(item.summary)}</p>
    <div class="card-proof"><strong>${escape(item.result)}</strong><span>${escape(item.resultLabel)}</span></div>
    <a class="card-evidence" href="${caseFile(id)}#${item.inspection[1]}">${escape(item.inspection[0])} ${arrow}</a>
  </article>`;
}

function archiveRow(id) {
  const project = projectById(id);
  return `<li id="case-${id}"><a href="${caseFile(id)}" data-legacy-case>
    <div><strong>${escape(project.title)}</strong><span>${escape(project.lead)}</span></div>
    <span class="status">${escape(project.status)}</span>${arrow}</a></li>`;
}

const homeDescription = 'Sanket Verma builds secure Azure platforms, repeatable cloud delivery, and FinOps and identity systems. Explore engineering case studies and runnable evidence.';
const reviewBrief = `<aside class="review-brief" aria-labelledby="review-heading">
    <div class="review-heading"><h2 id="review-heading">Engineering at a glance</h2>
      <a href="chronicle/index.html">Open the Chronicle ${arrow}</a></div>
    <dl>
      <div><dt>Operating scope</dt><dd><a href="#experience">60+ Azure subscriptions <small>Across seven business units</small></a></dd></div>
      <div><dt>Reported outcome</dt><dd><a href="${caseFile('finops')}#results">20.9 s → 7.0 s <small>One FinOps workflow</small></a></dd></div>
      <div><dt>Technical evidence</dt><dd><a href="#evidence">Methods, experiments, and limits <small>FinOps, Terraform delivery, and access governance</small></a></dd></div>
    </dl>
  </aside>`;

const engineeringEvidence = `<section class="evidence-section" id="evidence" aria-labelledby="evidence-title">
    <div class="shell">
      <div class="section-title"><h2 id="evidence-title">Architecture and evidence</h2></div>
      <div class="evidence-grid">
        <div>
          <p class="evidence-intro">Follow the engineering decision into the method, the artifact, and the limits of what it demonstrates.</p>
          <ul class="evidence-paths">
            <li><a href="${caseFile('finops')}#benchmark"><strong>Can the ledger be trusted?</strong> ${arrow}<small>Run the synthetic benchmark and compare totals with record-level checks.</small></a></li>
            <li><a href="${caseFile('delivery')}#architecture"><strong>How does deployment authenticate?</strong> ${arrow}<small>Inspect OIDC federation, Terraform boundaries, and what was verified in UAT.</small></a></li>
            <li><a href="${caseFile('identity')}#evidence"><strong>What makes an approval valid?</strong> ${arrow}<small>Reproduce a stale approval and see why execution is denied.</small></a></li>
          </ul>
        </div>
        ${ledgerProof('')}
      </div>
    </div>
  </section>`;

const home = `<main id="main" tabindex="-1">
  <section class="shell hero" aria-labelledby="hero-title">
    <div class="hero-copy">
      <h1 id="hero-title">Azure cloud &amp;<br class="hero-break"> platform engineer</h1>
      <p class="hero-description">I build secure Azure platforms, automate delivery, and make cloud costs and access changes easier to verify.</p>
      <p class="hero-context">Cloud Engineer at Godrej Industries Group</p>
      <div class="actions">
        <a class="button primary" href="#work">View selected work <span aria-hidden="true">↓</span></a>
        <a class="button secondary" href="${linkedIn}">LinkedIn ${arrow}</a>
      </div>
    </div>
    ${reviewBrief}
  </section>

  <section class="shell selected" id="work" aria-labelledby="work-title">
    <div class="section-title"><h2 id="work-title">Selected engineering work</h2>
      <a class="text-link" href="#archive">All 13 case studies <span aria-hidden="true">↓</span></a></div>
    <div class="card-grid">${Object.keys(featured).map(card).join('\n    ')}</div>
  </section>

  ${engineeringEvidence}

  <section class="experience-band" id="experience" aria-labelledby="experience-title">
    <div class="shell experience-grid">
      <div><h2 id="experience-title">Experience</h2>
      <p>Enterprise Azure operations, cloud consulting, and security engineering since 2022.</p>
      <a class="text-link" href="${github}">View GitHub profile ${arrow}</a></div>
      <ol class="experience-list">
        ${roleHistory.map(([dates, title, employer, summary]) => `<li>
          <p class="eyebrow">${escape(dates)}</p><h3>${escape(title)}</h3>
          <p class="company">${escape(employer)}</p><p>${escape(summary)}</p>
        </li>`).join('\n        ')}
      </ol>
    </div>
  </section>

  <section class="shell archive" id="archive" aria-labelledby="archive-title">
    <div class="section-title">
      <h2 id="archive-title">More engineering work</h2>
      <p>Prototypes, implementation notes, and operational case studies.</p>
    </div>
    <ul class="archive-list">${moreOrder.map(archiveRow).join('\n    ')}</ul>
    <div class="chronicle-callout">
      <div><h3>The Engineering Chronicle</h3>
      <p>Explore the cinematic edition, the full FinOps lab, access approvals, and service routing.</p></div>
      <a class="button secondary" href="chronicle/index.html">Open the Chronicle ${arrow}</a>
    </div>
  </section>
</main>`;

const detailedEvidence = {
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

function caseStudy(project) {
  const { id, kind, role, sections, flow, stageNotes, decision, chips } = project;
  const study = studies[id];
  const item = featured[id];
  const title = study.title;
  const lab = labs[id];
  const headline = id === 'finops' ? item.result : project.proof;
  const summaryLabel = id === 'finops' ? 'One reported workflow · 60+ subscriptions · seven business units'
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
        <p class="eyebrow">${escape(kind)} <span aria-hidden="true">/</span> ${escape(item?.status ?? project.status)}</p>
        <h1>${escape(title)}</h1>
        <div class="paper-byline"><strong>Sanket Verma</strong><span>Engineering case study</span>
          ${detailedEvidence[id] ? '<a href="#evidence">Run the experiment ↓</a>' : ''}</div>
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
          <figure class="method-figure">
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
  title: 'Sanket Verma | Azure Cloud & Platform Engineer',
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
    scripts: project.id === 'finops' ? proofScripts : [],
  }));
}
const embeddedSource = file => escape(readFileSync(new URL(file, root), 'utf8').trimEnd());
write('chronicle/index.html', readFileSync(new URL('chronicle.html', import.meta.url), 'utf8')
  .replace('%%CASE_IDS%%', ids.join(' '))
  .replace('%%RECONCILE_SOURCE%%', () => embeddedSource('evidence/finops/reconcile.js'))
  .replaceAll('%%MODEL_SOURCE%%', () => embeddedSource('evidence/chronicle/models.js')));
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['', ...projects.map(({ id }) => casePath(id)), 'chronicle/'].map(path => '  <url><loc>' + homepage + path + '</loc></url>').join('\n') +
  '\n</urlset>\n');
console.log('Built the portfolio homepage, Chronicle, and ' + projects.length + ' case studies.');
