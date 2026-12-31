"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type Ref,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Send } from "lucide-react";
import { profile } from "@/content/profile";
import type { ContactFieldErrors } from "@/content/schemas";
import { EASE_SIGNAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

type FieldName = "name" | "email" | "subject" | "message";
type Values = Record<FieldName, string>;

const INITIAL_VALUES: Values = { name: "", email: "", subject: "", message: "" };
const FIELD_ORDER: FieldName[] = ["name", "email", "subject", "message"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: Values): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2) errors.name = ["Please enter your name."];
  else if (name.length > 80) errors.name = ["Name must be 80 characters or fewer."];

  if (email.length === 0) errors.email = ["Please enter your email."];
  else if (!EMAIL_PATTERN.test(email)) errors.email = ["Enter a valid email address."];

  if (subject.length < 3) errors.subject = ["Subject must be at least 3 characters."];
  else if (subject.length > 120) errors.subject = ["Subject must be 120 characters or fewer."];

  if (message.length < 10) errors.message = ["Message must be at least 10 characters."];
  else if (message.length > 4000) errors.message = ["Message must be 4,000 characters or fewer."];

  return errors;
}

type Status = "idle" | "submitting" | "success";

export function ContactForm() {
  const uid = useId();
  const reduceMotion = useReducedMotion();
  const [values, setValues] = useState<Values>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [simulated, setSimulated] = useState(false);
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    email: false,
    subject: false,
    message: false,
  });

  const startedAtRef = useRef<number>(0);
  const fieldRefs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  // Fresh timing value whenever a new message form is shown.
  useEffect(() => {
    if (status === "idle") startedAtRef.current = Date.now();
  }, [status]);

  // The success panel mounts after the form's exit animation, so focus it
  // with a callback ref rather than an effect keyed on `status`.
  const focusSuccessHeading = useCallback((node: HTMLHeadingElement | null) => {
    node?.focus({ preventScroll: true });
  }, []);

  function fieldId(name: FieldName) {
    return `${uid}-${name}`;
  }

  function updateValue(name: FieldName, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    // Once a field has been touched, clear its error live as the user fixes it.
    setTouched((current) => (current[name] ? current : { ...current, [name]: true }));
    if (errors[name]) {
      const nextErrors = validate({ ...values, [name]: value });
      setErrors((current) => ({ ...current, [name]: nextErrors[name] }));
    }
    if (formError) setFormError(null);
  }

  function handleBlur(name: FieldName) {
    setTouched((current) => ({ ...current, [name]: true }));
    const nextErrors = validate(values);
    setErrors((current) => ({ ...current, [name]: nextErrors[name] }));
  }

  function focusFirstError(nextErrors: ContactFieldErrors) {
    const first = FIELD_ORDER.find((name) => nextErrors[name]?.length);
    if (first) {
      fieldRefs.current[first]?.focus({ preventScroll: false });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    setFormError(null);
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTouched({ name: true, email: true, subject: true, message: true });
      focusFirstError(nextErrors);
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const honeypot = String(formData.get("company") ?? "");

    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          company: honeypot,
          startedAt: startedAtRef.current,
        }),
      });

      const data: {
        ok?: boolean;
        simulated?: boolean;
        error?: string;
        fields?: ContactFieldErrors;
      } | null = await response.json().catch(() => null);

      if (response.ok && data?.ok) {
        setSimulated(Boolean(data.simulated));
        setStatus("success");
        return;
      }

      setStatus("idle");

      if (response.status === 422 && data?.fields) {
        setErrors(data.fields);
        const allTouched: Record<FieldName, boolean> = {
          name: true,
          email: true,
          subject: true,
          message: true,
        };
        setTouched(allTouched);
        focusFirstError(data.fields);
        setFormError("Please fix the highlighted fields and try again.");
        return;
      }

      if (response.status === 429) {
        setFormError(
          "That's a lot of messages in a short time. Please wait a minute and try again.",
        );
        return;
      }

      if (response.status === 503) {
        setFormError(
          `The contact form isn't connected yet. Please email ${profile.email} directly.`,
        );
        return;
      }

      setFormError(
        data?.error ??
          "Something went wrong while sending your message. Please try again or email directly.",
      );
    } catch {
      setStatus("idle");
      setFormError(
        `Couldn't reach the server. Check your connection and try again, or email ${profile.email}.`,
      );
    }
  }

  function resetForm() {
    setValues(INITIAL_VALUES);
    setErrors({});
    setFormError(null);
    setTouched({ name: false, email: false, subject: false, message: false });
    setSimulated(false);
    setStatus("idle");
  }

  return (
    <div className="panel relative overflow-hidden p-5 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-xl font-semibold tracking-tight">
          Send a message
        </h3>
        <span className="mono-label text-[10px] text-cyan">Direct · Reply by email</span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Fill in the form and it lands straight in my inbox. All fields are required.
      </p>

      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="success"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.3, ease: EASE_SIGNAL }}
            className="mt-6 rounded-[12px] border border-[color-mix(in_srgb,var(--success)_45%,transparent)] bg-[color-mix(in_srgb,var(--success)_10%,transparent)] p-5 sm:p-6"
            role="status"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--success)_50%,transparent)] bg-[color-mix(in_srgb,var(--success)_16%,transparent)] text-[var(--success)]">
              <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
            </span>
            <h4
              ref={focusSuccessHeading}
              tabIndex={-1}
              className="mt-4 font-display text-xl font-semibold tracking-tight outline-none"
            >
              Message sent
            </h4>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">
              Thanks for reaching out — I&apos;ll reply to the email address you
              provided.
            </p>
            {simulated ? (
              <p className="mt-3 rounded-[8px] border border-amber/40 bg-amber/10 px-3 py-2 text-xs leading-relaxed text-fg">
                Development mode: no email provider is configured, so this
                submission was logged on the server instead of delivered.
              </p>
            ) : null}
            <button
              type="button"
              onClick={resetForm}
              className="btn btn-secondary mt-5"
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={handleSubmit}
            initial={false}
            exit={{ opacity: 0 }}
            className="mt-6"
          >
            {/* Honeypot + timing trap: hidden from real users and assistive tech. */}
            <div className="hp-field" aria-hidden="true">
              <label htmlFor={`${uid}-company`}>Company (leave this empty)</label>
              <input
                id={`${uid}-company`}
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id={fieldId("name")}
                name="name"
                label="Name"
                value={values.name}
                error={errors.name?.[0]}
                touched={touched.name}
                autoComplete="name"
                maxLength={80}
                onChange={updateValue}
                onBlur={handleBlur}
                inputRef={(node) => {
                  fieldRefs.current.name = node;
                }}
              />
              <Field
                id={fieldId("email")}
                name="email"
                label="Email"
                type="email"
                value={values.email}
                error={errors.email?.[0]}
                touched={touched.email}
                autoComplete="email"
                maxLength={254}
                onChange={updateValue}
                onBlur={handleBlur}
                inputRef={(node) => {
                  fieldRefs.current.email = node;
                }}
              />
            </div>

            <div className="mt-4">
              <Field
                id={fieldId("subject")}
                name="subject"
                label="Subject"
                value={values.subject}
                error={errors.subject?.[0]}
                touched={touched.subject}
                autoComplete="off"
                maxLength={120}
                onChange={updateValue}
                onBlur={handleBlur}
                inputRef={(node) => {
                  fieldRefs.current.subject = node;
                }}
              />
            </div>

            <div className="mt-4">
              <Field
                id={fieldId("message")}
                name="message"
                label="Message"
                textarea
                value={values.message}
                error={errors.message?.[0]}
                touched={touched.message}
                maxLength={4000}
                hint={`${values.message.trim().length} / 4000`}
                onChange={updateValue}
                onBlur={handleBlur}
                inputRef={(node) => {
                  fieldRefs.current.message = node;
                }}
              />
            </div>

            {formError ? (
              <div
                role="alert"
                className="mt-4 rounded-[10px] border border-[color-mix(in_srgb,var(--danger)_50%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-3.5 py-2.5 text-sm leading-relaxed text-fg"
              >
                {formError}{" "}
                <a href={`mailto:${profile.email}`} className="link-accent">
                  {profile.email}
                </a>
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <button
                type="submit"
                disabled={status === "submitting"}
                aria-busy={status === "submitting"}
                className="btn btn-primary min-w-[184px]"
              >
                {status === "submitting" ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" className="h-4 w-4" />
                    Send message
                  </>
                )}
              </button>
              <p className="text-xs leading-relaxed text-muted">
                Or email{" "}
                <a href={`mailto:${profile.email}`} className="link-underline">
                  {profile.email}
                </a>
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

interface FieldProps {
  id: string;
  name: FieldName;
  label: string;
  value: string;
  error?: string;
  touched: boolean;
  type?: string;
  textarea?: boolean;
  autoComplete?: string;
  maxLength?: number;
  hint?: string;
  onChange: (name: FieldName, value: string) => void;
  onBlur: (name: FieldName) => void;
  inputRef: (node: HTMLInputElement | HTMLTextAreaElement | null) => void;
}

function Field({
  id,
  name,
  label,
  value,
  error,
  touched,
  type = "text",
  textarea = false,
  autoComplete,
  maxLength,
  hint,
  onChange,
  onBlur,
  inputRef,
}: FieldProps) {
  const showError = Boolean(error) && touched;
  const describedBy = [showError ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");

  const shared = {
    id,
    name,
    placeholder: " ",
    value,
    required: true,
    maxLength,
    "aria-invalid": showError ? (true as const) : undefined,
    "aria-describedby": describedBy || undefined,
    autoComplete,
    className: cn("field-input", textarea && "scroll-slim"),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(name, event.target.value),
    onBlur: () => onBlur(name),
  };

  return (
    <div className={cn("field", textarea && "field--textarea")}>
      {textarea ? (
        <textarea
          {...shared}
          ref={inputRef as Ref<HTMLTextAreaElement>}
          rows={5}
        />
      ) : (
        <input
          {...shared}
          ref={inputRef as Ref<HTMLInputElement>}
          type={type}
        />
      )}
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="mt-1 flex items-start justify-between gap-2">
        <p
          id={`${id}-error`}
          className={cn(
            "text-[12.5px] leading-snug text-[var(--danger)] transition-opacity duration-150",
            showError ? "opacity-100" : "opacity-0",
          )}
        >
          {showError ? error : "\u00A0"}
        </p>
        {hint ? (
          <p id={`${id}-hint`} className="shrink-0 font-mono text-[10.5px] text-muted">
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}
