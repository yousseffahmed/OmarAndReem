import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";

const base = process.env.INVITATION_URL;
if (!base) throw new Error("Set INVITATION_URL to the invitation under test.");
const { chromium, firefox, webkit, devices } = await import(process.env.PLAYWRIGHT_ENTRY || "playwright");
const date = new Date("2027-01-22T12:59:00Z");
const profiles = [[chromium, "Switch to Arabic", "rtl"], [webkit, "التبديل إلى الإنجليزية", "ltr"]];
if (process.env.PLAYWRIGHT_FIREFOX === "1") profiles.push([firefox, "Switch to Arabic", "rtl"]);

for (const [engine, switchLabel, direction] of profiles) {
  test(`${engine.name()} envelope, countdown, language, retry and inline receipt`, async () => {
    const browser = await engine.launch(engine === chromium && process.env.CHROME_BIN
      ? { executablePath: process.env.CHROME_BIN } : {});
    try {
      const context = await browser.newContext({
        ...devices[engine === chromium ? "Pixel 7" : engine === firefox ? "Desktop Firefox" : "iPhone 13"],
        serviceWorkers: "block", reducedMotion: "reduce",
      });
      const english = direction === "rtl";
      await context.addCookies([{ name: "invitation-language", value: english ? "en" : "ar", url: base }]);
      const page = await context.newPage();
      await page.clock.setFixedTime(date);
      let posts = 0;
      let receipt;
      await page.route("**/api/rsvp", async route => {
        if (route.request().method() !== "POST") {
          await route.fulfill({ json: receipt ? { state: "recorded", receipt } : { state: "available" } });
          return;
        }
        posts++;
        if (posts === 1) {
          await route.fulfill({ status: 503, json: { code: "unavailable" } });
          return;
        }
        const submitted = route.request().postDataJSON();
        receipt = { name: submitted.name, attending: submitted.attending, hasMessage: Boolean(submitted.message) };
        await route.fulfill({ json: { state: "recorded", receipt } });
      });

      async function openEnvelope() {
        await page.waitForFunction(() => Object.keys(document.querySelector(".wax-seal") ?? {}).some(key => key.startsWith("__reactProps")));
        await page.locator(".wax-seal").click();
        await page.locator(".invitation-frame[data-deck-ready]").waitFor();
      }

      await page.goto(base, { waitUntil: "domcontentloaded" });
      await openEnvelope();
      assert.equal(await page.locator("main > section[data-chapter]").count(), 4);
      const markers = page.getByRole("navigation", { name: english ? "Invitation chapters" : "أقسام الدعوة" });
      const dateMarker = markers.getByRole("button", { name: english ? "Wedding date" : "موعد الزفاف" });
      await dateMarker.press("Enter");
      await page.locator('[data-marker="date"][aria-current="step"]').waitFor();
      await page.waitForFunction(() => document.querySelector("audio").currentTime > 0);
      await page.locator("audio").evaluate(audio => { window.originalWeddingPlayer = audio; });
      assert.equal(await page.locator(".event-time").textContent(), "3:00 PM");
      const expected = english ? ["00", "00", "01", "00"] : ["٠٠", "٠٠", "٠١", "٠٠"];
      await page.waitForFunction(digits => Array.from(document.querySelectorAll(".countdown-digit"))
        .map(digit => digit.textContent).join(",") === digits.join(","), expected);
      assert.equal(new URL(await page.locator(".calendar-options a").last().getAttribute("href")).searchParams.get("dates"),
        "20270122T130000Z/20270122T130000Z");
      await page.clock.setFixedTime(new Date("2027-01-22T13:00:00Z"));
      await page.getByText(english ? "The day has arrived" : "حلّ يوم الزفاف", { exact: true }).waitFor();

      const nameField = page.locator("#guest-name");
      const guestName = `Sample Guest ${randomUUID().slice(0, 8)}`;
      await nameField.fill(guestName);
      await page.locator("#guest-note").fill("Sample wish");
      await page.getByRole("button", { name: switchLabel, exact: true }).click();
      await page.locator(`html[dir=${direction}]`).waitFor();
      await page.locator(".language-doors").waitFor({ state: "detached" });
      assert.equal(await nameField.inputValue(), guestName);
      assert.equal(await page.locator("#guest-note").inputValue(), "Sample wish");
      assert.ok(await page.locator("audio").evaluate(audio => audio === window.originalWeddingPlayer && !audio.paused));

      await page.locator(".guestbook-option").nth(english ? 0 : 1).click();
      const submit = page.locator(".guestbook-send");
      await submit.click();
      await page.locator(".rsvp-feedback").waitFor();
      assert.equal(await nameField.inputValue(), guestName);
      await submit.evaluate(button => { button.click(); button.click(); });
      await page.locator(".rsvp-receipt").waitFor();
      assert.equal(await page.locator(".rsvp-receipt bdi").textContent(), guestName);
      assert.equal(posts, 2);
      assert.equal(new URL(page.url()).hash, "");
      await page.reload({ waitUntil: "domcontentloaded" });
      await openEnvelope();
      await page.locator(".rsvp-receipt").waitFor();
      assert.equal(await nameField.isVisible(), false);
      assert.equal(posts, 2);
    } finally {
      await browser.close();
    }
  });
}
