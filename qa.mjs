import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [390, 1440]) {
    const p = await b.newPage({
      viewport: { width, height: 850 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => console.log(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) console.log(r.url());
    });
    const base = "http://127.0.0.1:4317/";
    for (const route of [
      "",
      "services/",
      "gallery/",
      "studio/",
      "menu/",
      "contact/",
      "faq/",
      "appointment/",
    ]) {
      await p.goto(base + route);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route,
      );
      await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      const issues = await p.evaluate(async () =>
        (await axe.run()).violations.map((i) => [i.id, i.nodes[0].target]),
      );
      console.log(width, route, JSON.stringify(issues));
      if (!route) {
        await p.screenshot({ path: "source/" + width + ".jpg" });
        if (width < 800) await p.getByText("Explore", { exact: true }).click();
        await p.locator("nav a").first().click();
        assert(p.url().endsWith("/services/"));
      }
      if (route === "gallery/") {
        const film = p.locator("video");
        assert(await film.evaluate((v) => v.paused && v.muted && !v.autoplay));
        await film.evaluate((v) => v.play());
        await p.waitForFunction(
          () => document.querySelector("video").currentTime > 0.1,
        );
        await film.evaluate((v) => v.pause());
      }
      if (route === "menu/") {
        await p.locator("select").selectOption("2");
        await p.getByText("See Lash extensions ↓").click();
        assert(p.url().endsWith("#category-2"));
      }
      if (route === "faq/") {
        await p.locator("summary").first().click();
        assert(await p.locator("details p").first().isVisible());
      }
      if (route === "appointment/") {
        await p.getByText("Preview test request").click();
        await p.getByText(/TEST-.*Simulated/).waitFor();
      }
    }
    await p.close();
  }
} finally {
  await b.close();
}
