"""Screenshot every scroll step of a story page, for checking a build.

Usage:  python3 tools/screenshot.py site/compounding/index.html shots/money 1440 900 [light|dark]
Needs:  pip install playwright && playwright install chromium

Text cards are .card (impact-machine) or .slip (compounding); steps are .step.
Scenes switch when a card's top crosses 72% of the viewport (>= 900px wide) or 86% (narrower).
"""
import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright


async def main(page_path, out, w, h, scheme="light"):
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": w, "height": h}, color_scheme=scheme)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto(Path(page_path).resolve().as_uri())
        await page.wait_for_timeout(800)
        tops = await page.evaluate(
            "[...document.querySelectorAll('.step')].map(s => { const c = s.querySelector('.card, .slip') || s;"
            " return c.getBoundingClientRect().top + scrollY })"
        )
        line = h * (0.72 if w >= 900 else 0.86)
        stops = [0] + [max(0, t - line + 40) for t in tops[1:]]
        stops.append(await page.evaluate("document.documentElement.scrollHeight") - h)
        for k, y in enumerate(stops):
            await page.evaluate(f"window.scrollTo(0, {y})")
            await page.wait_for_timeout(1600)
            await page.screenshot(path=f"{out}_{k:02d}.png")
        overflow = await page.evaluate("document.documentElement.scrollWidth > innerWidth")
        print("errors:", errors, "| horizontal overflow:", overflow)
        await browser.close()


if __name__ == "__main__":
    a = sys.argv
    asyncio.run(main(a[1], a[2], int(a[3]), int(a[4]), a[5] if len(a) > 5 else "light"))
