import { test, expect } from "@playwright/test";

test.describe("Case studies", () => {
  test("MockInterviewAI case study covers every required section", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/projects/mockinterviewai");

    await expect(
      page.getByRole("heading", { level: 1, name: "MockInterviewAI" }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText(
      "Home",
    );

    // Required section headings in order.
    const headingIds = await page
      .locator("main section[id], main section[aria-labelledby]")
      .evaluateAll((nodes) => nodes.map((node) => node.id).filter(Boolean));
    expect(headingIds).toEqual(
      expect.arrayContaining(["overview", "architecture", "features", "gallery"]),
    );

    await expect(page.locator("#overview")).toContainText(
      "PDF and DOCX resumes",
    );
    await expect(
      page.getByRole("heading", { name: "Problem and my role" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Problem", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "My role", exact: true })).toBeVisible();

    // Pending narrative copy is honest, never invented.
    await expect(page.getByText("Detail pending").first()).toBeVisible();
    await expect(
      page.getByText(/A written problem statement for MockInterviewAI hasn't been published yet/),
    ).toBeVisible();

    // Architecture: typed layers, nodes, edges, infrastructure, quality strip.
    const architecture = page.locator("#architecture");
    for (const layer of ["Client", "Application API", "AI & data"]) {
      await expect(
        architecture.getByRole("heading", { name: new RegExp(layer) }),
      ).toBeVisible();
    }
    for (const node of [
      "React + Tailwind",
      "OTP auth + JWT",
      "Rate limiting",
      "Resume parser",
      "Interview engine",
      "Evaluation & analytics",
      "Gemini API",
      "MongoDB",
    ]) {
      await expect(architecture.getByText(node).first()).toBeVisible();
    }
    await expect(architecture.getByRole("heading", { name: "Connections" })).toBeVisible();
    await expect(architecture.locator("ul").filter({ hasText: "Gemini API" }).first()).toBeVisible();
    await expect(architecture.getByText("Infrastructure")).toBeVisible();
    await expect(architecture.getByText("Docker", { exact: true })).toBeVisible();
    await expect(architecture.getByText("Nginx", { exact: true })).toBeVisible();

    const quality = architecture.getByRole("heading", { name: "Engineering quality" });
    await expect(quality).toBeVisible();
    for (const item of [
      "Automated tests",
      "CI pipeline",
      "Rate limiting",
      "Secure uploads",
    ]) {
      await expect(architecture.getByText(item, { exact: true }).first()).toBeVisible();
    }

    // Features and pending challenges/decisions.
    const features = page.locator("#features");
    await expect(
      features.getByText("Technical, HR, and voice interview modes", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(/A written list of challenges for MockInterviewAI hasn't been published yet/),
    ).toBeVisible();
    await expect(
      page.getByText(/A written list of trade-offs and decisions for MockInterviewAI hasn't been published yet/),
    ).toBeVisible();

    // Links are honest about missing demo/code URLs or point to real URLs.
    const demoPending = page.getByText("Live demo", { exact: true }).first();
    if (await demoPending.isVisible()) {
      await expect(page.getByText("pending").first()).toBeVisible();
    }

    // Prev/next navigation: MockInterviewAI is first → only Next exists.
    const pager = page.getByRole("navigation", { name: "More case studies" });
    await expect(pager).toContainText("Next case study");
    await expect(pager).toContainText("Family Care");
    await expect(pager).not.toContainText("Previous case study");

    // Contact CTA.
    await expect(
      page.getByRole("heading", {
        name: "Want to dig into MockInterviewAI or talk shop?",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Contact me", exact: true }),
    ).toBeVisible();
  });

  test("Family Care case study shows previous navigation and no unclaimed quality strip", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/projects/family-care");

    await expect(
      page.getByRole("heading", { level: 1, name: "Family Care" }),
    ).toBeVisible();
    await expect(page.locator("#overview")).toContainText(
      "appointment booking by date and time slot",
    );

    const architecture = page.locator("#architecture");
    await expect(
      architecture.getByRole("heading", { name: /REST API/ }),
    ).toBeVisible();
    for (const node of [
      "React + Tailwind",
      "Appointment booking",
      "Patient records",
      "Doctor availability",
      "MongoDB",
    ]) {
      await expect(architecture.getByText(node).first()).toBeVisible();
    }

    // No quality practices were supplied for Family Care, so none are claimed.
    await expect(architecture.getByText("Engineering quality")).toBeVisible();
    await expect(
      architecture.getByText(/No additional engineering-quality details have been supplied/),
    ).toBeVisible();

    // Pending screenshots are clearly labelled placeholders.
    await expect(
      page.locator("#gallery").getByText("Screenshot pending").first(),
    ).toBeVisible();
    await expect(
      page.locator("#gallery").getByText("Placeholder").first(),
    ).toBeVisible();

    const pager = page.getByRole("navigation", { name: "More case studies" });
    await expect(pager).toContainText("Previous case study");
    await expect(pager).toContainText("MockInterviewAI");
    await expect(pager).not.toContainText("Next case study");

    // Pager navigates to the previous case study.
    await pager.getByRole("link", { name: /MockInterviewAI/ }).click();
    await expect(page).toHaveURL(/\/projects\/mockinterviewai$/);
  });

  test("gallery lightbox supports next/previous, zoom, keyboard, focus trap, and Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/projects/mockinterviewai");
    const gallery = page.locator("#gallery");

    const firstTile = gallery.getByRole("button", { name: /Open image 1 of 3/ });
    await firstTile.scrollIntoViewIfNeeded();
    await firstTile.click();

    const dialog = page.getByRole("dialog", {
      name: "MockInterviewAI gallery image viewer",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
      "Interview flow — screenshot pending",
    );
    await expect(dialog.getByText("01 / 03")).toBeVisible();
    await expect(
      dialog.getByText("Illustrative placeholder · not a real screenshot"),
    ).toBeVisible();

    // Initial focus lands on Close; Tab stays trapped inside the dialog.
    await expect(
      dialog.getByRole("button", { name: "Close image viewer" }),
    ).toBeFocused();
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press("Tab");
      const focusInside = await page.evaluate(() => {
        const active = document.activeElement;
        const panel = document.querySelector('[role="dialog"][aria-modal="true"]');
        return Boolean(active && panel && panel.contains(active));
      });
      expect(focusInside).toBe(true);
    }

    // Next / previous via buttons.
    await dialog.getByRole("button", { name: "Next image" }).click();
    await expect(dialog).toContainText(
      "Evaluation and analytics — screenshot pending",
    );
    await expect(dialog.getByText("02 / 03")).toBeVisible();
    await dialog.getByRole("button", { name: "Previous image" }).click();
    await expect(dialog).toContainText("Interview flow — screenshot pending");

    // Zoom controls.
    const zoomLevel = dialog.locator('[aria-live="polite"]').filter({ hasText: "%" });
    await expect(zoomLevel).toHaveText("100%");
    await expect(dialog.getByRole("button", { name: "Zoom out" })).toBeDisabled();
    await expect(dialog.getByRole("button", { name: "Reset zoom" })).toBeDisabled();
    await dialog.getByRole("button", { name: "Zoom in" }).click();
    await expect(zoomLevel).toHaveText("150%");
    await dialog.getByRole("button", { name: "Reset zoom" }).click();
    await expect(zoomLevel).toHaveText("100%");

    // Keyboard: ArrowRight navigates, +/-/0 zoom.
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByText("02 / 03")).toBeVisible();
    await page.keyboard.press("+");
    await expect(zoomLevel).toHaveText("150%");
    await page.keyboard.press("0");
    await expect(zoomLevel).toHaveText("100%");

    // Escape closes and focus returns to the triggering tile.
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(firstTile).toBeFocused();
  });

  test("unknown case-study slug renders the Signal lost 404 page", async ({
    page,
  }) => {
    const response = await page.goto("/projects/unknown-project");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: /Signal lost/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Back home/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
