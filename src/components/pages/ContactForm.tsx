"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitContact } from "@/lib/actions/contact";
import { BUDGETS, INTERESTS, initialContactState, type ContactField } from "@/lib/actions/contact-shared";
import { cn } from "@/lib/cn";

const fieldClass =
  "w-full rounded-sm bg-[#f2f2f2] px-4 py-3.5 text-body-xs text-black outline-none transition-[background-color,box-shadow] placeholder:text-gray-500 hover:bg-[#ececec] focus:bg-white focus:shadow-[inset_0_0_0_1px_#000] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--color-accent-pink)]";

const chipClass =
  "flex cursor-pointer items-center gap-2.5 rounded-sm bg-[#f2f2f2] px-3.5 py-3 text-body-xs transition-colors hover:bg-[#e9e9e9] has-checked:bg-black has-checked:text-white has-focus-visible:shadow-[inset_0_0_0_1px_#000]";

const Dot = () => <span className="text-accent-muted">.</span>;

/** Small uppercase label above a field or group. */
const labelClass = "text-caption tracking-[0.04em] text-gray-500 uppercase";

const FIELDS = [
  { f: "name", label: "Name", placeholder: "Your name", type: "text", auto: "name", required: true },
  { f: "company", label: "Company", placeholder: "Company name", type: "text", auto: "organization", required: false },
  { f: "email", label: "Email", placeholder: "you@company.com", type: "email", auto: "email", required: true },
  { f: "phone", label: "Phone", placeholder: "Your phone number", type: "tel", auto: "tel", required: true },
] as const;

/** The three stages of the enquiry, and which fields each one covers. */
const STEPS = [
  { id: "details", label: "Your details", fields: ["name", "company", "email", "phone"] },
  { id: "scope", label: "Scope & budget", fields: [] },
  { id: "project", label: "Project", fields: ["message"] },
] as const satisfies ReadonlyArray<{ id: string; label: string; fields: ContactField[] }>;

const LAST = STEPS.length - 1;

/** Client-side checks that mirror the server's, so a step only advances when it's valid. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s().-]{5,24}$/;

/**
 * Enquiry form, matching the one on mevsync.com: name, company, email and
 * phone; the services you're interested in; a budget range; the project.
 * It's split into three steps with a progress bar that fills as you advance;
 * every field stays mounted, so the one server action still receives them all.
 */
