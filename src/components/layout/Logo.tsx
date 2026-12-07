import Link from "next/link";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Mevsync home"
      className={`text-[34px] leading-[44px] font-bold tracking-[-0.04em] ${className ?? ""}`}
    >
      mevsync<span className="text-accent">.</span>
    </Link>
  );
}
