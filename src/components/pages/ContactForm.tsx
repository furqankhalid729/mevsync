"use client";

import { useActionState } from "react";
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

/**
 * Enquiry form, matching the one on mevsync.com: name, company, email and
 * phone; the services you're interested in; a budget range; the project.
 * A server action validates it and forwards it to the main site's endpoint.
 */
export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initialContactState);

  const err = (f: ContactField) => state.errors[f];
  const errId = (f: ContactField) => (err(f) ? `${f}-error` : undefined);
  const FieldError = ({ f }: { f: ContactField }) =>
    err(f) ? (
      <p id={`${f}-error`} className="mt-2 text-body-xs text-accent-pink">
        {err(f)}
      </p>
    ) : null;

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
          <form action={formAction} noValidate className="mt-10 grid gap-10 md:mt-12">
            {/* Honeypot, hidden from people and assistive tech. */}
            <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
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

            <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:gap-10">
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

            <div>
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
              <button
                type="submit"
                disabled={pending}
                className="rounded-full bg-black px-8 py-3.5 text-body-xs font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-accent-dark disabled:opacity-50"
              >
                {pending ? "Sending…" : "Send"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
