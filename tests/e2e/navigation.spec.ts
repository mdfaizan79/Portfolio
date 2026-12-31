import { test, expect, type Page } from "@playwright/test";

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
  // Wait until React has hydrated the header (and with it the palette's
  // window-level shortcut listener) before sending raw key presses.
  await page.waitForFunction(() => {
    const control = document.querySelector("header button");
    return Boolean(
      control &&
        Object.keys(control).some((key) => key.startsWith("__reactFiber$")),
    );
  });
}

async function openPaletteWithKeyboard(page: Page) {
  await page.keyboard.press("Control+K");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await expect(dialog).toBeVisible();
  return dialog;
}

async function searchPalette(page: Page, query: string) {
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const input = dialog.getByRole("combobox");
  await expect(input).toBeFocused();
  await input.fill(query);
  return dialog;
}

test.describe("Command palette", () => {
  test.use({ reducedMotion: "reduce" });

  test("toggles with Ctrl+K, opens from the header button, and jumps to a section with the keyboard", async ({
    page,
  }) => {
    await gotoHydrated(page, "/");
    const dialog = page.getByRole("dialog", { name: "Command palette" });

    await page.keyboard.press("Control+K");
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox");
    await expect(input).toBeFocused();

    // Pressing the shortcut again closes it.
    await page.keyboard.press("Control+K");
    await expect(dialog).toHaveCount(0);

    // Header button opens it too.
    await page.getByRole("button", { name: /Jump to…/ }).click();
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();

    await input.fill("experience");
    const option = dialog.getByRole("option", { name: /Experience/ });
    await expect(option).toBeVisible();
    await expect(dialog.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("Enter");

    await expect(dialog).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => window.location.hash))
      .toBe("#experience");
    await expect
      .poll(() =>
        page.locator("#experience").evaluate((el) => el.getBoundingClientRect().top),
      )
      .toBeLessThan(200);
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeGreaterThan(100);
  });

  test("Escape closes the palette", async ({ page }) => {
    await gotoHydrated(page, "/");
    const dialog = await openPaletteWithKeyboard(page);
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("switches the color theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await gotoHydrated(page, "/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "dark");

    await openPaletteWithKeyboard(page);
    const dialog = await searchPalette(page, "theme");
    const option = dialog.getByRole("option", { name: /Switch color theme/ });
    await expect(option).toBeVisible();
    await option.click();

    await expect(dialog).toHaveCount(0);
    await expect(html).toHaveAttribute("data-theme", "light");

    // Switching back works from the palette as well.
    await openPaletteWithKeyboard(page);
    await searchPalette(page, "theme");
    await page.keyboard.press("Enter");
    await expect(html).toHaveAttribute("data-theme", "dark");
  });

  test("copies the email address and confirms with a toast", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await gotoHydrated(page, "/");

    await openPaletteWithKeyboard(page);
    const dialog = await searchPalette(page, "copy");
    const option = dialog.getByRole("option", { name: /Copy email address/ });
    await expect(option).toBeVisible();
    await option.click();

    await expect(dialog).toHaveCount(0);
    const toast = page.getByRole("status").filter({ hasText: "Email copied" });
    await expect(toast).toBeVisible();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe("mdfaizan7707@gmail.com");
  });

  test("download resume explains that the PDF is pending instead of navigating", async ({
    page,
  }) => {
    await gotoHydrated(page, "/");
    await openPaletteWithKeyboard(page);
    const dialog = await searchPalette(page, "resume");
    const option = dialog.getByRole("option", { name: /Download resume/ });
    await expect(option).toContainText("pending");
    await expect(option).toBeVisible();
    await page.keyboard.press("Enter");

    await expect(dialog).toHaveCount(0);
    await expect(
      page
        .getByRole("status")
        .filter({
          hasText:
            "Resume PDF is pending — email mdfaizan7707@gmail.com for a copy.",
        }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test("Ask about Faizan opens the assistant from the palette", async ({ page }) => {
    await gotoHydrated(page, "/");
    await openPaletteWithKeyboard(page);
    const dialog = await searchPalette(page, "assistant");
    const option = dialog.getByRole("option", { name: /Ask about Faizan/ });
    await expect(option).toBeVisible();
    await option.click();

    await expect(dialog).toHaveCount(0);
    const chat = page.getByRole("dialog", { name: "Ask about Faizan" });
    await expect(chat).toBeVisible();
    await expect(
      chat.getByRole("textbox", { name: "Ask a question about Faizan" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(chat).toHaveCount(0);
  });

  test("opens a case study from the palette", async ({ page }) => {
    await gotoHydrated(page, "/");
    await openPaletteWithKeyboard(page);
    const dialog = await searchPalette(page, "mockinterview");
    const option = dialog.getByRole("option", { name: /MockInterviewAI/ });
    await expect(option).toBeVisible();
    await option.click();

    await expect(page).toHaveURL(/\/projects\/mockinterviewai$/);
    await expect(dialog).toHaveCount(0);
    await expect(
      page.getByRole("heading", { level: 1, name: "MockInterviewAI" }),
    ).toBeVisible();
  });

  test("navigates back to a home section from a case study page", async ({ page }) => {
    await gotoHydrated(page, "/projects/mockinterviewai");
    await openPaletteWithKeyboard(page);
    const dialog = await searchPalette(page, "contact");
    const option = dialog.getByRole("option", { name: /^Contact/ });
    await expect(option).toBeVisible();
    await option.click();

    await expect(page).toHaveURL(/\/#contact$/);
    await expect(dialog).toHaveCount(0);
    await expect(
      page.getByRole("heading", {
        name: /Let's talk about embedded systems, full-stack products/,
      }),
    ).toBeVisible();
  });
});

test.describe("Header and mobile menu", () => {
  test.use({ reducedMotion: "reduce" });

  test("desktop navigation replaces the menu button at 1024px and up", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();

    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  });

  test("mobile menu traps focus, closes on Escape, and restores focus to the trigger", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/");

    const trigger = page.getByRole("button", { name: "Open menu" });
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const closeButton = dialog.getByRole("button", { name: "Close menu" });
    await expect(closeButton).toBeFocused();

    for (let index = 0; index < 14; index += 1) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => {
        const active = document.activeElement;
        const panel = document.querySelector('[role="dialog"][aria-label="Site menu"]');
        return Boolean(active && panel && panel.contains(active));
      });
      expect(inside, `focus stays inside after Tab #${index + 1}`).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("choosing a section in the mobile menu closes it and scrolls to the section", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();

    const skillsLink = dialog.getByRole("link", { name: /Skills/ });
    await expect(skillsLink).toBeVisible();
    await skillsLink.scrollIntoViewIfNeeded();
    await skillsLink.click();

    await expect(dialog).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => window.location.hash))
      .toBe("#skills");
    await expect
      .poll(() =>
        page.locator("#skills").evaluate((el) => el.getBoundingClientRect().top),
      )
      .toBeLessThan(200);
  });

  test("mobile menu section links navigate to the home page from a case study", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/projects/mockinterviewai");

    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    const projectsLink = dialog.getByRole("link", { name: /Projects/ });
    await projectsLink.scrollIntoViewIfNeeded();
    await projectsLink.click();

    await expect(page).toHaveURL(/\/#projects$/);
    await expect(dialog).toHaveCount(0);
    await expect(
      page.getByRole("heading", { level: 1, name: "MD Faizan" }),
    ).toBeVisible();
  });

  test("footer back-to-top returns to the top of the page", async ({ page }) => {
    await page.goto("/");
    const backToTop = page.getByRole("button", { name: "Back to top" });
    await backToTop.scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
    await backToTop.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});
