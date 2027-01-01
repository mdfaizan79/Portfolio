import { test, expect, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const VIEWPORTS = [
  { name: "mobile 360", width: 360, height: 780 },
  { name: "tablet 768", width: 768, height: 1024 },
  { name: "laptop 1024", width: 1024, height: 768 },
  { name: "desktop 1440", width: 1440, height: 900 },
];

const THEMES = ["dark", "light"] as const;

async function expectAccessible(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const details = results.violations
    .map((violation) => {
      const targets = violation.nodes
        .slice(0, 4)
        .map((node) => node.target.join(" "))
        .join(", ");
      return `- ${violation.id} [${violation.impact}] ${violation.help}: ${violation.nodes.length} node(s) → ${targets}`;
    })
    .join("\n");
  expect(details, `${label} has no axe violations`).toBe("");
}

async function openAt(
  page: Page,
  path: string,
  options: { width?: number; height?: number; theme: "dark" | "light" },
) {
  await page.setViewportSize({
    width: options.width ?? 1440,
    height: options.height ?? 900,
  });
  await page.emulateMedia({
    colorScheme: options.theme,
    reducedMotion: "reduce",
  });
  await page.goto(path, { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", options.theme);
}

async function expectTargetSize(locator: Locator, label: string) {
  const count = await locator.count();
  expect(count, `${label} exists`).toBeGreaterThan(0);
  let checked = 0;
  for (let index = 0; index < count; index += 1) {
    const node = locator.nth(index);
    if (!(await node.isVisible())) continue;
    checked += 1;
    const box = await node.boundingBox();
    expect(box, `${label} #${index + 1} has a box`).not.toBeNull();
    expect(box!.width, `${label} #${index + 1} width`).toBeGreaterThanOrEqual(43.5);
    expect(box!.height, `${label} #${index + 1} height`).toBeGreaterThanOrEqual(43.5);
  }
  expect(checked, `${label} has at least one visible control`).toBeGreaterThan(0);
}

/* -------------------------------------------------------------------------- */
/*  Automated accessibility scans                                             */
/* -------------------------------------------------------------------------- */

test.describe("Accessibility scans", () => {
  test.describe.configure({ timeout: 90_000 });
  test.use({ reducedMotion: "reduce" });

  for (const viewport of VIEWPORTS) {
    for (const theme of THEMES) {
      test(`home page is accessible at ${viewport.name} (${theme})`, async ({
        page,
      }) => {
        await openAt(page, "/", { ...viewport, theme });
        await expectAccessible(page, `home ${viewport.name} ${theme}`);
      });
    }
  }

  for (const slug of ["mockinterviewai", "family-care"]) {
    for (const theme of THEMES) {
      test(`${slug} case study is accessible at 1440 (${theme})`, async ({
        page,
      }) => {
        await openAt(page, `/projects/${slug}`, { theme });
        await expectAccessible(page, `${slug} ${theme}`);
      });
    }
  }

  for (const theme of THEMES) {
    test(`404 page is accessible at 1440 (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      const response = await page.goto("/missing-page", { waitUntil: "networkidle" });
      expect(response?.status()).toBe(404);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expectAccessible(page, `404 ${theme}`);
    });

    test(`styleguide is accessible at 1440 (${theme})`, async ({ page }) => {
      await openAt(page, "/styleguide", { theme });
      await expectAccessible(page, `styleguide ${theme}`);
    });

    test(`filtered projects view is accessible (${theme})`, async ({ page }) => {
      await openAt(page, "/?filter=ai", { theme });
      await expect(page.getByText("Showing 1 of 2 projects")).toBeVisible();
      await expectAccessible(page, `filtered projects ${theme}`);
    });
  }

  for (const theme of THEMES) {
    test(`mobile menu open state is accessible at 360 (${theme})`, async ({
      page,
    }) => {
      await openAt(page, "/", { width: 360, height: 780, theme });
      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.getByRole("dialog", { name: "Site menu" })).toBeVisible();
      await expectAccessible(page, `mobile menu ${theme}`);
    });

    test(`command palette open state is accessible at 1440 (${theme})`, async ({
      page,
    }) => {
      await openAt(page, "/", { theme });
      await page.keyboard.press("Control+K");
      const dialog = page.getByRole("dialog", { name: "Command palette" });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("option").first()).toBeVisible();
      await expectAccessible(page, `command palette ${theme}`);
    });

    test(`command palette is accessible at 360 (${theme})`, async ({ page }) => {
      await openAt(page, "/", { width: 360, height: 780, theme });
      await page.keyboard.press("Control+K");
      const dialog = page.getByRole("dialog", { name: "Command palette" });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("option").first()).toBeVisible();
      await expectAccessible(page, `command palette 360 ${theme}`);
    });

    test(`chat open state is accessible at 1440 (${theme})`, async ({ page }) => {
      await openAt(page, "/", { theme });
      await page
        .getByRole("button", { name: "Ask about Faizan", exact: true })
        .click();
      const dialog = page.getByRole("dialog", { name: "Ask about Faizan" });
      await expect(dialog).toBeVisible();
      await expectAccessible(page, `chat ${theme}`);
    });

    test(`contact validation errors are accessible at 1440 (${theme})`, async ({
      page,
    }) => {
      await openAt(page, "/", { theme });
      const form = page.locator("#contact form");
      await form.scrollIntoViewIfNeeded();
      await form.getByRole("button", { name: "Send message" }).click();
      await expect(form.getByText("Please enter your name.")).toBeVisible();
      await expectAccessible(page, `contact errors ${theme}`);
    });

    test(`gallery lightbox open state is accessible at 1440 (${theme})`, async ({
      page,
    }) => {
      await openAt(page, "/projects/mockinterviewai", { theme });
      const tile = page
        .locator("#gallery")
        .getByRole("button", { name: /Open image 1 of 3/ });
      await tile.scrollIntoViewIfNeeded();
      await tile.click();
      await expect(
        page.getByRole("dialog", { name: "MockInterviewAI gallery image viewer" }),
      ).toBeVisible();
      await expectAccessible(page, `lightbox ${theme}`);
    });
  }

  test("chat error state is accessible at 1440 (light)", async ({ page }) => {
    await page.route("**/api/chat", async (route) => {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error:
            "The assistant isn't connected on this deployment yet. You can email mdfaizan7707@gmail.com directly.",
        }),
      });
    });
    await openAt(page, "/", { theme: "light" });
    await page
      .getByRole("button", { name: "Ask about Faizan", exact: true })
      .click();
    const dialog = page.getByRole("dialog", { name: "Ask about Faizan" });
    await dialog
      .getByRole("button", { name: "What does Faizan do at TCS?" })
      .click();
    await expect(dialog.getByRole("alert")).toBeVisible();
    await expectAccessible(page, "chat error state light");
  });

  test("contact success state is accessible at 1440 (light)", async ({
    page,
  }) => {
    await page.route("**/api/contact", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, simulated: true }),
      });
    });
    await openAt(page, "/", { theme: "light" });
    const form = page.locator("#contact form");
    await form.scrollIntoViewIfNeeded();
    await form.getByLabel("Name", { exact: true }).fill("Test Person");
    await form.getByLabel("Email", { exact: true }).fill("test@example.com");
    await form.getByLabel("Subject", { exact: true }).fill("Hello there");
    await form
      .getByLabel("Message", { exact: true })
      .fill("This is a test message body for the contact form.");
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(
      page.getByRole("heading", { name: "Message sent" }),
    ).toBeVisible();
    await expectAccessible(page, "contact success state light");
  });
});

/* -------------------------------------------------------------------------- */
/*  44px touch targets                                                        */
/* -------------------------------------------------------------------------- */

test.describe("Touch targets", () => {
  test.use({ reducedMotion: "reduce" });

  test("home page primary controls meet the 44px minimum at 360", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/", { waitUntil: "networkidle" });

    await expectTargetSize(page.locator("header a:visible"), "header logo link");
    await expectTargetSize(page.locator("header button:visible"), "header button");
    await expectTargetSize(
      page.locator("#top a:visible, #top button:visible"),
      "hero action",
    );
    await expectTargetSize(
      page.locator('#projects [role="group"] button:visible'),
      "project filter",
    );
    await expectTargetSize(page.locator("#skills button:visible"), "skill chip/control");
    await expectTargetSize(page.locator("#skills input:visible"), "skill search input");
    await expectTargetSize(
      page.locator("#skills a:visible"),
      "skill destination link",
    );
    await expectTargetSize(
      // Exclude the visually hidden honeypot field; it is not a user control.
      page.locator(
        '#contact form input:not([name="company"]):visible, #contact form textarea:visible',
      ),
      "contact field",
    );
    await expectTargetSize(
      page.locator("#contact form button:visible, #contact button:visible"),
      "contact button",
    );
    await expectTargetSize(page.locator("footer button:visible"), "footer button");
    await expectTargetSize(page.locator('footer nav a:visible'), "footer nav link");
    await expectTargetSize(
      page.locator('footer a[href^="mailto:"]:visible'),
      "footer email link",
    );
  });

  test("overlay controls meet the 44px minimum at 360", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Command palette (opened from the mobile header icon).
    await page.keyboard.press("Control+K");
    const palette = page.getByRole("dialog", { name: "Command palette" });
    await expect(palette).toBeVisible();
    await expectTargetSize(
      palette.locator('[role="option"]:visible'),
      "palette option",
    );
    await page.keyboard.press("Escape");
    await expect(palette).toHaveCount(0);

    // Chat panel.
    await page
      .getByRole("button", { name: "Ask about Faizan", exact: true })
      .click();
    const chat = page.getByRole("dialog", { name: "Ask about Faizan" });
    await expect(chat).toBeVisible();
    await expectTargetSize(chat.locator("button:visible"), "chat button");
    await expectTargetSize(
      chat.locator("textarea:visible"),
      "chat textarea",
    );
    await page.keyboard.press("Escape");
    await expect(chat).toHaveCount(0);

    // Mobile menu.
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Site menu" });
    await expect(menu).toBeVisible();
    await expectTargetSize(menu.locator("button:visible"), "mobile menu button");
    await expectTargetSize(menu.locator("a:visible"), "mobile menu link");
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
  });

  test("case study controls meet the 44px minimum at 360", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/projects/mockinterviewai", { waitUntil: "networkidle" });

    await expectTargetSize(
      page.locator('nav[aria-label="Breadcrumb"] a:visible'),
      "breadcrumb link",
    );
    await expectTargetSize(
      page.locator('#gallery button:visible'),
      "gallery tile",
    );
    const tile = page
      .locator("#gallery")
      .getByRole("button", { name: /Open image 1 of 3/ });
    await tile.scrollIntoViewIfNeeded();
    await tile.click();
    const viewer = page.getByRole("dialog", {
      name: "MockInterviewAI gallery image viewer",
    });
    await expect(viewer).toBeVisible();
    await expectTargetSize(viewer.locator("button:visible"), "lightbox button");
    await page.keyboard.press("Escape");
    await expect(viewer).toHaveCount(0);

    await expectTargetSize(
      page
        .getByRole("navigation", { name: "More case studies" })
        .locator("a:visible"),
      "case-study pager link",
    );
  });
});
