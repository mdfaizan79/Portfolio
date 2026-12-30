import { NextResponse } from "next/server";
import { chatRequestSchema } from "@/content/schemas";
import { buildSystemPrompt } from "@/content/chat-context";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const DEFAULT_MODEL = "gemini-2.5-flash";
const MODEL_PATTERN = /^[a-zA-Z0-9._-]+$/;
/** Keep prompts bounded even though the schema accepts up to 16 messages. */
const MAX_HISTORY = 12;

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiChunk {
  candidates?: Array<{
    content?: { parts?: GeminiPart[] };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
}

function json(body: unknown, status = 200, headers?: Record<string, string>) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function resolveModel(): string {
  const raw = process.env.GEMINI_MODEL?.trim();
  if (raw && MODEL_PATTERN.test(raw)) return raw;
  return DEFAULT_MODEL;
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  const parsed = chatRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return json(
      { error: "Please ask a question between 1 and 2000 characters." },
      422,
    );
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit("chat", ip);
  if (!limit.success) {
    const retryAfter = Math.max(1, Math.ceil((limit.reset - Date.now()) / 1000));
    return json(
      {
        error:
          "You've reached the question limit for now. Please wait a moment and try again.",
      },
      429,
      { "Retry-After": String(retryAfter) },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return json(
      {
        error:
          "The assistant isn't connected on this deployment yet. You can email mdfaizan7707@gmail.com directly.",
      },
      503,
    );
  }

  const messages = parsed.data.messages.slice(-MAX_HISTORY);
  const model = resolveModel();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemPrompt() }],
        },
        contents: messages.map((message) => ({
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.content }],
        })),
        generationConfig: {
          temperature: 0.35,
          topP: 0.9,
          maxOutputTokens: 700,
        },
      }),
      signal: request.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (request.signal.aborted) {
      return json({ error: "Request cancelled." }, 499);
    }
    console.error("[chat] Failed to reach Gemini:", error);
    return json(
      {
        error:
          "The assistant is temporarily unavailable. Please try again, or email mdfaizan7707@gmail.com.",
      },
      502,
    );
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    console.error(
      `[chat] Gemini responded with ${upstream.status}:`,
      detail.slice(0, 500),
    );

    if (upstream.status === 429) {
      return json(
        {
          error:
            "The assistant is busy right now. Please try again in a moment.",
        },
        429,
        { "Retry-After": "30" },
      );
    }
    if (upstream.status === 400 || upstream.status === 403) {
      return json(
        {
          error:
            "The assistant is not available right now. Please email mdfaizan7707@gmail.com.",
        },
        503,
      );
    }
    return json(
      {
        error:
          "The assistant is temporarily unavailable. Please try again, or email mdfaizan7707@gmail.com.",
      },
      502,
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const upstreamBody = upstream.body;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstreamBody.getReader();
      let buffer = "";
      let closed = false;

      const safeClose = () => {
        if (closed) return;
        closed = true;
        try {
          controller.close();
        } catch {
          // The consumer may already have cancelled the stream.
        }
      };

      const safeEnqueue = (text: string) => {
        if (closed || !text) return;
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          closed = true;
        }
      };

      const handleLine = (line: string) => {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) return;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === "[DONE]") return;

        let chunk: GeminiChunk;
        try {
          chunk = JSON.parse(payload) as GeminiChunk;
        } catch {
          return;
        }

        const parts = chunk.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
          let text = "";
          for (const part of parts) {
            if (part && typeof part.text === "string" && !part.thought) {
              text += part.text;
            }
          }
          if (text) {
            safeEnqueue(text);
            return;
          }
        }

        if (chunk.promptFeedback?.blockReason) {
          safeEnqueue(
            "I can't answer that request. Feel free to ask about Faizan's experience, projects, or skills instead.",
          );
        }
      };

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";
          for (const line of lines) handleLine(line);
        }
        buffer += decoder.decode();
        if (buffer.trim()) handleLine(buffer);
      } catch (error) {
        if (!request.signal.aborted) {
          console.error("[chat] Stream interrupted:", error);
          safeEnqueue(
            "\n\nThe answer was cut off. Please try again.",
          );
        }
      } finally {
        try {
          reader.releaseLock();
        } catch {
          // Ignore lock release failures on an errored stream.
        }
        safeClose();
      }
    },
    cancel() {
      void upstreamBody.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Content-Type-Options": "nosniff",
      "X-Accel-Buffering": "no",
    },
  });
}

export function GET() {
  return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
}
