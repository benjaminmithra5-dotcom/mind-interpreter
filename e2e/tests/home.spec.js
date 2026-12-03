import { test, expect } from "./helpers.js";

// The home page: one poster in the style of an old Texas "wanted" poster,
// pinned to a wooden board, fitted to the screen with no scrolling. Inside:
// the tabs, Benjamin's picture and name, "Life Coach", an old telephone
// with WhatsApp in place of its dial, the holiday message, a Write to me
// button (it opens the form), Mind Exercises and Brain Games, and the
// footer (with Talk now).
const TABS = ["Home", "Articles", "Mind Exercises", "Contact"];
const FITS = [[1280, 720], [1366, 768], [1440, 900], [1920, 1080], [1024, 768], [768, 1024], [390, 844], [360, 740]];
// Wait for the web fonts: the poster refits itself once they arrive.
const settle = async (page) => { await page.waitForLoadState("networkidle"); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300); };
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const keyframeProps = (page) => page.evaluate(() => {
  const out = {};
  for (const sheet of document.styleSheets) {
    let rules = [];
    try { rules = [...sheet.cssRules]; } catch { continue; }
    for (const r of rules) if (r instanceof CSSKeyframesRule && r.name.startsWith("lp")) out[r.name] = [...new Set([...r.cssRules].flatMap((k) => [...k.style]))].sort();
  }
  return out;
});

test("the heading, the holiday message and the form, all inside the poster", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await expect(page).toHaveTitle("Benjamin Mithra | Life Coaching for Seniors");
  const poster = page.getByTestId("poster");
  await expect(poster.getByRole("heading", { level: 1 })).toHaveText("Benjamin Mithra");
  await expect(poster.getByText("Life Coaching for Seniors", { exact: true })).toBeVisible();
  await expect(poster.getByRole("heading", { level: 2 })).toHaveText("Feeling lonely this Holiday Season?");
  for (const line of [
    "You don't have to spend the holidays feeling alone. If you'd like someone to talk to, share a story with, or simply spend a little time having a friendly conversation, I'm here for you.",
    "It's absolutely free. No charges, no catch, no obligations. Just a genuine conversation.",
    "The holiday season is a time for warmth, kindness and connection. You deserve to feel heard, valued and remembered.",
    "Let's share a conversation, a smile and a little happiness. Sometimes, a friendly voice can make all the difference.",
    "You're welcome here. ♥",
  ]) await expect(poster.getByText(line, { exact: true })).toBeVisible();
  // A Write to me button where the Talk now button was, with Mind Exercises and Brain Games below it.
  const write = poster.getByTestId("home-write-to-me");
  await expect(write).toHaveAccessibleName("Write to me");
  await expect(poster.getByTestId("home-talk-now")).toHaveCount(0);
  await expect(page.locator("#write-to-me")).toBeHidden();
  const [w, e, g] = [await write.boundingBox(), await poster.getByTestId("home-mind-exercises").boundingBox(), await poster.getByTestId("home-brain-games").boundingBox()];
  expect(e.y).toBeGreaterThan(w.y + w.height - 1);
  expect(Math.abs(e.y - g.y)).toBeLessThan(2);
  expect(g.x).toBeGreaterThan(e.x + e.width - 1);
});

test("Write to me opens the form in a dialog; it checks the fields and closes again", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await page.getByTestId("home-write-to-me").click();
  const dialog = page.getByRole("dialog", { name: "Write to me" });
  await expect(dialog).toBeVisible();
  const form = dialog.locator("#write-to-me");
  await expect(form.getByText("Write to Me", { exact: true })).toBeVisible();
  for (const name of ["Name *", "Email id *", "Message *"]) await expect(form.getByLabel(name)).toBeVisible();
  await expect(form.getByLabel("Name *")).toBeFocused();
  await form.getByRole("button", { name: "Submit" }).click();
  await expect(form.getByRole("alert")).toHaveText("Please fill in your name, email id, and message before submitting.");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  // Escape closes it too, and it fits on a phone.
  const phone = await open("/", { viewport: { width: 390, height: 844 } });
  await phone.getByTestId("home-write-to-me").click();
  const d2 = phone.getByRole("dialog", { name: "Write to me" });
  await expect(d2).toBeVisible();
  const b = await d2.boundingBox();
  expect(b.x).toBeGreaterThanOrEqual(0);
  expect(b.x + b.width).toBeLessThanOrEqual(390);
  expect(b.y + b.height).toBeLessThanOrEqual(844);
  await phone.keyboard.press("Escape");
  await expect(d2).toBeHidden();
});

