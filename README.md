# Sanket Verma · Engineering portfolio

Open `index.html` to review the portfolio or `chronicle/index.html` to explore the animated edition. The Chronicle uses a continuous canvas across all chapters and honors the system's reduced-motion preference. Its three synthetic labs run locally; a fourth is available in the private data connectivity case study and a fifth in the independent fault diagnosis research. The distributed recovery investigation has a downloadable Python reference. The library preserves all 13 records: three flagship studies, three technical investigations and seven field notes, readable without JavaScript.

The [professional brief](brief/index.html) is a script-free, print-friendly overview. The quality workflow checks reproducible generated output, link integrity, model tests, and Chromium regression tests on pull requests and portfolio branches.

The [solutions catalog](solutions/index.html) describes engagement scopes and technology areas, with explicit separation of existing evidence from discovery and reference designs.

## Build and verify

```sh
node src/build.mjs
node src/check.mjs
node --test evidence/finops/reconcile.test.js evidence/chronicle/models.test.js evidence/network/diagnose.test.js evidence/diagnosis/diagnose.test.js
node evidence/finops/benchmark.js
python -m unittest discover -s evidence/workflow -p 'test_*.py' -v
```

Edit `src/projects.json` for project records, `src/research.mjs` for research framing, or `src/chronicle.html` for the Chronicle, then rebuild. `assets/social-card.png` was rendered at 1200 × 630 from `src/social-preview.html`. Update that preview and raster together when the headline changes. Run `python src/render-social.py` after installing Playwright and Chromium to regenerate the 1200 × 630 preview.

`qa.py` exercises the five labs, five viewport widths, and all 13 articles without JavaScript. It requires Python, Playwright, and Chromium. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an installed browser. `AUDIT.md` and `validation.json` document an earlier version.

The SAP orchestration investigation links an independent Python/SQLite reference for ambiguous commits, durable uncertainty, idempotent replay and reconciliation. It uses two synthetic databases and no external systems.

## Publication

The root homepage, `brief/`, `solutions/`, `work/`, `research/`, `assets/`, `chronicle/`, `evidence/`, `robots.txt`, and `sitemap.xml` can be served as static files. Preserve `CNAME` and `.nojekyll` for the existing GitHub Pages setup. Project outcomes are labeled by maturity and evidence source. The experiments use synthetic data.

## Design system

Locally hosted Inter and Space Grotesk Latin variable WOFF2 files are sourced from Fontsource; their SIL Open Font License texts are included beside the assets. The homepage and research pages share a light editorial design; the Chronicle deliberately retains a dark exhibition treatment. SVG study diagrams use existing project concepts, not stock imagery. No external font requests are required.

## Independent fault diagnosis

The research library links a bounded Boolean fault diagnosis model with exhaustive oracle checks. Run `node --test evidence/diagnosis/diagnose.test.js`. The capability page offers a local-only project brief formatter; it does not send or persist submissions. The cross-browser workflow checks Firefox and WebKit and fails on automated WCAG findings from axe-core; it is not full accessibility certification.

The HTTP performance smoke test runs in Chromium with a cold browser context, emulated mobile network and CPU slowdown. It records lab LCP, CLS and uncompressed transfer size. These are controlled synthetic measurements, not production Core Web Vitals or field data.
