import {
  test,
  expect,
  type APIRequestContext,
  type Locator,
} from "@playwright/test";

const VALID = {
  name: "Test Person",
  email: "test@example.com",
  subject: "Hello there",
  message: "This is a test message body for the contact form.",
};

let ipCounter = 0;
function uniqueIp(label: string): string {
  ipCounter += 1;
  return `203.0.113.${label}-${Date.now()}-${ipCounter}`;
}

async function fillValidForm(form: Locator) {
  await form.getByLabel("Name", { exact: true }).fill(VALID.name);
  await form.getByLabel("Email", { exact: true }).fill(VALID.email);
  await form.getByLabel("Subject", { exact: true }).fill(VALID.subject);
  await form.getByLabel("Message", { exact: true }).fill(VALID.message);
}

async function submitValid(
  request: APIRequestContext,
  overrides: Record<string, unknown> = {},
) {
  return request.post("/api/contact", {
    headers: { "x-forwarded-for": uniqueIp("contact") },
    data: {
      ...VALID,
      startedAt: Date.now() - 5000,
      ...overrides,
    },
  });
}

test.describe("Contact form UI", () => {
  test.use({ reducedMotion: "reduce" });

  test("validates fields inline, focuses the first invalid input, and clears errors as they are fixed", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#contact");
    const form = section.locator("form");
    await section.scrollIntoViewIfNeeded();

    const name = form.getByLabel("Name", { exact: true });
    const email = form.getByLabel("Email", { exact: true });
    const subject = form.getByLabel("Subject", { exact: true });
    const message = form.getByLabel("Message", { exact: true });

    await form.getByRole("button", { name: "Send message" }).click();

    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(subject).toHaveAttribute("aria-invalid", "true");
    await expect(message).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByText("Please enter your name.")).toBeVisible();
    await expect(form.getByText("Please enter your email.")).toBeVisible();
    await expect(
      form.getByText("Subject must be at least 3 characters."),
    ).toBeVisible();
    await expect(
      form.getByText("Message must be at least 10 characters."),
    ).toBeVisible();

    // Live validation: a still-invalid value keeps the message, a valid one clears it.
    await name.fill("A");
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByText("Please enter your name.")).toBeVisible();
    await name.fill("Al");
    await expect(name).not.toHaveAttribute("aria-invalid", "true");
    await expect(form.getByText("Please enter your name.")).toHaveCount(0);

    // Blur validation for email format, then fix it.
    await email.fill("not-an-email");
    await email.blur();
    await expect(form.getByText("Enter a valid email address.")).toBeVisible();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await email.fill("al@example.com");
    await expect(form.getByText("Enter a valid email address.")).toHaveCount(0);
    await expect(email).not.toHaveAttribute("aria-invalid", "true");

    await subject.fill("He");
    await subject.blur();
    await expect(subject).toHaveAttribute("aria-invalid", "true");
    await subject.fill("Hello");
    await expect(subject).not.toHaveAttribute("aria-invalid", "true");

    await message.fill("Short");
    await message.blur();
    await expect(message).toHaveAttribute("aria-invalid", "true");
    await message.fill("Long enough message body.");
    await expect(message).not.toHaveAttribute("aria-invalid", "true");
  });

  test("submits trimmed values with timing metadata, shows the sending state, and resets from success", async ({
    page,
  }) => {
    const captured: { payload?: Record<string, unknown> } = {};
    let releaseResponse!: () => void;
    const responseGate = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });

    await page.route("**/api/contact", async (route) => {
      captured.payload = route.request().postDataJSON();
      await responseGate;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, simulated: true }),
      });
    });

    await page.goto("/");
    const section = page.locator("#contact");
    const form = section.locator("form");
    await section.scrollIntoViewIfNeeded();

    await form.getByLabel("Name", { exact: true }).fill("  Test Person  ");
    await form.getByLabel("Email", { exact: true }).fill("  test@example.com  ");
    await form.getByLabel("Subject", { exact: true }).fill("  Hello there  ");
    await form
      .getByLabel("Message", { exact: true })
      .fill("  This is a test message body for the contact form.  ");

    const submit = form.getByRole("button", { name: "Send message" });
    const boxBefore = await submit.boundingBox();
    await submit.click();

    // Loading state keeps the button width stable while showing a spinner.
    const sending = form.getByRole("button", { name: /Sending/ });
    await expect(sending).toBeVisible();
    await expect(sending).toBeDisabled();
    await expect(sending).toHaveAttribute("aria-busy", "true");
    const boxDuring = await sending.boundingBox();
    expect(Math.abs((boxDuring?.width ?? 0) - (boxBefore?.width ?? 0))).toBeLessThan(2);

    releaseResponse();

    const heading = section.getByRole("heading", { name: "Message sent" });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(
      section.getByText(
        /Development mode: no email provider is configured/,
      ),
    ).toBeVisible();
    await expect(section.locator("form")).toHaveCount(0);

    expect(captured.payload).toMatchObject({
      name: "Test Person",
      email: "test@example.com",
      subject: "Hello there",
      message: "This is a test message body for the contact form.",
      company: "",
    });
    const startedAt = captured.payload?.startedAt;
    expect(typeof startedAt).toBe("number");
    expect(startedAt as number).toBeGreaterThan(0);
    expect(startedAt as number).toBeLessThanOrEqual(Date.now());

    await section.getByRole("button", { name: "Send another message" }).click();
    await expect(section.getByRole("button", { name: "Send message" })).toBeVisible();
    await expect(section.getByLabel("Name", { exact: true })).toHaveValue("");
    await expect(section.getByLabel("Message", { exact: true })).toHaveValue("");
  });

  test("surfaces field errors from a 422 response and focuses the first invalid field", async ({
    page,
  }) => {
    await page.route("**/api/contact", async (route) => {
      await route.fulfill({
        status: 422,
        contentType: "application/json",
        body: JSON.stringify({
          ok: false,
          error: "Please check the highlighted fields and try again.",
          fields: {
            name: ["Please enter your name."],
            email: ["Enter a valid email address."],
          },
        }),
      });
    });

    await page.goto("/");
    const section = page.locator("#contact");
    const form = section.locator("form");
    await section.scrollIntoViewIfNeeded();
    await fillValidForm(form);

    await form.getByRole("button", { name: "Send message" }).click();

    const alert = form.getByRole("alert");
    await expect(alert).toContainText(
      "Please fix the highlighted fields and try again.",
    );
    await expect(form.getByText("Please enter your name.")).toBeVisible();
    await expect(form.getByText("Enter a valid email address.")).toBeVisible();
    await expect(form.getByLabel("Name", { exact: true })).toBeFocused();
    await expect(form.getByLabel("Name", { exact: true })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  test("shows specific banners for rate limiting, unconfigured service, and network failures", async ({
    page,
  }) => {
    let mode: "rate" | "unconfigured" | "offline" = "rate";

    await page.route("**/api/contact", async (route) => {
      if (mode === "offline") {
        await route.abort("failed");
        return;
      }
      if (mode === "rate") {
        await route.fulfill({
          status: 429,
          contentType: "application/json",
          body: JSON.stringify({ ok: false, error: "ignored" }),
        });
        return;
      }
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, error: "ignored" }),
      });
    });

    await page.goto("/");
    const section = page.locator("#contact");
    const form = section.locator("form");
    await section.scrollIntoViewIfNeeded();
    await fillValidForm(form);

    const submit = form.getByRole("button", { name: "Send message" });
    await submit.click();
    await expect(form.getByRole("alert")).toContainText(
      "That's a lot of messages in a short time. Please wait a minute and try again.",
    );
    await expect(section.locator("form")).toBeVisible();
    await expect(form.getByLabel("Name", { exact: true })).toHaveValue(VALID.name);

    mode = "unconfigured";
    await submit.click();
    await expect(form.getByRole("alert")).toContainText(
      "The contact form isn't connected yet. Please email mdfaizan7707@gmail.com directly.",
    );

    mode = "offline";
    await submit.click();
    await expect(form.getByRole("alert")).toContainText(
      "Couldn't reach the server. Check your connection and try again, or email mdfaizan7707@gmail.com.",
    );
  });
});

