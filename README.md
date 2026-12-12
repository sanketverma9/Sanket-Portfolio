# Sanket Verma · Engineering portfolio

Open `index.html` to review the portfolio. All 13 case pages are readable without JavaScript, and the FinOps example runs locally with no cloud account. `chronicle/index.html` retains the cinematic edition and the three original synthetic labs.

## Build and verify

```sh
node src/build.mjs
node src/check.mjs
node --test evidence/finops/reconcile.test.js
```

Edit `src/projects.json` for case content and `src/build.mjs` for page templates, then rebuild. `assets/social-card.png` was rendered at 1200 × 630 from `src/social-preview.html`. Update that preview and raster together when the headline or featured result changes.

The release candidate was checked in Edge at 320, 390, 768, 1024, and 1440 CSS pixels. The checks included opening all 13 case pages with JavaScript disabled, following a legacy case link, entering the main content by keyboard, switching the FinOps proof between all three states, and opening the preserved identity lab. The FinOps proof has six independent Node.js tests. `AUDIT.md` and `validation.json` describe the earlier cinematic candidate. `qa.py` targets the preserved cinematic site and needs Python, Playwright, and Chromium. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an installed browser.

## Publication

The root homepage, `work/`, `assets/`, `chronicle/`, `evidence/`, `robots.txt`, and `sitemap.xml` can be served as static files. Preserve `CNAME` and `.nojekyll` for the existing GitHub Pages setup. The checked public build still served the older site over HTTP and returned a mismatched certificate over HTTPS. Check certificate provisioning in GitHub Pages, then verify a valid HTTPS response, preferred-domain redirects, and a direct case URL before sharing. Project outcomes are labeled by maturity and evidence source. The runnable reconciler uses synthetic data.