test("the tabs: Home, Articles, Mind Exercises, Brain Games and Contact", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  const tabs = page.getByTestId("poster").getByRole("navigation", { name: "Main" }).locator(".lp-tab");
  expect((await tabs.allTextContents()).map((t) => t.trim())).toEqual(TABS);
  const contact = await open("/consultation", { viewport: { width: 1280, height: 800 } });
  expect((await contact.locator(".top-tabs .nav-btn").allTextContents()).map((t) => t.trim())).toEqual(TABS);
  const sub = await open("/faq", { viewport: { width: 1280, height: 800 } });
  await sub.getByRole("button", { name: "Menu" }).click();
  const items = (await sub.locator('[style*="position: absolute"] a.nav-btn').allInnerTexts()).map((x) => x.trim().toLowerCase());
  expect(items).toEqual(["home", "articles", "mind exercises", "privacy", "terms", "disclaimer"]);
  // The menu shows the WhatsApp number and the email directly.
  await expect(sub.getByTestId("contact-whatsapp")).toHaveText("+44 7440573315");
  await expect(sub.getByTestId("contact-email")).toHaveText("benjamin@benjaminmithra.com");
  // RV Lab is still one of the Mind Exercises.
  await page.goto("/exercises");
  await page.getByRole("link", { name: /RV Lab/i }).first().click();
  await expect(page).toHaveURL(/\/exercises\/rv-lab$/);
});

