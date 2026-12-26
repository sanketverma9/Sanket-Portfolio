from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
CASES = ("finops", "identity", "itsm", "toolkit", "snapshot", "delivery", "sap",
         "remedy", "sso", "dns", "containers", "data", "aws")

with sync_playwright() as playwright:
    executable = os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE")
    browser = playwright.chromium.launch(executable_path=executable)
    for width, height in [(1440, 900), (1024, 768), (768, 1024), (390, 844), (320, 568)]:
        page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
        faults = []
        page.on("pageerror", lambda error: faults.append(str(error)))
        page.goto((ROOT / "chronicle" / "index.html").as_uri())
        assert page.locator("html").get_attribute("data-motion") == "off"
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        current_url = page.url
        for panel in ("lab-fin", "lab-id", "lab-ai", "lab-network"):
            details = page.locator(f"#{panel} .lab-source")
            details.locator("summary").click()
            assert details.locator("pre").is_visible()
            assert details.locator("a[download]").count() == 2
            assert page.url == current_url
            details.locator("summary").click()
        page.locator('[data-ledger="replace"]').click()
        assert page.locator("#ledger-variance").inner_text() == "$0.00"
        assert page.locator("#ledger-verdict").inner_text() == "Failed"
        assert page.locator("#ledger-path li[data-state=fail] strong").inner_text() == "Mismatch"
        page.locator('[data-ledger="clean"]').click()
        assert page.locator("#ledger-verdict").inner_text() == "Verified"
        assert page.locator("#ledger-path li").last.locator("strong").inner_text() == "Eligible to publish"
        page.locator('[data-access="plan"]').click()
        page.locator('[data-access="approve"]').click()
        page.select_option('[name="scope"]', 'operations')
        page.locator('[data-access="execute"]').click()
        assert page.locator("#identity-verdict").inner_text() == "Denied"
        assert page.locator("#identity-steps li[data-state=fail] strong").inner_text() == "Stale approval"
        for confidence, verdict in [(59, "Human triage"), (60, "Clarify"), (84, "Clarify"), (85, "Route")]:
            page.locator(f'[data-confidence="{confidence}"]').click()
            assert page.locator("#route-verdict").inner_text() == verdict
            assert page.locator("#routing-steps li").last.locator("strong").inner_text() == ("Identity operations" if confidence == 85 else verdict)
        network = page.locator("#lab-network")
        network.locator('[name="dns"]').select_option('unknown')
        assert network.locator("[data-stage=transport] strong").inner_text() == "Not evaluated"
        assert network.locator("[data-path-verdict]").inner_text() == "Insufficient evidence · Private DNS"
        network.locator('[name="dns"]').select_option('pass')
        network.locator('[name="authorization"]').select_option('pass')
        assert network.locator(".trace li[data-state=pass]").count() == 3
        assert not faults, faults
        page.goto((ROOT / "index.html").as_uri())
        simulator = page.locator(".system-preview")
        scenario = simulator.locator("select")
        status = simulator.get_by_role("status")
        assert "Blocked at data access" in status.inner_text()
        scenario.select_option("dns")
        assert simulator.locator(".system-trace [data-tone=held]").count() == 2
        simulator.get_by_role("button", name="Access").click()
        assert "Execution denied" in status.inner_text()
        scenario.select_option("approved")
        assert "Authorized in the model" in status.inner_text()
        simulator.get_by_role("button", name="Cost").click()
        assert simulator.locator(".system-trace li").first.locator("strong").inner_text() == "$0.00"
        assert "Publication held" in status.inner_text()
        scenario.select_option("match")
        assert "Ready to publish in the model" in status.inner_text()
        for section in ("work", "experience", "evidence"):
            page.locator(f'.header-inner a[href="#{section}"]').click()
            page.wait_for_url(f"**/index.html#{section}")
            assert page.locator(f"#{section}").is_visible()
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        assert page.locator(".work-index a").count() == 3
        assert page.evaluate("document.fonts.ready.then(() => document.fonts.check('600 32px Space Grotesk') && document.fonts.check('400 16px Inter'))")
        assert page.evaluate("getComputedStyle(document.querySelector('.footer-inner p a')).color") == "rgb(242, 248, 237)"
        notes = page.locator("#field-notes")
        assert notes.get_attribute("open") is None
        notes.locator("summary").click()
        assert notes.locator("li").count() == 7
        assert notes.locator("li").first.is_visible()
        notes.locator("summary").click()
        page.locator('a[href="#review"]').click()
        assert page.locator("#review .route-card").count() == 4
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        for key, verdict in [("duplicate", "FAILED"), ("match", "MATCHED"), ("offset", "FAILED")]:
            page.locator(f'[data-example="{key}"]').click()
            assert verdict in page.locator("[data-proof-result]").inner_text()
        page.locator('a[href="brief/index.html"]').click()
        assert page.locator(".professional-brief h1").inner_text() == "Sanket Verma"
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        assert page.locator("#brief-work").is_visible()
        assert not faults, faults
        page.goto((ROOT / "work" / "data" / "index.html").as_uri())
        assert "Blocked" in page.locator("[data-path-verdict]").inner_text()
        for layer, value, expected in [("dns", "unknown", "Insufficient evidence"), ("dns", "fail", "Blocked"), ("dns", "pass", "Blocked"), ("authorization", "pass", "Verified in model")]:
            page.select_option(f'[name="{layer}"]', value)
            assert expected in page.locator("[data-path-verdict]").inner_text()
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        assert not faults, faults
        page.goto((ROOT / "research" / "diagnosis" / "index.html").as_uri())
        assert page.locator("#hypotheses li").count() == 3
        page.select_option('[name="catalog"]', 'healthy')
        page.select_option('[name="bound"]', '1')
        assert page.locator("#hypotheses li").all_text_contents() == ["gateway"]
        page.select_option('[name="worker"]', 'failed')
        assert "No explanation" in page.locator("#diagnosis-verdict").inner_text()
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        page.goto((ROOT / "solutions" / "index.html").as_uri())
        assert page.locator("#domains .route-card").count() == 14
        assert page.locator("#approach").is_visible()
        page.locator(".engagement summary").click()
        page.locator('[name="outcome"]').fill("Restore a fictional service")
        page.locator("#prepare-brief").click()
        assert "Restore a fictional service" in page.locator("#engagement-output").input_value()
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        assert not faults, faults
        page.close()

    page = browser.new_page(viewport={"width": 390, "height": 844}, java_script_enabled=False)
    page.goto((ROOT / "brief" / "index.html").as_uri())
    assert page.locator("#brief-career").is_visible()
    assert page.evaluate("document.documentElement.scrollWidth") <= 390
    for case in CASES:
        page.goto((ROOT / "work" / case / "index.html").as_uri())
        for section in ("abstract", "architecture", "results", "limitations"):
            assert page.locator(f"#{section}").is_visible(), (case, section)
        assert page.locator("#architecture .architecture li").count() == 5
        if case == "sap":
            assert page.locator("#evidence .architecture li").count() == 3
            assert page.locator("#evidence a[download]").count() == 2
    browser.close()

print("Verified five viewport widths, four labs, and 13 research case studies.")
