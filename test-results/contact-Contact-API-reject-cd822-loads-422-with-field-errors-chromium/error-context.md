# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: contact.spec.ts >> Contact API >> rejects malformed JSON (400) and invalid payloads (422) with field errors
- Location: tests/e2e/contact.spec.ts:269:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 400
Received: 422
```

# Test source

```ts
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
  252 |     await expect(form.getByLabel("Name", { exact: true })).toHaveValue(VALID.name);
  253 | 
  254 |     mode = "unconfigured";
  255 |     await submit.click();
  256 |     await expect(form.getByRole("alert")).toContainText(
  257 |       "The contact form isn't connected yet. Please email mdfaizan7707@gmail.com directly.",
  258 |     );
  259 | 
  260 |     mode = "offline";
  261 |     await submit.click();
  262 |     await expect(form.getByRole("alert")).toContainText(
  263 |       "Couldn't reach the server. Check your connection and try again, or email mdfaizan7707@gmail.com.",
  264 |     );
  265 |   });
  266 | });
  267 | 
  268 | test.describe("Contact API", () => {
  269 |   test("rejects malformed JSON (400) and invalid payloads (422) with field errors", async ({
  270 |     request,
  271 |   }) => {
  272 |     const badJson = await request.post("/api/contact", {
  273 |       headers: { "content-type": "application/json" },
  274 |       data: "{not valid json",
  275 |     });
> 276 |     expect(badJson.status()).toBe(400);
      |                              ^ Error: expect(received).toBe(expected) // Object.is equality
  277 |     expect(await badJson.json()).toEqual({
  278 |       ok: false,
  279 |       error: "Invalid request body.",
  280 |     });
  281 | 
  282 |     const invalid = await request.post("/api/contact", {
  283 |       data: { name: "A", email: "nope", subject: "x", message: "short" },
  284 |     });
  285 |     expect(invalid.status()).toBe(422);
  286 |     const body = await invalid.json();
  287 |     expect(body.ok).toBe(false);
  288 |     expect(body.error).toBe(
  289 |       "Please check the highlighted fields and try again.",
  290 |     );
  291 |     expect(Object.keys(body.fields).sort()).toEqual([
  292 |       "email",
  293 |       "message",
  294 |       "name",
  295 |       "subject",
  296 |     ]);
  297 |     expect(body.fields.name).toEqual(["Please enter your name."]);
  298 |     expect(body.fields.email).toEqual(["Enter a valid email address."]);
  299 |     expect(body.fields.subject).toEqual([
  300 |       "Subject must be at least 3 characters.",
  301 |     ]);
  302 |     expect(body.fields.message).toEqual([
  303 |       "Message must be at least 10 characters.",
  304 |     ]);
  305 | 
  306 |     const get = await request.get("/api/contact");
  307 |     expect(get.status()).toBe(405);
  308 |     expect(get.headers()["allow"]).toBe("POST");
  309 |   });
  310 | 
  311 |   test("silently accepts honeypot and too-fast submissions without sending", async ({
  312 |     request,
  313 |   }) => {
  314 |     const honeypot = await submitValid(request, { company: "I am a bot" });
  315 |     expect(honeypot.status()).toBe(200);
  316 |     expect(await honeypot.json()).toEqual({ ok: true });
  317 | 
  318 |     const tooFast = await submitValid(request, { startedAt: Date.now() });
  319 |     expect(tooFast.status()).toBe(200);
  320 |     expect(await tooFast.json()).toEqual({ ok: true });
  321 |   });
  322 | 
  323 |   test("returns simulated success in development when email is not configured", async ({
  324 |     request,
  325 |   }) => {
  326 |     const response = await submitValid(request);
  327 |     expect(response.status()).toBe(200);
  328 |     expect(response.headers()["cache-control"]).toBe("no-store");
  329 |     expect(await response.json()).toEqual({ ok: true, simulated: true });
  330 |   });
  331 | 
  332 |   test("rate limits after five submissions per IP and leaves other IPs untouched", async ({
  333 |     request,
  334 |   }) => {
  335 |     const ip = uniqueIp("ratelimit");
  336 |     const headers = { "x-forwarded-for": ip };
  337 |     const payload = { ...VALID, startedAt: Date.now() - 5000 };
  338 | 
  339 |     for (let index = 0; index < 5; index += 1) {
  340 |       const allowed = await request.post("/api/contact", {
  341 |         headers,
  342 |         data: payload,
  343 |       });
  344 |       expect(allowed.status(), `request ${index + 1} should be allowed`).toBe(200);
  345 |       expect(await allowed.json()).toEqual({ ok: true, simulated: true });
  346 |     }
  347 | 
  348 |     const blocked = await request.post("/api/contact", {
  349 |       headers,
  350 |       data: payload,
  351 |     });
  352 |     expect(blocked.status()).toBe(429);
  353 |     const retryAfter = Number(blocked.headers()["retry-after"]);
  354 |     expect(Number.isFinite(retryAfter)).toBe(true);
  355 |     expect(retryAfter).toBeGreaterThan(0);
  356 |     const blockedBody = await blocked.json();
  357 |     expect(blockedBody.ok).toBe(false);
  358 |     expect(blockedBody.error).toContain("Too many messages from this connection");
  359 | 
  360 |     const otherIp = await submitValid(request);
  361 |     expect(otherIp.status()).toBe(200);
  362 |     expect(await otherIp.json()).toEqual({ ok: true, simulated: true });
  363 |   });
  364 | });
  365 | 
```