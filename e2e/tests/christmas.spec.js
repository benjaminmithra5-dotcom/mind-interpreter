import { test, expect } from "./helpers.js";

// The Christmas theme: lights across the top, mild snow behind the
// content, and Diego's Santa cap, snowy roof, house lights and tree.
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test("every page has the lights across the top and the snow behind the content", async ({ open }) => {
  for (const path of ["/", "/faq", "/articles", "/call", "/consultation"]) {
    const page = await open(path, { viewport: { width: 1280, height: 900 } });
    const lights = page.getByTestId("xmas-lights");
    await expect(lights, path).toBeVisible();
    expect((await lights.boundingBox()).y, path).toBeLessThanOrEqual(8); // the top of the page (inside the body's 8px margin)
    await expect(lights).toHaveAttribute("aria-hidden", "true");
    expect(await lights.locator("svg").count()).toBeGreaterThanOrEqual(27); // enough for any width up to 1296px
    const snow = page.getByTestId("xmas-snow");
    await expect(snow).toHaveAttribute("aria-hidden", "true");
    expect(await snow.locator(".xmas-flake").count()).toBe(80);
    // Behind the content (z-index 1, under main's 2) and never in the way of a tap.
    expect(await snow.evaluate((el) => [getComputedStyle(el).zIndex, getComputedStyle(el).pointerEvents])).toEqual(["1", "none"]);
    expect(await lights.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
  }
});

test("the top lights blink like serial lights: neighbours take turns; only transform and opacity animate", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1280, height: 900 } });
  const running = await page.evaluate(() => document.getAnimations().map((a) => a.animationName));
  for (const name of ["xmasFall", "xmasSway", "xmasBlink"]) expect(running).toContain(name);

  // Bulbs alternate between two groups, half a cycle apart.
  const bulbs = page.getByTestId("xmas-lights").locator(".xmas-blink");
  const groups = await bulbs.evaluateAll((els) => els.slice(0, 8).map((el) => el.classList.contains("xmas-blink-b") ? "b" : "a"));
  expect(groups).toEqual(["a", "b", "a", "b", "a", "b", "a", "b"]);
  const timing = await bulbs.evaluateAll((els) => els.slice(0, 2).map((el) => [getComputedStyle(el).animationDuration, getComputedStyle(el).animationDelay]));
  expect(timing).toEqual([["1.4s", "0s"], ["1.4s", "-0.7s"]]);
  // Each bulb blinks once every 1.4s: well under 3 flashes a second.
  expect(1 / 1.4).toBeLessThan(3);

  // At any moment, neighbouring bulbs are in opposite states.
  await page.evaluate(() => document.getAnimations().filter((a) => a.animationName === "xmasBlink").forEach((a) => { a.pause(); a.currentTime = 300; }));
  const op = await bulbs.evaluateAll((els) => els.slice(0, 4).map((el) => Number(getComputedStyle(el).opacity)));
  expect(op[0]).toBeGreaterThan(0.9);
  expect(op[1]).toBeLessThan(0.3);
  expect(op[2]).toBeGreaterThan(0.9);
  expect(op[3]).toBeLessThan(0.3);

  const props = await page.evaluate(() => {
    const out = {};
    for (const sheet of document.styleSheets) {
      let rules = [];
      try { rules = [...sheet.cssRules]; } catch { continue; }
      for (const r of rules) if (r instanceof CSSKeyframesRule && r.name.startsWith("xmas")) out[r.name] = [...new Set([...r.cssRules].flatMap((k) => [...k.style]))];
    }
    return out;
  });
  expect(props).toEqual({
    xmasTwinkle: ["opacity"], xmasBlink: ["opacity"], xmasWave: ["transform"],
    xmasSantaPath: ["transform"], xmasSantaFlip: ["transform"], xmasSantaBob: ["transform"],
    xmasLegFront: ["transform"], xmasLegBack: ["transform"], xmasSpark: ["opacity", "transform"],
    xmasFall: ["transform"], xmasSway: ["transform"],
  });
});

