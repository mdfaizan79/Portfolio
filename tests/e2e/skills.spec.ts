import { test, expect } from "@playwright/test";

test.describe("Skills routing map", () => {
  test.use({ reducedMotion: "reduce" });

  test("maps React to both projects and not to the TCS role", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const section = page.locator("#skills");

    await expect(page.locator("#skill-routing-heading")).toHaveText("React");
    const panel = section.locator("#skill-routing-heading").locator("..");

    await expect(
      section.getByText("Mapped to the roles and projects highlighted below."),
    ).toBeVisible();
    await expect(panel.locator('[data-destination-id="mockinterviewai"]')).toContainText(
      "Applied",
    );
    await expect(panel.locator('[data-destination-id="family-care"]')).toContainText(
      "Applied",
    );
    await expect(panel.locator('[data-destination-id="tcs"]')).toContainText(
      "Not mapped",
    );

    // Desktop connector trace: two applied destinations → two traced paths.
    await expect(section.locator("[data-trace-path]")).toHaveCount(2);

    // No proficiency percentages anywhere in the section.
    await expect(section.getByText(/\d+\s?%/)).toHaveCount(0);
  });

  test("selecting a skill updates mapping, and unmapped skills say so explicitly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const section = page.locator("#skills");

    const docker = section.getByRole("button", { name: "Docker", exact: true });
    await docker.click();
    await expect(docker).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#skill-routing-heading")).toHaveText("Docker");
    await expect(
      section.locator('[data-destination-id="mockinterviewai"]'),
    ).toContainText("Applied");
    await expect(
      section.locator('[data-destination-id="family-care"]'),
    ).toContainText("Not mapped");
    await expect(section.locator('[data-destination-id="tcs"]')).toContainText(
      "Not mapped",
    );
    await expect(section.locator("[data-trace-path]")).toHaveCount(1);

    const python = section.getByRole("button", { name: "Python", exact: true });
    await python.click();
    await expect(page.locator("#skill-routing-heading")).toHaveText("Python");
    await expect(
      section.getByText(
        "No mapped project or role — this skill is listed without a specific portfolio proof point.",
      ),
    ).toBeVisible();
    for (const id of ["tcs", "mockinterviewai", "family-care"]) {
      await expect(
        section.locator(`[data-destination-id="${id}"]`),
      ).toContainText("Not mapped");
    }
    await expect(section.locator("[data-trace-path]")).toHaveCount(0);
    await expect(
      section.getByRole("status").filter({ hasText: "Python" }),
    ).toContainText("no mapped project or role");

    // An avionics skill maps only to the TCS role.
    const matlab = section.getByRole("button", { name: "MATLAB", exact: true });
    await matlab.click();
    await expect(page.locator("#skill-routing-heading")).toHaveText("MATLAB");
    await expect(section.locator('[data-destination-id="tcs"]')).toContainText(
      "Applied",
    );
    await expect(
      section.locator('[data-destination-id="mockinterviewai"]'),
    ).toContainText("Not mapped");
    await expect(section.locator("[data-trace-path]")).toHaveCount(1);
  });

  test("search narrows the lanes and clears cleanly", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const section = page.locator("#skills");
    const search = section.getByRole("searchbox", { name: "Search skills" });

    await expect(section.getByRole("heading", { name: "Languages" })).toBeVisible();
    await expect(section.getByRole("heading", { name: "AI & LLM" })).toBeVisible();
    await expect(
      section.getByRole("heading", { name: "Avionics & Safety" }),
    ).toBeVisible();

    await search.fill("gemini");
    await expect(section.getByText("1 of 50 skills match")).toBeVisible();
    await expect(section.getByRole("heading", { name: "AI & LLM" })).toBeVisible();
    await expect(section.getByRole("heading", { name: "Languages" })).toHaveCount(0);
    await expect(
      section.getByRole("button", { name: "Gemini", exact: true }),
    ).toBeVisible();

    await section
      .getByRole("button", { name: "Clear skill search" })
      .click();
    await expect(search).toHaveValue("");
    await expect(section.getByRole("heading", { name: "Languages" })).toBeVisible();

    await search.fill("zzzz-no-skill");
    await expect(section.getByText(/No skills match/)).toBeVisible();
    await section.getByRole("button", { name: "Clear search" }).click();
    await expect(section.getByRole("heading", { name: "Languages" })).toBeVisible();
  });

  test("mobile shows inline Applied-in notes and no connector trace", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/", { waitUntil: "networkidle" });
    const section = page.locator("#skills");

    const docker = section.getByRole("button", { name: "Docker", exact: true });
    await docker.scrollIntoViewIfNeeded();
    await docker.click();
    await expect(section.getByText("Applied in: MockInterviewAI")).toBeVisible();

    const python = section.getByRole("button", { name: "Python", exact: true });
    await python.click();
    await expect(
      section.getByText("Applied in: No mapped project or role"),
    ).toBeVisible();

    // Connector layer is desktop only and draws no paths at mobile widths.
    await expect(section.locator("[data-trace-path]")).toHaveCount(0);
    const svgDisplay = await section
      .locator("svg.z-20")
      .evaluate((node) => getComputedStyle(node).display);
    expect(svgDisplay).toBe("none");

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