export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initialContactState);
  const [step, setStep] = useState(0);
  const [stepErrors, setStepErrors] = useState<Partial<Record<ContactField, string>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  // If the server rejects the submit, jump to the first step that has an error.
  useEffect(() => {
    if (state.status !== "error") return;
    const first = Object.keys(state.errors)[0] as ContactField | undefined;
    if (!first) return;
    const idx = STEPS.findIndex((s) => (s.fields as ContactField[]).includes(first));
    if (idx >= 0) setStep(idx);
  }, [state]);

  const err = (f: ContactField) => stepErrors[f] ?? state.errors[f];
  const errId = (f: ContactField) => (err(f) ? `${f}-error` : undefined);
  const FieldError = ({ f }: { f: ContactField }) =>
    err(f) ? (
      <p id={`${f}-error`} className="mt-2 text-body-xs text-accent-pink">
        {err(f)}
      </p>
    ) : null;

  /** Validate the fields on the current step before letting the user move on. */
  function validateStep(i: number): boolean {
    const form = formRef.current;
    if (!form) return true;
    const val = (name: string) =>
      ((form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "").trim();
    const next: Partial<Record<ContactField, string>> = {};

    if (i === 0) {
      const name = val("name");
      if (!name) next.name = "Please enter your name.";
      else if (name.length > 100) next.name = "Name must be 100 characters or fewer.";

      const email = val("email");
      if (!email) next.email = "Please enter your email.";
      else if (!EMAIL_RE.test(email) || email.length > 200) next.email = "Please enter a valid email address.";

      const phone = val("phone");
      if (!phone) next.phone = "Please enter your phone number.";
      else if (!PHONE_RE.test(phone)) next.phone = "Please enter a valid phone number.";

      if (val("company").length > 100) next.company = "Company must be 100 characters or fewer.";
    }

    setStepErrors(next);
    if (Object.keys(next).length > 0) {
      const firstBad = Object.keys(next)[0];
      (form.elements.namedItem(firstBad) as HTMLInputElement | null)?.focus();
      return false;
    }
    return true;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(LAST, s + 1));
  }

  function goBack() {
    setStepErrors({});
    setStep((s) => Math.max(0, s - 1));
  }

  // On non-final steps, Enter should advance rather than submit the whole form.
  function onKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    if (e.key !== "Enter" || step === LAST) return;
    const target = e.target as HTMLElement;
    if (target.tagName === "TEXTAREA") return;
    e.preventDefault();
    goNext();
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="mx-auto max-w-[1040px]">
      {/* Heading row */}
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <p className="text-caption leading-none tracking-[-0.01em]">
          <span className="text-accent-muted">/ </span>Contact us
        </p>
        <h2 className="max-w-[560px] text-heading-md text-balance">
          The right partner at the right moment changes everything
          <Dot />
        </h2>
      </div>

      <div className="mt-10 rounded-md bg-[#f7f7f7] px-6 py-10 md:mt-14 md:px-12 md:py-14">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h3 className="max-w-[520px] text-heading-lg">
            Tell us about your next stage
            <Dot />
          </h3>
          <a
            href="mailto:info@mevsync.com"
            className="self-start border-b-2 border-accent-muted pb-0.5 text-body-md transition-colors hover:border-black md:self-auto"
          >
            info@mevsync.com
          </a>
        </div>

        {state.status === "success" ? (
          <p role="status" className="mt-12 max-w-[640px] text-heading-md">
            {state.message}
          </p>
        ) : (
          <>
            {/* Progress bar — fills as you move through the steps. */}
            <div className="mt-8 md:mt-10">
              <div className="flex items-center justify-between gap-3">
                {STEPS.map((s, i) => (
                  <span
                    key={s.id}
                    className={cn(
                      "text-caption tracking-[0.04em] uppercase transition-colors",
                      i <= step ? "text-black" : "text-gray-400",
                    )}
                  >
                    <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="hidden sm:inline"> {s.label}</span>
                  </span>
                ))}
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#e4e4e4]">
                <div
                  className="h-full rounded-full bg-black transition-[width] duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                  role="progressbar"
                  aria-valuenow={step + 1}
                  aria-valuemin={1}
                  aria-valuemax={STEPS.length}
                  aria-label={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step].label}`}
                />
              </div>
            </div>

            <form ref={formRef} action={formAction} onKeyDown={onKeyDown} noValidate className="mt-10 grid gap-10 md:mt-12">
              {/* Honeypot, hidden from people and assistive tech. */}
              <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
                <label>
                  Website
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              {/* Step 1 — contact details. */}
              <div hidden={step !== 0} className="grid gap-5 md:grid-cols-2">
                {FIELDS.map(({ f, label, placeholder, type, auto, required }) => (
                  <div key={f}>
                    <label htmlFor={f} className={labelClass}>
                      {label}
                      {required ? <span className="text-accent-pink"> *</span> : null}
                    </label>
                    <input
                      id={f}
                      name={f}
                      type={type}
                      autoComplete={auto}
                      placeholder={placeholder}
                      required={required}
                      defaultValue={state.values[f]}
                      aria-invalid={err(f) ? true : undefined}
                      aria-describedby={errId(f)}
                      className={cn(fieldClass, "mt-2 bg-white hover:bg-white")}
                    />
                    <FieldError f={f} />
                  </div>
                ))}
              </div>

              {/* Step 2 — interests and budget. */}
              <div hidden={step !== 1} className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:gap-10">
                <fieldset>
                  <legend className={labelClass}>I&apos;m interested in</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {INTERESTS.map((i) => (
                      <label key={i} className={cn(chipClass, "bg-white hover:bg-[#ececec]")}>
                        <input
                          type="checkbox"
                          name="interests"
                          value={i}
                          defaultChecked={state.values.interests.includes(i)}
                          className="peer sr-only"
                        />
                        <span aria-hidden className="size-2 shrink-0 rounded-full bg-gray-300 transition-colors peer-checked:bg-accent" />
                        {i}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className={labelClass}>Budget, USD</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {BUDGETS.map((b) => (
                      <label key={b} className={cn(chipClass, "bg-white hover:bg-[#ececec]")}>
                        <input
                          type="radio"
                          name="budget"
                          value={b}
                          defaultChecked={state.values.budget === b}
                          className="peer sr-only"
                        />
                        <span aria-hidden className="size-2 shrink-0 rounded-full bg-gray-300 transition-colors peer-checked:bg-accent" />
                        {b}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              {/* Step 3 — the project. */}
              <div hidden={step !== 2}>
                <label htmlFor="message" className={labelClass}>
                  Project
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  defaultValue={state.values.message}
                  placeholder="What should we build?"
                  aria-invalid={err("message") ? true : undefined}
                  aria-describedby={errId("message")}
                  className={cn(fieldClass, "mt-2 resize-y bg-white hover:bg-white")}
                />
                <FieldError f="message" />
              </div>

              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                {state.status === "error" ? (
                  <p role="alert" className="text-body-xs text-accent-pink">
                    {state.message}
                  </p>
                ) : (
                  <p className="text-body-xs text-gray-500">
                    <span className="text-accent-pink">*</span> Required
                  </p>
                )}

                <div className="flex items-center gap-3">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={goBack}
                      className="rounded-full border border-gray-300 px-7 py-3.5 text-body-xs font-bold tracking-[0.04em] text-black uppercase transition-colors hover:border-black"
                    >
                      Back
                    </button>
                  ) : null}

                  {step < LAST ? (
                    <button
                      type="button"
                      onClick={goNext}
                      className="rounded-full bg-black px-8 py-3.5 text-body-xs font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-accent-dark"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={pending}
                      className="rounded-full bg-black px-8 py-3.5 text-body-xs font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-accent-dark disabled:opacity-50"
                    >
                      {pending ? "Sending…" : "Send"}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