test("Santa and his reindeer fly a slow loop around the screen, small, turning round for the trip back", async ({ open }) => {
  for (const [width, maxWidth] of [[1280, 132], [390, 96]]) {
    const page = await open("/faq", { viewport: { width, height: 844 } });
    const santa = page.getByTestId("santa");
    await expect(page.getByTestId("xmas-sky")).toHaveAttribute("aria-hidden", "true");
    expect(await page.getByTestId("xmas-sky").evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
    expect(Math.round((await santa.boundingBox())?.width ?? 0)).toBeLessThanOrEqual(maxWidth + 8); // + the tilt of his bob
    // Benjamin's picture of Santa, the sleigh and three reindeer; their legs gallop and a few tiny silver sparks trail behind.
    expect(await santa.locator("image").first().getAttribute("href")).toBe("/santa-sleigh.webp");
    await expect(santa.getByTestId("santa-leg")).toHaveCount(6);
    await expect(santa.getByTestId("santa-spark")).toHaveCount(6);
    const running = await page.evaluate(() => document.getAnimations().map((a) => a.animationName));
    expect(running.filter((n) => n === "xmasLegFront").length).toBe(3);
    expect(running.filter((n) => n === "xmasLegBack").length).toBe(3);
    expect(running.filter((n) => n === "xmasSpark").length).toBe(6);
    const at = async (ms) => {
      await page.evaluate((t) => document.getAnimations().filter((a) => String(a.animationName).startsWith("xmasSanta")).forEach((a) => { a.pause(); a.currentTime = t; }), ms);
      const b = await santa.boundingBox();
      const flipped = await santa.evaluate((el) => new DOMMatrix(getComputedStyle(el.parentElement).transform).a < 0);
      return { x: b.x, y: b.y, flipped };
    };
    // Across the top going right, then lower down going left.
    const top = await at(46000 * 0.22);
    const back = await at(46000 * 0.72);
    expect(top.flipped).toBe(false);
    expect(back.flipped).toBe(true);
    expect(back.y).toBeGreaterThan(top.y + 100);
    for (const p of [top, back]) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(width);
    }
    // Off screen at the turns.
    expect((await at(46000 * 0.48)).x).toBeGreaterThanOrEqual(width);
    expect(await noSidewaysScroll(page)).toBe(true);
  }
});

test("a snowman stands on the left next to the presents by the tree, on the snow along the bottom", async ({ open }) => {
  for (const width of [1280, 390]) {
    const page = await open("/faq", { viewport: { width, height: 844 } });
    await page.locator(".gd-scene").waitFor();
    const snowman = page.getByTestId("snowman");
    const ground = page.getByTestId("xmas-ground");
    await expect(snowman).toBeVisible();
    await expect(ground).toBeVisible();
    const s = await snowman.boundingBox();
    const g = await ground.boundingBox();
    const view = page.viewportSize();
    // The snow covers the whole width at the very bottom.
    expect(Math.round(g.x)).toBe(0);
    expect(Math.round(g.width)).toBe(view.width);
    expect(Math.round(g.y + g.height)).toBe(view.height);
    // The snowman stands in the snow, just right of the presents by Diego's tree.
    expect(s.y + s.height).toBeGreaterThan(g.y);
    const gifts = await page.getByTestId("diego-gifts").boundingBox();
    expect(s.x).toBeGreaterThanOrEqual(gifts.x + gifts.width - 2);
    expect(s.x - (gifts.x + gifts.width)).toBeLessThan(30);
    // Clear of the WhatsApp button in the bottom-right corner.
    const wa = await page.locator(".wa-float").boundingBox();
    if (wa) expect(s.x + s.width).toBeLessThan(wa.x);
    // Clear of Diego's house and tree.
    const tree = await page.getByTestId("christmas-tree").boundingBox();
    expect(s.x).toBeGreaterThan(tree.x + tree.width);
    // Decorative only.
    for (const el of [snowman, ground]) {
      await expect(el).toHaveAttribute("aria-hidden", "true");
      expect(await el.evaluate((n) => getComputedStyle(n).pointerEvents)).toBe("none");
    }
  }
  // The same on every page.
  const page = await open("/call", { viewport: { width: 1280, height: 900 } });
  const s = await page.getByTestId("snowman").boundingBox();
  expect(Math.round(s.x)).toBe(202);
});

test("the lights don't cover the navigation: the tabs still work", async ({ open }) => {
  const page = await open("/", { viewport: { width: 390, height: 844 } });
  await page.getByTestId("poster").getByRole("link", { name: "Articles", exact: true }).click();
  await expect(page).toHaveURL(/\/articles$/);
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator('a.nav-btn[href="/exercises"]')).toBeVisible();
});

