"use client";

import { useActionState } from "react";
import { submitContact } from "@/lib/actions/contact";
import { STARTING_POINTS, initialContactState, type ContactField } from "@/lib/actions/contact-shared";
import { cn } from "@/lib/cn";

const fieldClass =
  "w-full rounded-sm bg-[#f2f2f2] px-4 py-3.5 text-[14px] text-black outline-none transition-[background-color,box-shadow] placeholder:text-gray-500 hover:bg-[#ececec] focus:bg-white focus:shadow-[inset_0_0_0_1px_#000] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--color-accent-pink)]";

function Step({ n, title, id }: { n: number; title: string; id: string }) {
  return (
    <h2 id={id} className="text-[clamp(1.6rem,2.4vw,2rem)] leading-tight font-normal tracking-[-0.04em]">
      <span className="text-accent-muted">/ </span>
      <span className="font-bold">{n}.</span> {title}
      <span className="text-accent-muted">.</span>
    </h2>
  );
}

/**
 * Four-step enquiry form: starting points (multi-select chips), context,
 * investment, then contact details. Posts to a server action; values are
 * echoed back on error so nothing typed is lost.
 */
export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initialContactState);

  if (state.status === "success") {
    return (
      <div role="status" className="mx-auto max-w-[540px] py-16 text-center">
        <p className="text-[clamp(2rem,4vw,3rem)] leading-tight font-normal tracking-[-0.04em]">
          Message sent<span className="text-accent-muted">.</span>
        </p>
        <p className="text-body-md mt-4 text-black">{state.message}</p>
      </div>
    );
  }

  const err = (f: ContactField) => state.errors[f];
  const errId = (f: ContactField) => (err(f) ? `${f}-error` : undefined);
  const FieldError = ({ f }: { f: ContactField }) =>
    err(f) ? (
      <p id={`${f}-error`} className="mt-2 text-[13px] text-accent-pink">
        {err(f)}
      </p>
    ) : null;

  return (
    <form action={formAction} noValidate className="mx-auto flex max-w-[540px] flex-col gap-16 md:gap-20">
      {/* Honeypot, hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "error" ? (
        <p role="alert" className="-mb-8 text-[14px] text-accent-pink">
          {state.message}
        </p>
      ) : null}

      <fieldset aria-describedby={errId("starting")}>
        <legend className="contents">
          <Step n={1} id="step-1" title="Choose a starting point" />
        </legend>
        <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
          {STARTING_POINTS.map((sp) => (
            <label
              key={sp}
              className="group flex cursor-pointer items-center gap-3 rounded-sm bg-[#f2f2f2] px-4 py-3.5 text-[14px] transition-colors hover:bg-[#e9e9e9] has-checked:bg-black has-checked:text-white has-focus-visible:shadow-[inset_0_0_0_1px_#000]"
            >
              <input
                type="checkbox"
                name="starting"
                value={sp}
                defaultChecked={state.values.starting.includes(sp)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full bg-gray-300 transition-colors peer-checked:bg-accent"
              />
              {sp}
            </label>
          ))}
        </div>
        <FieldError f="starting" />
      </fieldset>

      <div>
        <label htmlFor="message">
          <Step n={2} id="step-2" title="Tell us more" />
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          defaultValue={state.values.message}
          placeholder="We're as interested in the context as in the project. Tell us where you are today, what you're trying to achieve and anything else that helps us understand how we can help."
          aria-invalid={err("message") ? true : undefined}
          aria-describedby={errId("message")}
          className={cn(fieldClass, "mt-8 resize-y")}
        />
        <FieldError f="message" />
      </div>

      <div>
        <label htmlFor="investment">
          <Step n={3} id="step-3" title="Define the investment" />
        </label>
        <input
          id="investment"
          name="investment"
          type="text"
          defaultValue={state.values.investment}
          placeholder={'A number, a range or "not sure yet"'}
          aria-invalid={err("investment") ? true : undefined}
          aria-describedby={errId("investment")}
          className={cn(fieldClass, "mt-8")}
        />
        <FieldError f="investment" />
      </div>

      <fieldset>
        <legend className="contents">
          <Step n={4} id="step-4" title="Introduce yourself" />
        </legend>
        <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
          {(
            [
              ["name", "Name", "given-name", "text"],
              ["surname", "Surname", "family-name", "text"],
              ["email", "Email", "email", "email"],
              ["company", "Company", "organization", "text"],
            ] as const
          ).map(([f, label, auto, type]) => (
            <div key={f}>
              <label htmlFor={f} className="sr-only">
                {label}
                {f === "name" || f === "email" ? " (required)" : " (optional)"}
              </label>
              <input
                id={f}
                name={f}
                type={type}
                autoComplete={auto}
                placeholder={label}
                required={f === "name" || f === "email"}
                defaultValue={state.values[f]}
                aria-invalid={err(f) ? true : undefined}
                aria-describedby={errId(f)}
                className={fieldClass}
              />
              <FieldError f={f} />
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col items-center gap-10">
        <label className="flex cursor-pointer items-center gap-2.5 text-[13px]">
          <input
            type="checkbox"
            name="newsletter"
            defaultChecked={state.values.newsletter}
            className="size-3.5 accent-[var(--color-accent-dark)]"
          />
          I&apos;d like to receive the Mevsync newsletter every two weeks
        </label>

        <button
          type="submit"
          disabled={pending}
          className="group text-body-lg inline-flex items-center gap-2 p-[10px] font-bold uppercase disabled:opacity-50"
        >
          <span className="relative pb-1">
            {pending ? "Sending…" : "Send inquiry"}
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-(--cta-underline-height) origin-right bg-accent-muted transition-transform duration-(--duration-default) ease-(--ease-default) group-hover:scale-x-0 motion-reduce:transition-none"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-(--cta-underline-height) origin-left scale-x-0 bg-accent-muted transition-transform delay-150 duration-(--duration-default) ease-(--ease-default) group-hover:scale-x-100 motion-reduce:hidden"
            />
          </span>
          <span
            aria-hidden
            className="transition-transform duration-(--duration-arrow) group-hover:translate-x-1 motion-reduce:transition-none"
          >
            →
          </span>
        </button>
      </div>
    </form>
  );
}
