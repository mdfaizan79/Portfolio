import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  contactPayloadSchema,
  type ContactFieldErrors,
} from "@/content/schemas";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const DEFAULT_TO_EMAIL = "mdfaizan7707@gmail.com";
/** Submissions faster than this (or with the honeypot filled) are silently accepted. */
const MIN_FILL_TIME_MS = 3000;
const VALID_FIELDS = ["name", "email", "subject", "message"] as const;

function response(body: unknown, status = 200, headers?: Record<string, string>) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return response({ ok: false, error: "Invalid request body." }, 400);
  }

  const parsed = contactPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    const flattened = parsed.error.flatten();
    const fields: ContactFieldErrors = {};
    for (const key of VALID_FIELDS) {
      const messages = flattened.fieldErrors[key];
      if (messages && messages.length > 0) fields[key] = messages;
    }
    return response(
      {
        ok: false,
        error: "Please check the highlighted fields and try again.",
        fields,
      },
      422,
    );
  }

  const data = parsed.data;

  // Honeypot: real visitors never see or fill the "company" field.
  if (data.company.length > 0) {
    return response({ ok: true });
  }

  // Timing trap: a human cannot fill four fields in under three seconds.
  if (typeof data.startedAt === "number") {
    const elapsed = Date.now() - data.startedAt;
    if (elapsed >= 0 && elapsed < MIN_FILL_TIME_MS) {
      return response({ ok: true });
    }
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit("contact", ip);
  if (!limit.success) {
    const retryAfter = Math.max(1, Math.ceil((limit.reset - Date.now()) / 1000));
    return response(
      {
        ok: false,
        error:
          "Too many messages from this connection. Please wait a few minutes and try again.",
      },
      429,
      { "Retry-After": String(retryAfter) },
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] Simulated submission (email provider not configured)", {
        name: data.name,
        email: data.email,
        subject: data.subject,
        messagePreview: data.message.slice(0, 280),
        to,
      });
      return response({ ok: true, simulated: true });
    }
    return response(
      {
        ok: false,
        error:
          "The contact form is not configured on this deployment yet. Please email directly.",
      },
      503,
    );
  }

  const safeName = escapeHtml(oneLine(data.name));
  const safeEmail = escapeHtml(data.email);
  const safeSubject = escapeHtml(oneLine(data.subject));
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, "<br />");
  const subjectLine = oneLine(data.subject).slice(0, 120);

  const text = [
    "New message from the portfolio contact form",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Subject: ${subjectLine}`,
    "",
    data.message,
    "",
    "—",
    `Sent at ${new Date().toISOString()}`,
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; color: #0E1A2B;">
      <div style="background: #0E1A2B; color: #E8EEF5; padding: 20px 24px; border-radius: 12px 12px 0 0;">
        <div style="font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #5CC8E8;">Portfolio contact</div>
        <div style="font-size: 20px; font-weight: 600; margin-top: 6px;">${safeSubject}</div>
      </div>
      <div style="border: 1px solid #C9D7E6; border-top: 0; border-radius: 0 0 12px 12px; padding: 22px 24px; background: #FFFFFF;">
        <p style="margin: 0 0 6px; font-size: 13px; color: #4A5D75;">From</p>
        <p style="margin: 0 0 18px; font-size: 16px;">${safeName} &lt;<a href="mailto:${safeEmail}" style="color: #8A5300;">${safeEmail}</a>&gt;</p>
        <p style="margin: 0 0 6px; font-size: 13px; color: #4A5D75;">Message</p>
        <div style="font-size: 15px; line-height: 1.65; white-space: normal;">${safeMessage}</div>
        <hr style="border: 0; border-top: 1px solid #E3EBF3; margin: 22px 0 14px;" />
        <p style="margin: 0; font-size: 12px; color: #4A5D75;">Reply directly to this email to answer ${safeName}.</p>
      </div>
    </div>
  `.trim();

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: [to],
      subject: `Portfolio contact — ${subjectLine}`,
      replyTo: data.email,
      text,
      html,
    });

    if (error) {
      console.error("[contact] Resend rejected the message:", error);
      return response(
        {
          ok: false,
          error:
            "The message could not be sent right now. Please try again or email directly.",
        },
        502,
      );
    }

    return response({ ok: true });
  } catch (error) {
    console.error("[contact] Unexpected error while sending:", error);
    return response(
      {
        ok: false,
        error:
          "The message could not be sent right now. Please try again or email directly.",
      },
      502,
    );
  }
}

export function GET() {
  return response({ ok: false, error: "Method not allowed." }, 405, {
    Allow: "POST",
  });
}
