import Link from "next/link";
import { cn } from "@/lib/cn";

interface RollingLinkProps {
  href: string;
  children: string;
  className?: string;
  onClick?: () => void;
}

/** Label rolls up on hover; the duplicate is hidden from assistive tech. */
export function RollingLink({
  href,
  children,
  className,
  onClick,
}: RollingLinkProps) {
  const classes = cn("group relative inline-flex overflow-hidden", className);
  const inner = (
    <>
      <span className="block transition-transform duration-(--duration-fast) ease-(--ease-default) group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-y-full transition-transform duration-(--duration-fast) ease-(--ease-default) group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:hidden"
      >
        {children}
      </span>
    </>
  );

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {inner}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} onClick={onClick}>
      {inner}
    </a>
  );
}
