"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowUp,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useScrollLock } from "@/hooks/useScrollLock";
import { EASE_SIGNAL } from "@/lib/motion";
import { OPEN_CHAT_EVENT } from "@/lib/ui-events";
import { cn } from "@/lib/utils";

interface UIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** Assistant lifecycle: streaming, complete, or stopped by the visitor. */
  state?: "streaming" | "complete" | "stopped";
}

interface ApiMessage {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "What does Faizan do at TCS?",
  "Tell me about MockInterviewAI.",
  "Which skills are mapped to Family Care?",
  "Where is React used in Faizan's work?",
  "How can I contact Faizan?",
] as const;

const MAX_INPUT_LENGTH = 1000;

/** Only user messages and completed assistant answers are sent back as context. */
function toApiHistory(messages: UIMessage[]): ApiMessage[] {
  return messages
    .filter(
      (message) =>
        message.role === "user" ||
        (message.state === "complete" && message.content.trim().length > 0),
    )
    .map((message) => ({ role: message.role, content: message.content.trim() }))
    .slice(-12);
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const idRef = useRef(0);
  const openRef = useRef(open);
  const streamingRef = useRef(isStreaming);
  const messagesStateRef = useRef(messages);
  const titleId = useId();

  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => {
    streamingRef.current = isStreaming;
  }, [isStreaming]);
  useEffect(() => {
    messagesStateRef.current = messages;
  }, [messages]);

  useScrollLock(open);
  const close = useCallback(() => {
    abortRef.current?.abort();
    setOpen(false);
  }, []);
  useFocusTrap(panelRef, open, {
    onEscape: close,
    initialFocusRef: inputRef,
  });

  // Abort any in-flight stream when the widget unmounts.
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // Keep the transcript pinned to the newest content while streaming.
  useEffect(() => {
    const node = messagesRef.current;
    if (!node || !open) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, error, open, isStreaming]);

  const nextId = useCallback(() => {
    idRef.current += 1;
    return `chat-${idRef.current}`;
  }, []);

  const runCompletion = useCallback(
    async (apiHistory: ApiMessage[]) => {
      if (apiHistory.length === 0) return;

      setError(null);
      setIsStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;
      const assistantId = nextId();
      setMessages((current) => [
        ...current,
        { id: assistantId, role: "assistant", content: "", state: "streaming" },
      ]);

      let full = "";
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: apiHistory }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          let message =
            "The assistant couldn't answer that right now. Please try again.";
          try {
            const data: { error?: string } | null = await response.json();
            if (data?.error) message = data.error;
          } catch {
            // Response was not JSON — keep the generic message.
          }
          setMessages((current) => current.filter((item) => item.id !== assistantId));
          setError(message);
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          full += decoder.decode(value, { stream: true });
          setMessages((current) =>
            current.map((item) =>
              item.id === assistantId
                ? { ...item, content: full, state: "streaming" }
                : item,
            ),
          );
        }
        full += decoder.decode();
        if (full.trim().length === 0) {
          setMessages((current) => current.filter((item) => item.id !== assistantId));
          setError("The assistant returned an empty answer. Please try again.");
          return;
        }
        setMessages((current) =>
          current.map((item) =>
            item.id === assistantId
              ? { ...item, content: full, state: "complete" }
              : item,
          ),
        );
      } catch (caught) {
        const aborted =
          controller.signal.aborted ||
          (caught instanceof DOMException && caught.name === "AbortError");
        if (aborted) {
          // Keep the partial answer (or an empty stopped placeholder) so the
          // visitor can see what happened and retry the question.
          setMessages((current) =>
            current.map((item) =>
              item.id === assistantId
                ? { ...item, content: full, state: "stopped" }
                : item,
            ),
          );
        } else {
          setMessages((current) => current.filter((item) => item.id !== assistantId));
          setError(
            "Couldn't reach the assistant. Check your connection and try again.",
          );
        }
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [nextId],
  );

  const sendQuestion = useCallback(
    (raw: string) => {
      const question = raw.trim().slice(0, MAX_INPUT_LENGTH);
      if (!question || streamingRef.current) return;
      const history = toApiHistory(messagesStateRef.current);
      const userMessage: UIMessage = {
        id: nextId(),
        role: "user",
        content: question,
      };
      setMessages((current) => [...current, userMessage]);
      setInput("");
      setError(null);
      // Keep keyboard focus in the composer after a suggestion button is used
      // (the suggestion list unmounts once the conversation starts).
      inputRef.current?.focus({ preventScroll: true });
      void runCompletion([...history, { role: "user", content: question }]);
    },
    [nextId, runCompletion],
  );

  // Header / palette / anywhere can ask the assistant to open (and prefill a question).
  useEffect(() => {
    function handleOpen(event: Event) {
      const prompt = (event as CustomEvent<string | undefined>).detail;
      setOpen(true);
      if (typeof prompt === "string" && prompt.trim().length > 0) {
        sendQuestion(prompt);
      }
    }
    window.addEventListener(OPEN_CHAT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, handleOpen);
  }, [sendQuestion]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      sendQuestion(input);
    },
    [input, sendQuestion],
  );

  const handleInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        sendQuestion(input);
      }
    },
    [input, sendQuestion],
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleRetry = useCallback(() => {
    if (streamingRef.current) return;
    const current = messagesStateRef.current;
    let lastUserIndex = -1;
    for (let index = current.length - 1; index >= 0; index -= 1) {
      if (current[index]!.role === "user") {
        lastUserIndex = index;
        break;
      }
    }
    if (lastUserIndex < 0) return;

    const base = current
      .slice(0, lastUserIndex + 1)
      .filter(
        (message) =>
          message.role === "user" ||
          (message.state === "complete" && message.content.trim().length > 0),
      );
    setMessages(base);
    setError(null);
    void runCompletion(toApiHistory(base));
  }, [runCompletion]);

  const hasUserMessage = messages.some((message) => message.role === "user");
  const showRetry = !isStreaming && (Boolean(error) || messages.some((m) => m.state === "stopped")) && hasUserMessage;

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ask about Faizan"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "fixed bottom-5 right-4 z-[75] inline-flex min-h-12 items-center gap-2 rounded-full border border-amber/60 bg-surface px-4 text-sm font-medium text-fg shadow-[0_16px_40px_-16px_rgba(0,0,0,0.7)] transition-[transform,border-color,background-color,box-shadow] duration-250 ease-signal hover:-translate-y-0.5 hover:border-amber hover:shadow-[0_18px_44px_-14px_var(--amber)] sm:bottom-6 sm:right-6",
          open && "pointer-events-none opacity-0",
        )}
        tabIndex={open ? -1 : 0}
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-amber text-on-amber">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
        </span>
        <span className="pr-0.5">Ask about Faizan</span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="chat-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.98 }
            }
            transition={{ duration: reduceMotion ? 0.01 : 0.25, ease: EASE_SIGNAL }}
            className="panel fixed inset-x-3 bottom-3 z-[100] flex h-[min(620px,calc(100dvh-1.5rem))] origin-bottom-right flex-col overflow-hidden outline-none sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[400px]"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border/70 bg-surface-2/60 px-4 py-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-amber/50 bg-amber/12 text-amber">
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  id={titleId}
                  className="font-display text-[16px] font-semibold leading-tight tracking-tight text-fg"
                >
                  Ask about Faizan
                </h2>
                <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Grounded in this portfolio
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close assistant"
                className="icon-btn -mr-1.5 h-11 w-11"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            {/* Transcript */}
            <div
              ref={messagesRef}
              data-lenis-prevent
              className="scroll-slim min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
              aria-live="polite"
              aria-atomic="false"
            >
              {messages.length === 0 ? (
                <div>
                  <div className="rounded-[12px] border border-border/70 bg-bg/35 p-3.5 text-[13.5px] leading-relaxed text-fg">
                    Hi — I can answer questions about MD Faizan&apos;s experience
                    at TCS, his projects, skills, education, and how to get in
                    touch. I only use the content written on this portfolio.
                  </div>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    Suggested questions
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SUGGESTED_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => sendQuestion(question)}
                        disabled={isStreaming}
                        className="min-h-11 rounded-[10px] border border-border bg-surface/60 px-3 py-2 text-left text-[13px] leading-snug text-fg transition-[border-color,background-color,color] duration-150 ease-signal hover:border-amber hover:text-amber disabled:opacity-50"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {messages.map((message) =>
                message.role === "user" ? (
                  <div key={message.id} className="flex justify-end">
                    <p className="max-w-[88%] whitespace-pre-wrap break-words rounded-[14px] rounded-br-[4px] bg-amber px-3.5 py-2.5 text-[13.5px] font-medium leading-relaxed text-on-amber">
                      {message.content}
                    </p>
                  </div>
                ) : (
                  <div key={message.id} className="flex justify-start">
                    <div className="max-w-[92%] rounded-[14px] rounded-bl-[4px] border border-border/80 bg-surface-2/70 px-3.5 py-2.5">
                      {message.content ? (
                        <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-fg">
                          {message.content}
                        </p>
                      ) : message.state === "streaming" ? (
                        <span
                          className="flex items-center gap-1.5 py-0.5 text-[13px] text-muted"
                          role="status"
                        >
                          <span className="spinner h-3.5 w-3.5" aria-hidden="true" />
                          Thinking…
                        </span>
                      ) : null}
                      {message.state === "streaming" && message.content ? (
                        <span
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-amber"
                        />
                      ) : null}
                      {message.state === "stopped" ? (
                        <p
                          className={cn(
                            "font-mono text-[10px] uppercase tracking-[0.12em] text-muted",
                            message.content && "mt-2 border-t border-border/60 pt-1.5",
                          )}
                        >
                          Stopped by you
                        </p>
                      ) : null}
                    </div>
                  </div>
                ),
              )}

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[12px] border border-[color-mix(in_srgb,var(--warning)_50%,transparent)] bg-[color-mix(in_srgb,var(--warning)_10%,transparent)] px-3.5 py-3 text-[13px] leading-relaxed text-fg"
                >
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]"
                  />
                  <p>{error}</p>
                </div>
              ) : null}

              {showRetry ? (
                <div className="flex justify-start">
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="btn btn-secondary btn-sm"
                  >
                    <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                    Retry
                  </button>
                </div>
              ) : null}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-border/70 bg-surface px-3 pb-3 pt-2.5"
            >
              <div className="flex items-end gap-2">
                <label htmlFor={`${titleId}-input`} className="sr-only">
                  Ask a question about Faizan
                </label>
                <textarea
                  ref={inputRef}
                  id={`${titleId}-input`}
                  data-autofocus
                  value={input}
                  onChange={(event) => setInput(event.target.value.slice(0, MAX_INPUT_LENGTH))}
                  onKeyDown={handleInputKeyDown}
                  rows={1}
                  maxLength={MAX_INPUT_LENGTH}
                  placeholder="Ask about experience, projects, or skills…"
                  className="scroll-slim max-h-28 min-h-11 flex-1 resize-none rounded-[10px] border border-control/80 bg-bg/40 px-3 py-2.5 text-[14px] leading-relaxed text-fg outline-none transition-[border-color,box-shadow] duration-150 ease-signal placeholder:text-muted/80 focus:border-amber focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--amber)_22%,transparent)]"
                />
                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    aria-label="Stop response"
                    className="btn btn-secondary h-11 w-11 shrink-0 px-0"
                  >
                    <Square aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={input.trim().length === 0}
                    aria-label="Send question"
                    className="btn btn-primary h-11 w-11 shrink-0 px-0"
                  >
                    <ArrowUp aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="mt-2 px-0.5 text-[11px] leading-relaxed text-muted">
                Answers use this portfolio&apos;s written content only. AI can
                make mistakes — for anything important, email{" "}
                <a
                  href="mailto:mdfaizan7707@gmail.com"
                  className="link-underline"
                >
                  mdfaizan7707@gmail.com
                </a>
                .
              </p>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
