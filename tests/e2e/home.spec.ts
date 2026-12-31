import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile 360", width: 360, height: 780 },
  { name: "tablet 768", width: 768, height: 1024 },
  { name: "laptop 1024", width: 1024, height: 768 },
  { name: "desktop 1440", width: 1440, height: 900 },
];

test.describe("Home page", () => {
  test("hero states the positioning above the fold", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: "MD Faizan" }),
    ).toBeVisible();
    const hero = page.locator("#top");
    await expect(
      hero.getByText(
        "I build safety-critical embedded software and full-stack AI applications.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      hero.getByText(
        "Software Engineer with 1+ years at TCS in embedded software and safety-critical avionics, also building web and AI applications.",
      ),
    ).toBeVisible();

    // Signature simulation and honest labelling.
    const simulation = page.getByRole("complementary", {
      name: /Interactive turbine simulation/i,
    });
    await expect(simulation).toBeVisible();
    await expect(simulation.getByText("Illustrative simulation", { exact: true })).toBeVisible();
    await expect(
      simulation.getByText(/smoothed demo values — not real engine data/i),
    ).toBeVisible();

    // Primary actions.
    await expect(
      page.getByRole("link", { name: /View projects/i }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("button", { name: /Download resume/i })
        .or(page.getByRole("link", { name: /Download resume/i }))
        .first(),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Contact me/i })).toBeVisible();
  });

  test("server-rendered hero and static simulation work without JavaScript", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1280, height: 900 },
    });
    const page = await context.newPage();
    await page.goto(baseURL ?? "/");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "MD Faizan",
    );
    await expect(
      page.locator("#top").getByText(
        "I build safety-critical embedded software and full-stack AI applications.",
        { exact: true },
      ),
    ).toBeVisible();
    const simulation = page.getByRole("complementary", {
      name: /Interactive turbine simulation/i,
    });
    await expect(simulation.getByText("Static view")).toBeVisible();
    await expect(simulation.getByText("Illustrative simulation", { exact: true })).toBeVisible();

    // Core sections render without client JavaScript.
    for (const id of [
      "experience",
      "projects",
      "skills",
      "education",
      "contact",
    ]) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }

    await context.close();
  });

  test("sections follow the designed order", async ({ page }) => {
    await page.goto("/");
    const ids = await page
      .locator("main > section")
      .evaluateAll((nodes) => nodes.map((node) => node.id));
    expect(ids).toEqual([
      "top",
      "experience",
      "projects",
      "skills",
      "education",
      "contact",
    ]);
  });

  test("throttle lever updates the illustrative readouts from the keyboard", async ({
    page,
  }) => {
    await page.goto("/");
    const slider = page.getByRole("slider", {
      name: /Throttle lever/i,
    });
    await expect(slider).toHaveAttribute("aria-valuenow", "32");

    await slider.focus();
    await page.keyboard.press("End");
    await expect(slider).toHaveAttribute("aria-valuenow", "100");
    await expect(
      page.getByRole("complementary", { name: /turbine simulation/i }).getByText("100%", { exact: true }).first(),
    ).toBeVisible();

    await page.keyboard.press("Home");
    await expect(slider).toHaveAttribute("aria-valuenow", "0");
  });

  for (const viewport of VIEWPORTS) {
    test(`has no horizontal overflow at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      await page.goto("/", { waitUntil: "networkidle" });
      // Scroll through the page so lazy sections and effects have settled.
      await page.evaluate(async () => {
        const step = window.innerHeight * 0.8;
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(300);

      const dimensions = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(
        dimensions.clientWidth,
      );
    });
  }

  test("theme toggle switches between dark and light, persists, and uses the token values", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    const html = page.locator("html");
    const toggle = page
      .getByRole("button", { name: "Switch color theme" })
      .first();

    await expect(html).toHaveAttribute("data-theme", "dark");
    const darkBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--bg").trim(),
    );
    expect(darkBg.toLowerCase()).toBe("#0e1a2b");

    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", "light");
    const lightBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--bg").trim(),
    );
    expect(lightBg.toLowerCase()).toBe("#f3f7fb");

    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "light");

    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", "dark");
  });

  test("header condenses and reveals a blurred background after scrolling", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    // Wait for SmoothScroll (Lenis) to hydrate and take over wheel/scroll
    // handling before driving the window scroll position.
    await page.waitForFunction(() => Boolean((window as { __lenis?: unknown }).__lenis));
    const header = page.locator("header").first();
    await expect(header).toHaveClass(/bg-transparent/);
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(header).toHaveClass(/backdrop-blur-xl/);
    await expect(header).not.toHaveClass(/bg-transparent/);
  });

  test("skip link is hidden until focused, then jumps to main content", async ({
    page,
  }) => {
    await page.goto("/");
    const skip = page.getByRole("link", { name: "Skip to content" });
    const before = await skip.boundingBox();
    expect(before?.y ?? -1).toBeLessThan(0);

    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    const after = await skip.boundingBox();
    expect(after?.y ?? -1).toBeGreaterThanOrEqual(0);
  });
});

test.describe("Reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("keeps the static turbine poster and does not mount the 3D canvas", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const simulation = page.getByRole("complementary", {
      name: /Interactive turbine simulation/i,
    });
    await expect(simulation.getByText("Static view")).toBeVisible();

    // The lazy 3D path waits for an idle callback (~2.2s); confirm it never mounts.
    await page.waitForTimeout(2600);
    await expect(simulation.locator("canvas")).toHaveCount(0);

    const scrollBehavior = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    );
    expect(scrollBehavior).toBe("auto");
  });
});
