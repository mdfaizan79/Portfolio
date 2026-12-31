import { test, expect } from "@playwright/test";

test.describe("Experience", () => {
  test("presents the TCS role and a six-stage V-model", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#experience");
    await expect(
      section.getByRole("heading", { name: /Safety-critical embedded software/i }),
    ).toBeVisible();
    await expect(section.getByText("Software Engineer", { exact: false }).first()).toBeVisible();
    await expect(section.getByText("Bengaluru, India").first()).toBeVisible();
    await expect(section.getByText("Sept 2025 — Present").first()).toBeVisible();

    // Stage list has all six canonical stages.
    const stages = section.getByRole("button", {
      name: /Requirements|Design|Code generation|MIL|PIL|Verification/,
    });
    // The desktop diagram and mobile stepper both render; only one is visible.
    await expect(stages.filter({ visible: true }).or(stages)).not.toHaveCount(0);
    for (const label of [
      "Requirements",
      "Design",
      "Code generation",
      "MIL",
      "PIL",
      "Verification",
    ]) {
      await expect(
        section.getByRole("button", { name: new RegExp(label) }).filter({ visible: true }).first(),
      ).toBeVisible();
    }

    // Honest constraints + note.
    await expect(section.getByText("DO-178C Level A").first()).toBeVisible();
    await expect(section.getByText("MISRA C").first()).toBeVisible();
    await expect(
      section.getByText("Client and program names are intentionally omitted."),
    ).toBeVisible();
  });

  test("selecting a stage updates the work panel", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const section = page.locator("#experience");

    // Default stage is code generation.
    const panel = section.locator("#vmodel-panel");
    await expect(panel).toContainText("Code generation");
    await expect(panel).toContainText("Embedded Coder");

    const verification = section
      .getByRole("button", { name: /Verification/ })
      .filter({ visible: true })
      .first();
    await verification.click();
    await expect(verification).toHaveAttribute("aria-pressed", "true");
    await expect(panel).toContainText("Verification");
    await expect(panel).toContainText("MC/DC");
    await expect(panel).toContainText("Polyspace");

    const requirements = section
      .getByRole("button", { name: /Requirements/ })
      .filter({ visible: true })
      .first();
    await requirements.click();
    await expect(panel).toContainText("Requirement analysis");
    await expect(panel).toContainText("MATLAB");
  });

  test("mobile stepper switches stages and fits the viewport", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/", { waitUntil: "networkidle" });
    const section = page.locator("#experience");

    const pil = section
      .getByRole("button", { name: /PIL/ })
      .filter({ visible: true })
      .first();
    await pil.scrollIntoViewIfNeeded();
    await pil.click();
    await expect(pil).toHaveAttribute("aria-pressed", "true");
    await expect(section.locator("#vmodel-panel")).toContainText("PIL");
    await expect(section.locator("#vmodel-panel")).toContainText("Processor-in-the-loop");

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