test("Talk now sits in the footer, with the copyright and the policies", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  const footer = page.getByTestId("poster").locator("footer");
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Benjamin Mithra`);
  expect(await footer.getByRole("link").evaluateAll((els) => els.map((a) => [a.textContent, a.getAttribute("href")]))).toEqual([
    ["Talk now", "/call"], ["Privacy Policy", "/privacy"], ["Disclaimer", "/disclaimer"], ["Terms and Conditions", "/terms"],
  ]);
});

test("the telephone sits in the middle, with WhatsApp in place of the dial and Real Conversations below", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(page);
  // Measure with the phone still.
  await page.evaluate(() => document.getAnimations().forEach((a) => { if (["lpBuzz", "lpSplash"].includes(a.animationName)) { a.pause(); a.currentTime = 2000; } }));
  const phone = page.getByTestId("home-telephone");
  await expect(phone.getByRole("img", { name: "A gold vintage telephone with the WhatsApp logo as its dial" })).toHaveAttribute("src", "/telephone.webp");
  await expect(phone.getByRole("img", { name: "Real Conversations" })).toHaveAttribute("src", "/telephone-banner.webp");
  // The phone and WhatsApp vibrate together; the banner stays still.
  await expect(page.getByTestId("home-telephone-buzz").getByTestId("home-whatsapp")).toHaveCount(1);
  await expect(page.getByTestId("home-telephone-buzz").getByRole("img", { name: "Real Conversations" })).toHaveCount(0);
  const wa = page.getByTestId("home-whatsapp");
  await expect(wa).toHaveAttribute("href", /^https:\/\/wa\.me\/447440573315\?text=/);
  await expect(wa).toHaveAttribute("aria-label", "Chat with Benjamin on WhatsApp");
  // The link sits exactly over the picture's WhatsApp circle: 49.8% across, 42.3% down, 22.9% wide.
  const p = await phone.boundingBox();
  const w = await wa.boundingBox();
  expect(Math.abs(w.x + w.width / 2 - (p.x + p.width * 0.498))).toBeLessThan(2);
  expect(Math.abs(w.y + w.height / 2 - (p.y + p.height * 0.423))).toBeLessThan(2);
  expect(Math.abs(w.width - p.width * 0.229)).toBeLessThan(2);
  const band = await page.getByTestId("poster").getByText("Life Coaching for Seniors", { exact: true }).boundingBox();
  expect(p.y).toBeGreaterThan(band.y + band.height - 1);
  // A mild buzz every 2.6 seconds (transform only), and the lines splash out with it.
  const props = await keyframeProps(page);
  expect(props.lpBuzz).toEqual(["transform"]);
  expect(props.lpSplash).toEqual(["opacity", "transform"]);
  const timing = await page.evaluate(() => document.getAnimations().filter((a) => ["lpBuzz", "lpSplash"].includes(a.animationName)).map((a) => [a.animationName, a.effect.getTiming().duration]));
  expect(timing.sort()).toEqual([["lpBuzz", 2600], ["lpSplash", 2600]]);
  // The phone is in the middle of the poster.
  const poster = await page.getByTestId("poster").boundingBox();
  expect(Math.abs(p.x + p.width / 2 - (poster.x + poster.width / 2))).toBeLessThan(4);
  // A tap on WhatsApp reaches the link (the pictures over it let taps through), on a laptop and a phone.
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    const pg = await open("/", { viewport: { width: w, height: h } });
    await settle(pg);
    const b = await pg.getByTestId("home-whatsapp").boundingBox();
    expect(await pg.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest("[data-testid=home-whatsapp]"), [b.x + b.width / 2, b.y + b.height / 2]), `${w}px`).toBe(true);
  }
});

test("a WhatsApp button sits in the bottom-right corner on every page", async ({ open }) => {
  for (const path of ["/", "/faq", "/games", "/consultation", "/exercises"]) {
    const pg = await open(path, { viewport: { width: 1280, height: 800 } });
    await pg.waitForLoadState("load");
    const fl = pg.locator(".wa-float");
    await expect(fl, path).toHaveCount(1);
    await expect(fl).toHaveAttribute("href", /^https:\/\/wa\.me\/447440573315\?text=/);
    const b = await fl.boundingBox();
    expect(Math.round(1280 - (b.x + b.width)), path).toBe(20);
    expect(Math.round(800 - (b.y + b.height)), path).toBe(20);
  }
});

test("Brain Games is inside Mind Exercises, not a tab of its own", async ({ open }) => {
  const page = await open("/exercises", { viewport: { width: 1280, height: 900 } });
  const card = page.getByTestId("exercises-brain-games");
  await expect(card).toContainText("Brain Games");
  await card.click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(page.getByRole("link", { name: /Chess/i }).first()).toBeVisible();
});

test("white type, a bigger Life Coaching band, neon round Write to me", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(page);
  for (const sel of [".lp-headline .small", ".lp-free strong", ".lp-band"]) {
    expect(await page.locator(sel).evaluate((el) => getComputedStyle(el).color), sel).toBe("rgb(255, 255, 255)");
  }
  await expect(page.getByText("Life Coaching for Seniors", { exact: true })).toHaveCSS("font-size", /px/);
  const band = await page.locator(".lp-band .txt").evaluate((el) => parseFloat(getComputedStyle(el).fontSize) / parseFloat(getComputedStyle(el.closest(".lp-poster")).fontSize));
  expect(band).toBeCloseTo(1.42, 2);
  await expect(page.getByTestId("home-write-to-me")).toHaveClass(/lp-neon/);
  // On a phone the band stays on one line.
  const phone = await open("/", { viewport: { width: 360, height: 740 } });
  await settle(phone);
  expect(await phone.locator(".lp-band .txt").evaluate((el) => el.getClientRects().length)).toBe(1);
  expect(await phone.locator(".lp-band").evaluate((el) => el.offsetHeight < 2.2 * parseFloat(getComputedStyle(el.querySelector(".txt")).fontSize))).toBe(true);
});

test("the new colour photo, and a thin black outline on the lettering and pictures", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(page);
  const photo = page.getByTestId("home-photo");
  await expect(photo).toHaveAttribute("src", "/benjamin-mithra-cutout.webp");
  expect(await photo.evaluate((el) => getComputedStyle(el).filter)).toBe("none");
  expect(await photo.evaluate((el) => el.naturalWidth)).toBe(600);
  for (const sel of ["#hm-title", ".lp-headline", ".lp-text", ".lp-band", ".lp-btn"]) {
    expect(await page.locator(sel).first().evaluate((el) => [getComputedStyle(el).webkitTextStrokeColor, getComputedStyle(el).paintOrder]), sel).toEqual(["rgb(0, 0, 0)", "stroke"]); // "stroke" = stroke under the fill
  }
  expect(await page.locator(".lp-xmas img").first().evaluate((el) => getComputedStyle(el).filter)).toContain("drop-shadow(rgb(0, 0, 0) 1px 0px 0px)");
  // The telephone picture is Benjamin's gold design; the neon runs round its WhatsApp circle.
  for (const [src, n] of [["/telephone.webp", 1], ["/telephone-sparks.webp", 1], ["/telephone-banner.webp", 1]]) await expect(page.locator(`.lp-phone img[src="${src}"]`)).toHaveCount(n);
  await expect(page.getByTestId("home-whatsapp")).toHaveClass(/lp-neon/);
});

test("a thin neon light runs round the tabs and WhatsApp; no sparkles anywhere", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(page);
  const poster = page.getByTestId("poster");
  await expect(poster.locator(".lp-tab.lp-neon")).toHaveCount(4);
  await expect(page.getByTestId("home-whatsapp")).toHaveClass(/lp-neon/);
  await expect(page.locator(".lp-sparkle")).toHaveCount(0);
  const props = await keyframeProps(page);
  expect(props.lpBeam).toEqual(["--lp-beam"]);
  for (const gone of ["lpGlow", "lpTwinkle", "lpHalo"]) expect(props[gone]).toBeUndefined();
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.animationName === "lpBeam").length)).toBe(6);
  // The neon is a thin ring: the tab keeps its size and place.
  const tab = poster.getByRole("link", { name: "Articles", exact: true });
  const b1 = await tab.boundingBox();
  await page.waitForTimeout(700);
  expect(await tab.boundingBox()).toEqual(b1);
  // The other pages' tabs have it too.
  const contact = await open("/consultation", { viewport: { width: 1280, height: 800 } });
  await expect(contact.locator(".top-tabs .lp-neon")).toHaveCount(4);
  // Reduced motion: a steady neon outline and still spark lines.
  const still = await open("/", { viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" });
  expect(await still.evaluate(() => document.getAnimations().filter((a) => ["lpBeam", "lpBuzz", "lpSplash"].includes(a.animationName)).length)).toBe(0);
});

test("Christmas pictures: no candy cane; gift and stocking | gift and gingerbread on a laptop; gift | stocking and gingerbread | telephone | stocking on a phone", async ({ open }) => {
  const visibleSrcs = (page) => page.evaluate(() => [...document.querySelectorAll("[data-testid=home-xmas-art], [data-testid=home-phone-side]")]
    .filter((el) => el.offsetParent !== null).map((el) => [el.getAttribute("src"), Math.round(el.getBoundingClientRect().x)]));
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(page);
  await expect(page.locator('img[src="/xmas-cane.webp"]')).toHaveCount(0);
  const wide = await visibleSrcs(page);
  expect(wide.map(([src]) => src)).toEqual(["/xmas-gift.webp", "/xmas-stocking.webp", "/xmas-gift.webp", "/xmas-ginger.webp"]);
  const h = await page.locator(".lp-headline").boundingBox();
  expect(wide[1][1]).toBeLessThan(h.x);
  expect(wide[2][1]).toBeGreaterThanOrEqual(h.x + h.width);
  await expect(page.locator(".lp-xmas").first()).toHaveAttribute("aria-hidden", "true");

  const phone = await open("/", { viewport: { width: 390, height: 844 } });
  await settle(phone);
  await phone.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  const narrow = await visibleSrcs(phone);
  expect(narrow.map(([src]) => src)).toEqual(["/xmas-gift.webp", "/xmas-stocking.webp", "/xmas-ginger.webp", "/xmas-stocking.webp"]);
  // The gingerbread man to the left of the telephone, the stocking to its right.
  const tel = await phone.getByTestId("home-telephone").boundingBox();
  const sides = phone.getByTestId("home-phone-side");
  const [l, r] = [await sides.nth(0).boundingBox(), await sides.nth(1).boundingBox()];
  expect(l.x + l.width).toBeLessThanOrEqual(tel.x + 1);
  expect(r.x).toBeGreaterThanOrEqual(tel.x + tel.width - 1);
  expect(Math.abs((l.y + l.height / 2) - (tel.y + tel.height / 2))).toBeLessThan(tel.height / 2);
  // And straight under the gift and stocking beside the headline.
  const tops = phone.locator(".lp-xmas .narrow-only");
  const [tl, tr] = [await tops.nth(0).boundingBox(), await tops.nth(1).boundingBox()];
  expect(Math.abs((tl.x + tl.width / 2) - (l.x + l.width / 2))).toBeLessThan(1.5);
  expect(Math.abs((tr.x + tr.width / 2) - (r.x + r.width / 2))).toBeLessThan(1.5);
});

test("on a phone, It's absolutely free sits right under Real Conversations", async ({ open }) => {
  const phone = await open("/", { viewport: { width: 390, height: 844 } });
  await settle(phone);
  await phone.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  const tel = await phone.getByTestId("home-telephone").boundingBox();
  const free = await phone.locator(".lp-free").boundingBox();
  const opening = await phone.getByText(/^You don't have to spend the holidays/).boundingBox();
  expect(free.y).toBeGreaterThanOrEqual(tel.y + tel.height - 1);
  expect(free.y - (tel.y + tel.height)).toBeLessThan(20);
  expect(opening.y).toBeGreaterThan(free.y + free.height - 1);
  // On a laptop it stays below the three columns.
  const laptop = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(laptop);
  const lt = await laptop.getByTestId("home-telephone").boundingBox();
  const lf = await laptop.locator(".lp-free").boundingBox();
  expect(lf.y).toBeGreaterThan(lt.y + lt.height - 1);
});

test("Benjamin's picture in a square black frame, next to his name", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(page);
  const photo = page.getByTestId("home-photo");
  const p = await photo.boundingBox();
  const h = await page.locator("#hm-title").boundingBox();
  expect(Math.abs(p.width - p.height)).toBeLessThan(1);
  expect(p.x + p.width).toBeLessThanOrEqual(h.x);
  // Cut out of its green backdrop, with no frame.
  expect(await photo.evaluate((el) => [getComputedStyle(el).borderTopStyle, getComputedStyle(el).outlineStyle])).toEqual(["none", "none"]);
});

test("the whole poster fits the screen with no scrolling, on laptops and phones", async ({ open }) => {
  for (const [width, height] of FITS) {
    const page = await open("/", { viewport: { width, height } });
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => {
      const r = document.querySelector("[data-testid=poster]").getBoundingClientRect();
      return { sh: document.documentElement.scrollHeight, ih: innerHeight, sw: document.documentElement.scrollWidth, iw: innerWidth, top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    });
    const at = `${width}x${height}`;
    expect(m.sh, at).toBeLessThanOrEqual(m.ih);
    expect(m.sw, at).toBeLessThanOrEqual(m.iw);
    expect(m.bottom, at).toBeLessThanOrEqual(height);
    expect(m.left, at).toBeGreaterThanOrEqual(0);
    expect(m.right, at).toBeLessThanOrEqual(width);
  }
  // A very short phone (375x667) scrolls a little rather than cutting anything off.
  const small = await open("/", { viewport: { width: 375, height: 667 } });
  await small.waitForLoadState("networkidle");
  await small.evaluate(() => document.fonts.ready);
  const footer = small.getByTestId("poster").locator("footer");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toBeInViewport();
});

test("the style: Christmas red, palette colours and Christmas type, no poster frame", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(page);
  // The whole background is Christmas red; the home content sits right on it.
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("[aria-hidden=true]")).backgroundColor)).toBe("rgb(186, 5, 35)");
  const poster = page.getByTestId("poster");
  expect(await poster.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  await expect(page.locator(".lp-pin, .lp-frameline")).toHaveCount(0);
  // Cinzel Decorative headings (the Christmas Amour look-alike), Cormorant Garamond text.
  for (const sel of ["#hm-title", ".lp-headline"]) expect(await page.locator(sel).evaluate((el) => getComputedStyle(el).fontFamily), sel).toContain("Cinzel Decorative");
  expect(await page.locator(".lp-text").first().evaluate((el) => getComputedStyle(el).fontFamily)).toContain("Cormorant Garamond");
  // Ivory text, dark-green bands.
  expect(await page.locator("#hm-title").evaluate((el) => getComputedStyle(el).color)).toBe("rgb(248, 238, 223)");
  expect(await page.locator(".lp-band").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(29, 53, 29)");
  // The other pages sit on a plain cream panel on the red.
  for (const path of ["/games", "/exercises", "/articles", "/consultation", "/faq"]) {
    const p = await open(path, { viewport: { width: 1280, height: 800 } });
    const sheet = p.getByTestId("poster-sheet");
    await expect(sheet, path).toHaveCount(1);
    expect(await sheet.evaluate((el) => getComputedStyle(el).backgroundColor), path).toBe("rgb(248, 240, 230)");
    expect(await noSidewaysScroll(p), path).toBe(true);
  }
});

test("the Contact tab shows the WhatsApp number and the email, each with its symbol and link", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await settle(page);
  const tab = page.getByTestId("contact-tab");
  await expect(tab).toHaveText("Contact");
  await expect(tab).toHaveAttribute("aria-expanded", "false");
  await tab.click();
  await expect(tab).toHaveAttribute("aria-expanded", "true");
  const panel = page.getByTestId("contact-panel");
  const wa = panel.getByTestId("contact-whatsapp");
  const mail = panel.getByTestId("contact-email");
  await expect(wa).toHaveText("+44 7440573315");
  await expect(wa).toHaveAttribute("href", "https://wa.me/447440573315");
  await expect(wa.locator("svg")).toHaveCount(1);
  await expect(mail).toHaveText("benjamin@benjaminmithra.com");
  await expect(mail).toHaveAttribute("href", "mailto:benjamin@benjaminmithra.com");
  await expect(mail.locator("svg")).toHaveCount(1);
  // Escape closes it; it works on the other pages' tabs too.
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  const other = await open("/consultation", { viewport: { width: 1280, height: 800 } });
  await other.locator(".top-tabs").getByTestId("contact-tab").click();
  await expect(other.getByTestId("contact-panel").getByTestId("contact-email")).toHaveAttribute("href", "mailto:benjamin@benjaminmithra.com");
});

test("Diego's tip on the home page opens the Write to Me form", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await page.locator(".gd-scene").waitFor();
  await page.locator(".gd-home").click();
  await page.getByRole("link", { name: "Go to the form" }).click();
  await expect(page.getByRole("dialog", { name: "Write to me" })).toBeVisible();
  await expect(page.locator("#write-to-me")).toBeInViewport();
});

test("Mind Exercises and Brain Games still open as before", async ({ open }) => {
  const page = await open("/", { viewport: { width: 1366, height: 768 } });
  await page.getByTestId("home-mind-exercises").click();
  await expect(page).toHaveURL(/\/exercises$/);
  await expect(page.getByRole("link", { name: /Breathing/i }).first()).toBeVisible();
  await page.goto("/");
  await page.getByTestId("home-brain-games").click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(page.getByRole("link", { name: /Chess/i }).first()).toBeVisible();
});

test("no console errors, at laptop and phone sizes", async ({ open }) => {
  for (const [width, height] of [[1366, 768], [390, 844]]) {
    const page = await open("/", { viewport: { width, height } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.waitForLoadState("networkidle");
    expect(errors, `${width}px`).toEqual([]);
  }
});
