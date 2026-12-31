import { test, expect } from "@playwright/test";

test.describe("Projects", () => {
  test.use({ reducedMotion: "reduce" });

  test("featured projects, stack facts, and honest pending links", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#projects");

    await expect(
      section.getByRole("heading", { name: "MockInterviewAI" }),
    ).toBeVisible();
    await expect(
      section.getByRole("heading", { name: "Family Care" }),
    ).toBeVisible();

    // Facts for MockInterviewAI.
    await expect(section.getByText("AI interview practice").first()).toBeVisible();
    await expect(section.getByText("Gemini API").first()).toBeVisible();
    await expect(section.getByText("Docker").first()).toBeVisible();
    await expect(section.getByText("Nginx").first()).toBeVisible();

    // Facts for Family Care.
    await expect(section.getByText("Healthcare web app").first()).toBeVisible();
    await expect(section.getByText("REST APIs").first()).toBeVisible();

    // Demo / code links are labelled pending when not supplied.
    const pendingDemo = section.getByText("Live demo").first();
    await expect(pendingDemo).toBeVisible();
    await expect(section.getByText("Source code").first()).toBeVisible();

    // Case-study links exist for both projects.
    await expect(
      section.getByRole("link", { name: /Read the MockInterviewAI case study/i }).first(),
    ).toBeVisible();
    await expect(
      section.getByRole("link", { name: /Read the Family Care case study/i }).first(),
    ).toBeVisible();
  });

  test("filters sync with the URL, hide non-matching projects, and restore All without a param", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#projects");
    const group = section.getByRole("group", { name: "Filter projects" });
    const all = group.getByRole("button", { name: /^All/ });
    const ai = group.getByRole("button", { name: /^AI/ });
    const fullstack = group.getByRole("button", { name: /^Full-stack/ });
    const healthcare = group.getByRole("button", { name: /^Healthcare/ });
    const count = section.getByText(/Showing \d of \d projects/);

    const mockInterviewHeading = section.getByRole("heading", {
      name: "MockInterviewAI",
    });
    const familyCareHeading = section.getByRole("heading", {
      name: "Family Care",
    });

    await expect(count).toHaveText("Showing 2 of 2 projects");
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await expect(mockInterviewHeading).toBeVisible();
    await expect(familyCareHeading).toBeVisible();

    await healthcare.click();
    await expect(page).toHaveURL(/\/\?filter=healthcare$/);
    await expect(healthcare).toHaveAttribute("aria-pressed", "true");
    await expect(all).toHaveAttribute("aria-pressed", "false");
    await expect(count).toHaveText("Showing 1 of 2 projects");
    await expect(familyCareHeading).toBeVisible();
    await expect(mockInterviewHeading).toHaveCount(0);

    await ai.click();
    await expect(page).toHaveURL(/\/\?filter=ai$/);
    await expect(ai).toHaveAttribute("aria-pressed", "true");
    await expect(count).toHaveText("Showing 1 of 2 projects");
    await expect(mockInterviewHeading).toBeVisible();
    await expect(familyCareHeading).toHaveCount(0);

    await fullstack.click();
    await expect(page).toHaveURL(/\/\?filter=fullstack$/);
    await expect(count).toHaveText("Showing 2 of 2 projects");
    await expect(mockInterviewHeading).toBeVisible();
    await expect(familyCareHeading).toBeVisible();

    await all.click();
    await expect(page).not.toHaveURL(/filter=/);
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await expect(count).toHaveText("Showing 2 of 2 projects");
  });

  test("adopts URL changes from browser history (popstate)", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    // Wait until React has hydrated the filter controls so the popstate
    // listener is attached before dispatching a synthetic history event.
    await page.waitForFunction(() => {
      const control = document.querySelector('#projects [role="group"] button');
      return Boolean(
        control &&
          Object.keys(control).some((key) => key.startsWith("__reactFiber$")),
      );
    });
    await page.waitForTimeout(150);
    const section = page.locator("#projects");
    const count = section.getByText(/Showing \d of \d projects/);

    await page.evaluate(() => {
      window.history.replaceState(window.history.state, "", "/?filter=ai");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    await expect(count).toHaveText("Showing 1 of 2 projects");
    await expect(
      section.getByRole("button", { name: /^AI/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      section.getByRole("heading", { name: "MockInterviewAI" }),
    ).toBeVisible();
    await expect(
      section.getByRole("heading", { name: "Family Care" }),
    ).toHaveCount(0);

    await page.evaluate(() => {
      window.history.replaceState(window.history.state, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    await expect(count).toHaveText("Showing 2 of 2 projects");
    await expect(
      section.getByRole("button", { name: /^All/ }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("server-renders a valid filter from the query string and falls back on invalid values", async ({
    page,
  }) => {
    await page.goto("/?filter=ai");
    const section = page.locator("#projects");
    await expect(section.getByText(/Showing 1 of 2 projects/)).toBeVisible();
    await expect(
      section.getByRole("button", { name: /^AI/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      section.getByRole("heading", { name: "MockInterviewAI" }),
    ).toBeVisible();

    await page.goto("/?filter=not-a-filter");
    await expect(section.getByText(/Showing 2 of 2 projects/)).toBeVisible();
    await expect(
      section.getByRole("button", { name: /^All/ }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("GitHub strip is labelled and never invents repositories", async ({
    page,
  }) => {
    await page.goto("/");
    const strip = page.locator(
      'section[aria-labelledby="github-strip-heading"]',
    );
    await expect(strip).toBeVisible();
    await expect(
      strip.getByRole("heading", { name: "GitHub repositories" }),
    ).toBeVisible();

    // Either the honest "pending" fallback (no GITHUB_USERNAME) or real
    // repository links fetched from GitHub.
    const fallback = strip.getByText(
      "GitHub repositories will appear here once the profile is linked.",
    );
    const repoLinks = strip.locator('ul a[href^="https://github.com/"]');
    const unavailable = strip.getByText(
      /GitHub repositories are temporarily unavailable/,
    );
    await expect(fallback.or(repoLinks.first()).or(unavailable).first()).toBeVisible();
  });

  test("project visual link opens the matching case study", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#projects");
    await section
      .getByRole("link", { name: /Read the MockInterviewAI case study/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/projects\/mockinterviewai$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "MockInterviewAI" }),
    ).toBeVisible();
  });
});