test("Diego wears a Santa cap, his roof has snow and lights, and a tree stands beside the house", async ({ open }) => {
  const page = await open("/faq", { viewport: { width: 1280, height: 900 } });
  await page.locator(".gd-scene").waitFor();
  await expect(page.getByTestId("santa-cap")).toHaveCount(1);
  // A mild teal-green house; its lights and the tree's blink in turn like serial lights.
  expect(await page.getByTestId("diego-house").locator("path").first().getAttribute("fill")).toBe("#9FCEC2");
  const lights = page.getByTestId("diego-light");
  expect(await lights.count()).toBeGreaterThanOrEqual(19);
  const groups = await lights.evaluateAll((els) => els.slice(0, 6).map((el) => el.classList.contains("xmas-blink-b") ? "b" : "a"));
  expect(groups).toEqual(["a", "b", "a", "b", "a", "b"]);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.animationName === "xmasBlink" && a.effect.target.closest(".gd-scene")).length)).toBeGreaterThanOrEqual(19);
  // A stack of three colourful presents to the right of the tree.
  await expect(page.getByTestId("diego-gift")).toHaveCount(3);
  const gifts = await page.getByTestId("diego-gifts").boundingBox();
  const treeBox = await page.getByTestId("christmas-tree").boundingBox();
  expect(gifts.x).toBeGreaterThanOrEqual(treeBox.x + treeBox.width - 2);
  expect(gifts.height).toBeGreaterThan(gifts.width * 0.8); // stacked up
  // A light fawn coat, and a red collar with a gold star tag.
  await expect(page.getByTestId("diego-star")).toHaveAttribute("fill", "#F2B83B");
  expect(await page.locator(".gd-scene g[clip-path] > path").first().evaluate((el) => el.closest("g").getAttribute("fill"))).toBe("#D9A66B");
  await expect(page.getByTestId("diego-christmas")).toHaveCount(1);
  await expect(page.getByTestId("christmas-tree")).toHaveCount(1);
  // The cap moves with his head.
  expect(await page.getByTestId("santa-cap").evaluate((el) => el.parentElement.getAttribute("transform") !== null)).toBe(true);
  // The tree is beside the house (to its right), not on top of it, and inside the scene.
  const house = await page.locator(".gd-home").boundingBox();
  const tree = await page.getByTestId("christmas-tree").boundingBox();
  const scene = await page.locator(".gd-scene").boundingBox();
  expect(tree.x).toBeGreaterThan(house.x + house.width - 10);
  expect(tree.height).toBeLessThan(house.height);
  expect(tree.x + tree.width).toBeLessThanOrEqual(scene.x + scene.width);
  // Tapping the house still shows the tip.
  await page.locator(".gd-home").click();
  await expect(page.locator(".gd-bubble")).toBeVisible();
});

test("reduced motion: no falling snow, no blinking or waving; the lights stay on", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  await expect(page.getByTestId("xmas-snow")).toBeHidden();
  await expect(page.getByTestId("xmas-lights")).toBeVisible();
  await expect(page.getByTestId("snowman")).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().filter((a) => String(a.animationName).startsWith("xmas")).length)).toBe(0);
});

test("no sideways scroll at 390px or 1280px", async ({ open }) => {
  for (const width of [390, 1280]) for (const path of ["/", "/faq", "/call"]) {
    const page = await open(path, { viewport: { width, height: 844 } });
    await page.waitForTimeout(300);
    expect(await noSidewaysScroll(page), `${path} at ${width}px`).toBe(true);
  }
});

test("Christmas music: a green speaker top right turns Jingle Bells on and off, remembered; silent on the call pages", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  const btn = page.getByTestId("music-toggle");
  await expect(btn).toBeVisible();
  const b = await btn.boundingBox();
  expect(1366 - (b.x + b.width)).toBeLessThan(20);
  expect(b.y).toBeLessThan(70);
  expect(await btn.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(29, 53, 29)");
  // This browser allows sound, so the music plays by itself on arrival.
  await expect(btn).toHaveAttribute("aria-pressed", "true");
  await expect(btn).toHaveAttribute("aria-label", "Turn the Christmas music off");
  // The speaker turns it off, and it stays off on the next visit.
  await btn.click();
  await expect(btn).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => localStorage.getItem("christmas-music"))).toBe("off");
  await page.reload();
  await page.locator("body").click({ position: { x: 300, y: 400 } });
  await page.waitForTimeout(1000);
  await expect(btn).toHaveAttribute("aria-pressed", "false");
  // And back on again.
  await btn.click();
  await expect(btn).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("christmas-music"))).toBe("on");
  for (const path of ["/call", "/host"]) {
    const p = await open(path, { viewport: { width: 1280, height: 800 } });
    await p.waitForLoadState("load");
    await expect(p.getByTestId("music-toggle"), path).toHaveCount(0);
  }
});
