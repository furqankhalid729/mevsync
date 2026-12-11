"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { navCta, navItems } from "@/content/nav";
import { Logo } from "./Logo";

const FOCUSABLE = "a[href], button:not([disabled])";

// Nav links plus the primary CTA, numbered together like the reference menu.
const menuLinks = [...navItems, navCta];

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const lenis = useLenis();
  const overlay = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Scroll lock, Esc, resize-to-desktop, focus trap.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !overlay.current) return;
      const items = Array.from(
        overlay.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mql.matches && onClose();
    mql.addEventListener("change", onChange);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      mql.removeEventListener("change", onChange);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [open, lenis, onClose]);

  useGSAP(
    () => {
      const el = overlay.current;
      if (!el) return;
      const reduced = prefersReducedMotion();
      const links = el.querySelectorAll("[data-menu-item]");

      if (open) {
        wasOpen.current = true;
        gsap.set(el, { visibility: "visible" });
        if (reduced) {
          gsap.set(el, { clipPath: "inset(0% 0% 0% 0%)" });
        } else {
          gsap
            .timeline()
            .fromTo(
              el,
              { clipPath: "inset(0% 0% 100% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7 },
            )
            .fromTo(
              links,
              { yPercent: 100, opacity: 0 },
              { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.6 },
              0.15,
            );
        }
        closeButton.current?.focus();
      } else if (wasOpen.current) {
        gsap.to(el, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: reduced ? 0 : 0.5,
          onComplete: () => {
            gsap.set(el, { visibility: "hidden" });
          },
        });
      }
    },
    { dependencies: [open], scope: overlay },
  );

  return (
    <div
      id="mobile-menu"
      ref={overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      style={{ visibility: "hidden", clipPath: "inset(0% 0% 100% 0%)" }}
      className="fixed inset-0 z-[60] flex flex-col bg-black px-5 py-4 text-white md:px-8"
    >
      <div className="flex items-center justify-between">
        <Logo />
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          className="text-body-xs font-medium uppercase"
        >
          Close
        </button>
      </div>

      <nav aria-label="Menu" className="flex flex-1 items-center justify-center">
        <ul className="flex flex-col gap-1 md:gap-2">
          {menuLinks.map((item, i) => (
            <li key={item.href} className="overflow-hidden">
              <a
                data-menu-item
                href={item.href}
                onClick={onClose}
                className="group flex items-start gap-4 text-heading-xl uppercase leading-[0.95] md:gap-7"
              >
                <span className="mt-[0.5em] text-body-xs font-medium tabular-nums text-white/40 transition-colors duration-(--duration-fast) group-hover:text-accent">
                  ({String(i + 1).padStart(2, "0")})
                </span>
                <span className="relative inline-block transition-transform duration-(--duration-default) ease-(--ease-default) group-hover:translate-x-2 motion-reduce:transition-none">
                  {item.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
