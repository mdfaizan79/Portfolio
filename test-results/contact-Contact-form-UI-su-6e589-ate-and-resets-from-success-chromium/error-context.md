# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: contact.spec.ts >> Contact form UI >> submits trimmed values with timing metadata, shows the sending state, and resets from success
- Location: tests/e2e/contact.spec.ts:104:3

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  locator('#contact').getByRole('heading', { name: 'Message sent' })
Expected: focused
Received: inactive
Timeout:  5000ms

Call log:
  - Expect "toBeFocused" locator('#contact').getByRole('heading', { name: 'Message sent' }) with timeout 5000ms
  - waiting for locator('#contact').getByRole('heading', { name: 'Message sent' })
    14 × locator resolved to <h4 tabindex="-1" class="mt-4 font-display text-xl font-semibold tracking-tight outline-none">Message sent</h4>
       - unexpected value "inactive"

```

```yaml
- heading "Message sent" [level=4]
```

# Test source

```ts
  51  |     await section.scrollIntoViewIfNeeded();
  52  | 
  53  |     const name = form.getByLabel("Name", { exact: true });
  54  |     const email = form.getByLabel("Email", { exact: true });
  55  |     const subject = form.getByLabel("Subject", { exact: true });
  56  |     const message = form.getByLabel("Message", { exact: true });
  57  | 
  58  |     await form.getByRole("button", { name: "Send message" }).click();
  59  | 
  60  |     await expect(name).toBeFocused();
  61  |     await expect(name).toHaveAttribute("aria-invalid", "true");
  62  |     await expect(email).toHaveAttribute("aria-invalid", "true");
  63  |     await expect(subject).toHaveAttribute("aria-invalid", "true");
  64  |     await expect(message).toHaveAttribute("aria-invalid", "true");
  65  |     await expect(form.getByText("Please enter your name.")).toBeVisible();
  66  |     await expect(form.getByText("Please enter your email.")).toBeVisible();
  67  |     await expect(
  68  |       form.getByText("Subject must be at least 3 characters."),
  69  |     ).toBeVisible();
  70  |     await expect(
  71  |       form.getByText("Message must be at least 10 characters."),
  72  |     ).toBeVisible();
  73  | 
  74  |     // Live validation: a still-invalid value keeps the message, a valid one clears it.
  75  |     await name.fill("A");
  76  |     await expect(name).toHaveAttribute("aria-invalid", "true");
  77  |     await expect(form.getByText("Please enter your name.")).toBeVisible();
  78  |     await name.fill("Al");
  79  |     await expect(name).not.toHaveAttribute("aria-invalid", "true");
  80  |     await expect(form.getByText("Please enter your name.")).toHaveCount(0);
  81  | 
  82  |     // Blur validation for email format, then fix it.
  83  |     await email.fill("not-an-email");
  84  |     await email.blur();
  85  |     await expect(form.getByText("Enter a valid email address.")).toBeVisible();
  86  |     await expect(email).toHaveAttribute("aria-invalid", "true");
  87  |     await email.fill("al@example.com");
  88  |     await expect(form.getByText("Enter a valid email address.")).toHaveCount(0);
  89  |     await expect(email).not.toHaveAttribute("aria-invalid", "true");
  90  | 
  91  |     await subject.fill("He");
  92  |     await subject.blur();
  93  |     await expect(subject).toHaveAttribute("aria-invalid", "true");
  94  |     await subject.fill("Hello");
  95  |     await expect(subject).not.toHaveAttribute("aria-invalid", "true");
  96  | 
  97  |     await message.fill("Short");
  98  |     await message.blur();
  99  |     await expect(message).toHaveAttribute("aria-invalid", "true");
  100 |     await message.fill("Long enough message body.");
  101 |     await expect(message).not.toHaveAttribute("aria-invalid", "true");
  102 |   });
  103 | 
  104 |   test("submits trimmed values with timing metadata, shows the sending state, and resets from success", async ({
  105 |     page,
  106 |   }) => {
  107 |     let payload: Record<string, unknown> | null = null;
  108 |     let releaseResponse!: () => void;
  109 |     const responseGate = new Promise<void>((resolve) => {
  110 |       releaseResponse = resolve;
  111 |     });
  112 | 
  113 |     await page.route("**/api/contact", async (route) => {
  114 |       payload = route.request().postDataJSON();
  115 |       await responseGate;
  116 |       await route.fulfill({
  117 |         status: 200,
  118 |         contentType: "application/json",
  119 |         body: JSON.stringify({ ok: true, simulated: true }),
  120 |       });
  121 |     });
  122 | 
  123 |     await page.goto("/");
  124 |     const section = page.locator("#contact");
  125 |     const form = section.locator("form");
  126 |     await section.scrollIntoViewIfNeeded();
  127 | 
  128 |     await form.getByLabel("Name", { exact: true }).fill("  Test Person  ");
  129 |     await form.getByLabel("Email", { exact: true }).fill("  test@example.com  ");
  130 |     await form.getByLabel("Subject", { exact: true }).fill("  Hello there  ");
  131 |     await form
  132 |       .getByLabel("Message", { exact: true })
  133 |       .fill("  This is a test message body for the contact form.  ");
  134 | 
  135 |     const submit = form.getByRole("button", { name: "Send message" });
  136 |     const boxBefore = await submit.boundingBox();
  137 |     await submit.click();
  138 | 
  139 |     // Loading state keeps the button width stable while showing a spinner.
  140 |     const sending = form.getByRole("button", { name: /Sending/ });
  141 |     await expect(sending).toBeVisible();
  142 |     await expect(sending).toBeDisabled();
  143 |     await expect(sending).toHaveAttribute("aria-busy", "true");
  144 |     const boxDuring = await sending.boundingBox();
  145 |     expect(Math.abs((boxDuring?.width ?? 0) - (boxBefore?.width ?? 0))).toBeLessThan(2);
  146 | 
  147 |     releaseResponse();
  148 | 
  149 |     const heading = section.getByRole("heading", { name: "Message sent" });
  150 |     await expect(heading).toBeVisible();
> 151 |     await expect(heading).toBeFocused();
      |                           ^ Error: expect(locator).toBeFocused() failed
  152 |     await expect(
  153 |       section.getByText(
  154 |         /Development mode: no email provider is configured/,
  155 |       ),
  156 |     ).toBeVisible();
  157 |     await expect(section.locator("form")).toHaveCount(0);
  158 | 
  159 |     expect(payload).toMatchObject({
  160 |       name: "Test Person",
  161 |       email: "test@example.com",
  162 |       subject: "Hello there",
  163 |       message: "This is a test message body for the contact form.",
  164 |       company: "",
  165 |     });
  166 |     expect(typeof payload?.startedAt).toBe("number");
  167 |     expect(payload!.startedAt as number).toBeGreaterThan(0);
  168 |     expect(payload!.startedAt as number).toBeLessThanOrEqual(Date.now());
  169 | 
  170 |     await section.getByRole("button", { name: "Send another message" }).click();
  171 |     await expect(section.getByRole("button", { name: "Send message" })).toBeVisible();
  172 |     await expect(section.getByLabel("Name", { exact: true })).toHaveValue("");
  173 |     await expect(section.getByLabel("Message", { exact: true })).toHaveValue("");
  174 |   });
  175 | 
  176 |   test("surfaces field errors from a 422 response and focuses the first invalid field", async ({
  177 |     page,
  178 |   }) => {
  179 |     await page.route("**/api/contact", async (route) => {
  180 |       await route.fulfill({
  181 |         status: 422,
  182 |         contentType: "application/json",
  183 |         body: JSON.stringify({
  184 |           ok: false,
  185 |           error: "Please check the highlighted fields and try again.",
  186 |           fields: {
  187 |             name: ["Please enter your name."],
  188 |             email: ["Enter a valid email address."],
  189 |           },
  190 |         }),
  191 |       });
  192 |     });
  193 | 
  194 |     await page.goto("/");
  195 |     const section = page.locator("#contact");
  196 |     const form = section.locator("form");
  197 |     await section.scrollIntoViewIfNeeded();
  198 |     await fillValidForm(form);
  199 | 
  200 |     await form.getByRole("button", { name: "Send message" }).click();
  201 | 
  202 |     const alert = form.getByRole("alert");
  203 |     await expect(alert).toContainText(
  204 |       "Please fix the highlighted fields and try again.",
  205 |     );
  206 |     await expect(form.getByText("Please enter your name.")).toBeVisible();
  207 |     await expect(form.getByText("Enter a valid email address.")).toBeVisible();
  208 |     await expect(form.getByLabel("Name", { exact: true })).toBeFocused();
  209 |     await expect(form.getByLabel("Name", { exact: true })).toHaveAttribute(
  210 |       "aria-invalid",
  211 |       "true",
  212 |     );
  213 |   });
  214 | 
  215 |   test("shows specific banners for rate limiting, unconfigured service, and network failures", async ({
  216 |     page,
  217 |   }) => {
  218 |     let mode: "rate" | "unconfigured" | "offline" = "rate";
  219 | 
  220 |     await page.route("**/api/contact", async (route) => {
  221 |       if (mode === "offline") {
  222 |         await route.abort("failed");
  223 |         return;
  224 |       }
  225 |       if (mode === "rate") {
  226 |         await route.fulfill({
  227 |           status: 429,
  228 |           contentType: "application/json",
  229 |           body: JSON.stringify({ ok: false, error: "ignored" }),
  230 |         });
  231 |         return;
  232 |       }
  233 |       await route.fulfill({
  234 |         status: 503,
  235 |         contentType: "application/json",
  236 |         body: JSON.stringify({ ok: false, error: "ignored" }),
  237 |       });
  238 |     });
  239 | 
  240 |     await page.goto("/");
  241 |     const section = page.locator("#contact");
  242 |     const form = section.locator("form");
  243 |     await section.scrollIntoViewIfNeeded();
  244 |     await fillValidForm(form);
  245 | 
  246 |     const submit = form.getByRole("button", { name: "Send message" });
  247 |     await submit.click();
  248 |     await expect(form.getByRole("alert")).toContainText(
  249 |       "That's a lot of messages in a short time. Please wait a minute and try again.",
  250 |     );
  251 |     await expect(section.locator("form")).toBeVisible();
```