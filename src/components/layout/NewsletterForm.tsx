"use client";

import { useId, useState } from "react";

/** Pill-shaped email field with an arrow button. UI only: no backend yet. */
export function NewsletterForm() {
  const id = useId();
  const [done, setDone] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
      className="w-full max-w-[360px]"
    >
      <label htmlFor={id} className="sr-only">
        Email address
      </label>
      <div className="flex h-14 items-center rounded-full border border-white/70 pr-2 pl-5 transition-colors focus-within:border-accent">
        <input
          id={id}
          type="email"
          required
          placeholder="Enter your email"
          autoComplete="email"
          className="min-w-0 flex-1 bg-transparent text-body-xs text-white placeholder:text-white/45 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Subscribe"
          className="grid size-10 place-items-center rounded-full text-white transition-colors hover:bg-accent hover:text-black"
        >
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4 12 12 4M5.5 4H12v6.5" />
          </svg>
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-caption text-white/50">
        {done ? "Thanks! (Demo only, nothing was sent.)" : ""}
      </p>
    </form>
  );
}
