import Link from "next/link";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Mevsync home"
      className={`text-2xl font-bold tracking-tighter ${className ?? ""}`}
    >
      mevsync<span className="text-accent">.</span>
    </Link>
  );
}
