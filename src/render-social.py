"""Regenerate the public social-sharing PNG using the maintained HTML source."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=1)
    page.goto((ROOT / "src" / "social-preview.html").as_uri())
    assert page.evaluate("document.documentElement.scrollWidth") == 1200
    assert page.evaluate("document.documentElement.scrollHeight") == 630
    page.screenshot(path=ROOT / "assets" / "social-card.png")
    browser.close()
