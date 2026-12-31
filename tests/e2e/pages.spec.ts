import { test, expect } from "@playwright/test";

const SITE_TITLE =
  "MD Faizan — Embedded Software & Full-Stack AI Engineer";
const SITE_DESCRIPTION =
  "Portfolio of MD Faizan, a Software Engineer building safety-critical embedded software for FADEC control systems at TCS and full-stack AI applications.";

test.describe("Metadata, structured data, and public routes", () => {
  test("home page exposes title, description, canonical, Open Graph, Twitter, and security headers", async ({
    page,
  }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(SITE_TITLE);
    await expect(page.locator('html')).toHaveAttribute("lang", "en");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      SITE_DESCRIPTION,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^http:\/\/localhost:3000\/?$/,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      SITE_TITLE,
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      "content",
      SITE_DESCRIPTION,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      /^http:\/\/localhost:3000\/?$/,
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "website",
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /\/opengraph-image/,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "index, follow",
    );

    const headers = response?.headers() ?? {};
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("home page JSON-LD describes the Person and WebSite without inventing social URLs", async ({
    page,
  }) => {
    await page.goto("/");
    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const parsed = blocks.map((text) => JSON.parse(text));
    const graph = parsed.flatMap((item) =>
      Array.isArray(item["@graph"]) ? item["@graph"] : [item],
    );

    const person = graph.find((item) => item["@type"] === "Person");
    expect(person).toBeTruthy();
    expect(person.name).toBe("MD Faizan");
    expect(person.jobTitle).toBe("Software Engineer");
    expect(person.email).toBe("mailto:mdfaizan7707@gmail.com");
    expect(person.worksFor).toMatchObject({ "@type": "Organization", name: "TCS" });
    expect(person.alumniOf).toMatchObject({
      "@type": "CollegeOrUniversity",
      name: "VIT Chennai",
    });
    expect(person.address).toMatchObject({ addressLocality: "Bengaluru" });
    expect(Array.isArray(person.knowsAbout)).toBe(true);
    expect(person.knowsAbout).toContain("React");
    expect(person.knowsAbout).toContain("MATLAB");
    expect(person.sameAs).toBeUndefined();

    const website = graph.find((item) => item["@type"] === "WebSite");
    expect(website).toMatchObject({
      name: "MD Faizan — Portfolio",
      url: "http://localhost:3000",
    });
  });

  test("case study pages set article metadata and CreativeWork JSON-LD", async ({
    page,
  }) => {
    await page.goto("/projects/mockinterviewai");
    await expect(page).toHaveTitle("MockInterviewAI — Case study · MD Faizan");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "http://localhost:3000/projects/mockinterviewai",
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "article",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "http://localhost:3000/projects/mockinterviewai",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /Practice technical, HR, and voice interviews/,
    );

    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const parsed = blocks.map((text) => JSON.parse(text));
    const graph = parsed.flatMap((item) =>
      Array.isArray(item["@graph"]) ? item["@graph"] : [item],
    );
    const work = graph.find((item) => item["@type"] === "CreativeWork");
    expect(work).toBeTruthy();
    expect(work.name).toBe("MockInterviewAI");
    expect(work.url).toBe("http://localhost:3000/projects/mockinterviewai");
    expect(work.creator).toEqual({ "@id": "http://localhost:3000/#person" });
    expect(work.keywords).toContain("Gemini API");
    expect(work.sameAs).toBeUndefined();
    expect(graph.some((item) => item["@type"] === "Person")).toBe(true);
  });

  test("Open Graph image and icon endpoints return real PNG images", async ({
    request,
  }) => {
    const og = await request.get("/opengraph-image");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
    const ogBody = await og.body();
    expect(ogBody.byteLength).toBeGreaterThan(1000);
    // PNG signature.
    expect(ogBody.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    // 1200x630 in the IHDR chunk.
    expect(ogBody.readUInt32BE(16)).toBe(1200);
    expect(ogBody.readUInt32BE(20)).toBe(630);

    const icon = await request.get("/icon");
    expect(icon.status()).toBe(200);
    expect(icon.headers()["content-type"]).toContain("image/png");
    const iconBody = await icon.body();
    expect(iconBody.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(iconBody.readUInt32BE(16)).toBe(64);
    expect(iconBody.readUInt32BE(20)).toBe(64);
  });

  test("manifest, robots.txt, and sitemap are served with the expected content", async ({
    request,
  }) => {
    const manifest = await request.get("/manifest.webmanifest");
    expect(manifest.status()).toBe(200);
    expect(manifest.headers()["content-type"]).toContain("application/manifest+json");
    expect(await manifest.json()).toMatchObject({
      name: "MD Faizan — Portfolio",
      short_name: "MD Faizan",
      start_url: "/",
      display: "standalone",
      theme_color: "#0E1A2B",
      background_color: "#0E1A2B",
      icons: [{ src: "/icon", sizes: "64x64", type: "image/png" }],
    });

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(robots.headers()["content-type"]).toContain("text/plain");
    const robotsText = await robots.text();
    expect(robotsText).toContain("User-Agent: *");
    expect(robotsText).toContain("Allow: /");
    expect(robotsText).toContain("Disallow: /api/");
    expect(robotsText).toContain("Disallow: /styleguide");
    expect(robotsText).toContain("Sitemap: http://localhost:3000/sitemap.xml");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(sitemap.headers()["content-type"]).toContain("application/xml");
    const xml = await sitemap.text();
    expect(xml).toContain("<loc>http://localhost:3000/</loc>");
    expect(xml).toContain(
      "<loc>http://localhost:3000/projects/mockinterviewai</loc>",
    );
    expect(xml).toContain("<loc>http://localhost:3000/projects/family-care</loc>");
    expect(xml).toContain("<lastmod>2026-12-30T00:00:00.000Z</lastmod>");
  });

  test("unknown routes return the Signal lost 404 page and noindex", async ({
    page,
  }) => {
    const response = await page.goto("/this-route-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle("Signal lost — page not found · MD Faizan");
    await expect(
      page.getByRole("heading", { level: 1, name: "Signal lost." }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page.getByRole("link", { name: "Back home" })).toBeVisible();
  });

  test("internal styleguide is served with noindex", async ({ page }) => {
    const response = await page.goto("/styleguide");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("Styleguide · MD Faizan");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    await expect(page.getByText("Internal · Noindex")).toBeVisible();
  });
});
