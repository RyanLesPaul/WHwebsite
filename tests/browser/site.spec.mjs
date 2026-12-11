import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const routes = [
  "/",
  "/our-story",
  "/provisions",
  "/pantry",
  "/our-makers",
  "/find-us",
  "/contact",
  "/faq",
  "/privacy",
];
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
for (const route of routes) {
  test(`${route}: direct load, refresh, all viewports, accessibility`, async ({
    page,
  }, testInfo) => {
    const errors = [];
    const failed = [];
    page.on("pageerror", (e) => errors.push(e.message));
    // External font network availability is reported separately, not hidden as a local defect.
    page.on("requestfailed", (r) => failed.push(r.url()));
    const response = await page.goto(route);
    expect(response.status()).toBe(200);
    await page.reload();
    await expect(page.locator("h1")).toHaveCount(1);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      const overflow = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        width: innerWidth,
      }));
      expect(
        overflow.scroll,
        `${route} overflow at ${width}`,
      ).toBeLessThanOrEqual(overflow.width);
      const clipped = await page
        .locator("h1,h2,h3,.wordmark")
        .evaluateAll((els) =>
          els
            .filter(
              (e) =>
                e.getBoundingClientRect().right > innerWidth + 1 ||
                e.getBoundingClientRect().left < 0,
            )
            .map((e) => e.textContent),
        );
      expect(clipped).toEqual([]);
      if ([390, 768, 1440].includes(width)) {
        await page.screenshot({
          path: testInfo.outputPath(`${width}-top.png`),
        });
        await page.evaluate(() =>
          window.scrollTo(0, document.body.scrollHeight),
        );
        await page.screenshot({
          path: testInfo.outputPath(`${width}-bottom.png`),
        });
        await page.evaluate(() => window.scrollTo(0, 0));
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const toggle = page.getByRole("button", { name: /Menu/ });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.locator("#navigation a").first().click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.goto(route);
    const a11y = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(a11y.violations).toEqual([]);
    expect(errors).toEqual([]);
    expect(failed.filter((u) => u.startsWith("http://127.0.0.1"))).toEqual([]);
    await testInfo.attach("external-network-failures", {
      body: JSON.stringify(
        failed.filter((u) => !u.startsWith("http://127.0.0.1")),
      ),
      contentType: "application/json",
    });
  });
}
test("All internal links, local assets, 404 status, FAQ keyboard and basic performance", async ({
  page,
  request,
}, testInfo) => {
  for (const route of routes) {
    await page.goto(route);
    const links = await page
      .locator('a[href^="/"]')
      .evaluateAll((els) => [
        ...new Set(els.map((e) => e.getAttribute("href"))),
      ]);
    for (const href of links)
      expect((await request.get(href)).status()).toBe(200);
    for (const asset of [
      "/styles.css",
      "/scripts.js",
      "/robots.txt",
      "/sitemap.xml",
    ])
      expect((await request.get(asset)).status()).toBe(200);
  }
  expect((await request.get("/this-page-does-not-exist")).status()).toBe(404);
  expect((await request.get("/WALTER_HUGHES_REDESIGN.md")).status()).toBe(404);
  await page.goto("/faq");
  const summary = page.locator("summary").first();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details").first()).toHaveAttribute("open", "");
  await page.goto("/");
  const metrics = await page.evaluate(() => {
    const n = performance.getEntriesByType("navigation")[0];
    return {
      domContentLoaded: n.domContentLoadedEventEnd,
      transferSize: n.transferSize,
      bodyBytes: document.documentElement.outerHTML.length,
    };
  });
  expect(metrics.bodyBytes).toBeLessThan(50000);
  await testInfo.attach("performance-snapshot", {
    body: JSON.stringify(metrics),
    contentType: "application/json",
  });
});
