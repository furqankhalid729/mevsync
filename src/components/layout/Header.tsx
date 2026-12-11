"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { navCta, navItems } from "@/content/nav";
import { RollingLink } from "@/components/motion/RollingLink";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuOpenRef = useRef(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);
  // Once the centre nav has slid away, surface the Menu button on desktop too.
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  // Entrance for the whole header; the centre nav slides away once the page
  // leaves the top and returns only at the top. Logo and CTA stay in place.
  useGSAP(
    () => {
      const el = header.current;
      if (!el) return;
      const reduced = prefersReducedMotion();

      if (!reduced) {
        gsap.from(el, { yPercent: -100, opacity: 0, duration: 0.9, delay: 0.3 });
      }

      let hidden = false;
      const toggle = (hide: boolean) => {
        const navEl = nav.current;
        if (!navEl || hide === hidden) return;
        hidden = hide;
        // autoAlpha also sets visibility:hidden, so hidden links can't be tabbed to.
        gsap.to(navEl, {
          yPercent: hide ? -150 : 0,
          autoAlpha: hide ? 0 : 1,
          duration: reduced ? 0 : 0.5,
          overwrite: "auto",
        });
      };

      ScrollTrigger.create({
        start: 0,
        end: "max",
        // Position-based, not direction-based: the links only come back
        // once the page is scrolled back to the top of the hero.
        onUpdate: (self) => {
          if (menuOpenRef.current) return;
          const past = self.scroll() > 120;
          toggle(past);
          setScrolled(past);
        },
      });
    },
    { scope: header },
  );

  // Theme swap over sections marked data-header-theme="dark". Rather than
  // measuring section positions once (they go stale when CRM content streams
  // in or images resize the page), check what sits under the header line on
  // every scroll frame.
  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      const headerEl = header.current;
      const x = window.innerWidth / 2;
      const y = 40;
      // First page element under the line, skipping the header itself.
      // Overlays like the WebGL canvas and cursor are pointer-events-none, so
      // elementsFromPoint already leaves them out.
      const under = document
        .elementsFromPoint(x, y)
        .find((el) => !headerEl?.contains(el));
      const dark = under?.closest('[data-header-theme="dark"]');
      setTheme(dark ? "dark" : "light");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Content that streams in after navigation can move sections without a scroll.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [pathname]);

  const effectiveTheme = menuOpen ? "dark" : theme;

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);

  return (
    <>
      <header
        ref={header}
        data-theme={effectiveTheme}
        className="fixed inset-x-0 top-0 z-50 text-black transition-colors duration-(--duration-default) ease-(--ease-default) data-[theme=dark]:text-white"
      >
        <div className="header-container grid grid-cols-[1fr_auto] items-center py-6 md:pt-[60px] md:pb-12 lg:grid-cols-[1fr_auto_1fr]">
          <Logo />

          <nav ref={nav} aria-label="Primary" className="hidden justify-self-center lg:block">
            <ul className="-mx-2.5 flex items-center">
              {navItems.map((item) => (
                <li key={item.href}>
                  <RollingLink href={item.href} className="px-[18px] py-2.5 text-body-xs leading-[18px] tracking-[-0.02em] uppercase">
                    {item.label}
                  </RollingLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center justify-end gap-6 lg:col-start-3">
            <Link
              href={navCta.href}
              className="group text-label-lg hidden p-2.5 uppercase sm:inline-flex"
            >
              <span className="relative">
                {navCta.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-1 h-(--cta-underline-height) origin-left bg-accent-muted transition-transform duration-(--duration-default) ease-(--ease-default) group-hover:scale-x-0 motion-reduce:transition-none"
                />
              </span>
            </Link>
            <button
              ref={menuButton}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
              className={`text-body-xs font-medium uppercase ${scrolled ? "lg:inline" : "lg:hidden"}`}
            >
              Menu
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}
