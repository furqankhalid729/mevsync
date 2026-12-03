"use client";

import { useId, useState } from "react";

/** UI only: no backend yet. */
export function NewsletterForm() {
  const id = useId();
  const [done, setDone] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
      className="w-full max-w-md"
    >
      <label htmlFor={id} className="sr-only">
        Email address
      </label>
      <div className="flex items-center border-b border-white/40 focus-within:border-accent">
        <input
          id={id}
          type="email"
          required
          placeholder="YOUR EMAIL HERE"
          autoComplete="email"
          className="min-w-0 flex-1 bg-transparent py-3 text-sm uppercase text-white placeholder:text-gray-500 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Subscribe"
          className="px-2 py-3 text-lg text-white"
        >
          →
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-xs text-gray-400">
        {done ? "Thanks! (Demo only, nothing was sent.)" : ""}
      </p>
    </form>
  );
}