test.describe("Contact API", () => {
  test("rejects malformed JSON (400) and invalid payloads (422) with field errors", async ({
    request,
  }) => {
    const badJson = await request.post("/api/contact", {
      headers: { "content-type": "application/json" },
      data: Buffer.from("{not valid json"),
    });
    expect(badJson.status()).toBe(400);
    expect(await badJson.json()).toEqual({
      ok: false,
      error: "Invalid request body.",
    });

    const invalid = await request.post("/api/contact", {
      data: { name: "A", email: "nope", subject: "x", message: "short" },
    });
    expect(invalid.status()).toBe(422);
    const body = await invalid.json();
    expect(body.ok).toBe(false);
    expect(body.error).toBe(
      "Please check the highlighted fields and try again.",
    );
    expect(Object.keys(body.fields).sort()).toEqual([
      "email",
      "message",
      "name",
      "subject",
    ]);
    expect(body.fields.name).toEqual(["Please enter your name."]);
    expect(body.fields.email).toEqual(["Enter a valid email address."]);
    expect(body.fields.subject).toEqual([
      "Subject must be at least 3 characters.",
    ]);
    expect(body.fields.message).toEqual([
      "Message must be at least 10 characters.",
    ]);

    const get = await request.get("/api/contact");
    expect(get.status()).toBe(405);
    expect(get.headers()["allow"]).toBe("POST");
  });

  test("silently accepts honeypot and too-fast submissions without sending", async ({
    request,
  }) => {
    const honeypot = await submitValid(request, { company: "I am a bot" });
    expect(honeypot.status()).toBe(200);
    expect(await honeypot.json()).toEqual({ ok: true });

    const tooFast = await submitValid(request, { startedAt: Date.now() });
    expect(tooFast.status()).toBe(200);
    expect(await tooFast.json()).toEqual({ ok: true });
  });

  test("returns simulated success in development when email is not configured", async ({
    request,
  }) => {
    const response = await submitValid(request);
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toBe("no-store");
    expect(await response.json()).toEqual({ ok: true, simulated: true });
  });

  test("rate limits after five submissions per IP and leaves other IPs untouched", async ({
    request,
  }) => {
    const ip = uniqueIp("ratelimit");
    const headers = { "x-forwarded-for": ip };
    const payload = { ...VALID, startedAt: Date.now() - 5000 };

    for (let index = 0; index < 5; index += 1) {
      const allowed = await request.post("/api/contact", {
        headers,
        data: payload,
      });
      expect(allowed.status(), `request ${index + 1} should be allowed`).toBe(200);
      expect(await allowed.json()).toEqual({ ok: true, simulated: true });
    }

    const blocked = await request.post("/api/contact", {
      headers,
      data: payload,
    });
    expect(blocked.status()).toBe(429);
    const retryAfter = Number(blocked.headers()["retry-after"]);
    expect(Number.isFinite(retryAfter)).toBe(true);
    expect(retryAfter).toBeGreaterThan(0);
    const blockedBody = await blocked.json();
    expect(blockedBody.ok).toBe(false);
    expect(blockedBody.error).toContain("Too many messages from this connection");

    const otherIp = await submitValid(request);
    expect(otherIp.status()).toBe(200);
    expect(await otherIp.json()).toEqual({ ok: true, simulated: true });
  });
});
