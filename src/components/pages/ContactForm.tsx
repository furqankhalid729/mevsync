"use client";

import { useActionState } from "react";
import { submitContact } from "@/lib/actions/contact";
import { BUDGETS, initialContactState, type ContactField } from "@/lib/actions/contact-shared";
import { cn } from "@/lib/cn";

const inputClass =
  "w-full border-b border-gray-400 bg-transparent py-3 text-lg outline-none transition-colors placeholder:text-gray-500 focus:border-black aria-[invalid=true]:border-accent-pink";

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initialContactState);

  if (state.status === "success") {
    return (
      <div role="status" className="max-w-xl">
        <p className="text-3xl font-semibold tracking-tight">Message sent.</p>
        <p className="mt-4 text-lg text-gray-700">{state.message}</p>
      </div>
    );
  }

  const err = (f: ContactField) => state.errors[f];
  const describe = (f: ContactField) => (err(f) ? `${f}-error` : undefined);

  const field = (f: ContactField, label: string, node: (common: Record<string, unknown>) => React.ReactNode, required = true) => (
    <div>
      <label htmlFor={f} className="mb-1 block text-sm uppercase text-gray-700">
        {label}
        {required ? <span aria-hidden="true"> *</span> : <span className="text-gray-500"> (optional)</span>}
      </label>
      {node({
        id: f,
        name: f,
        required,
        "aria-invalid": err(f) ? true : undefined,
        "aria-describedby": describe(f),
        className: inputClass,
      })}
      {err(f) ? (
        <p id={`${f}-error`} className="mt-2 text-sm text-accent-pink">
          {err(f)}
        </p>
      ) : null}
    </div>
  );

  return (
    <form action={formAction} noValidate className="grid max-w-2xl gap-8">
      {state.status === "error" ? (
        <p role="alert" className="text-accent-pink">
          {state.message}
        </p>
      ) : null}
      {field("name", "Name", (c) => (
        <input type="text" autoComplete="name" defaultValue={state.values.name} {...c} />
      ))}
      {field("email", "Email", (c) => (
        <input type="email" autoComplete="email" defaultValue={state.values.email} {...c} />
      ))}
      {field("company", "Company", (c) => (
        <input type="text" autoComplete="organization" defaultValue={state.values.company} {...c} />
      ), false)}
      {field("budget", "Budget", (c) => (
        <select defaultValue={state.values.budget} {...c}>
          <option value="" disabled>
            Select a range
          </option>
          {BUDGETS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      ))}
      {field("message", "Message", (c) => (
        <textarea rows={5} defaultValue={state.values.message} {...c} />
      ))}
      <button
        type="submit"
        disabled={pending}
        aria-disabled={pending}
        data-cursor="view"
        className={cn(
          "w-fit rounded-full bg-black px-8 py-4 text-sm font-medium uppercase text-white transition-colors hover:bg-accent-dark disabled:opacity-60 motion-reduce:transition-none",
        )}
      >
        {pending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
