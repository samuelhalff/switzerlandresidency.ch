import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "./cn";

/** Editorial list: big serif word, one line, long thin arrow, 1px dividers. */
export function HairlineList({ children, className }: { children: ReactNode; className?: string }) {
  return <ul className={cn("border-t border-line", className)}>{children}</ul>;
}

export function HairlineRow({
  title,
  text,
  href,
  size = "lg",
  compact = false,
}: {
  title: string;
  text?: string;
  href?: string;
  /** lg = large serif word (home, hubs); md = compact. */
  size?: "md" | "lg";
  /** Phones: title and arrow only; the description shows from sm up. */
  compact?: boolean;
}) {
  const inner = (
    <>
      <div className="min-w-0 flex-1 transition-transform duration-500 ease-out group-hover:translate-x-3 motion-reduce:transform-none sm:grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-baseline sm:gap-10 sm:group-hover:translate-x-4">
        <h3
          className={cn(
            "transition-colors group-hover:text-accent",
            size === "lg" ? "text-[1.9rem] leading-tight sm:text-[2.6rem]" : "text-[1.45rem] leading-snug sm:text-[1.75rem]",
          )}
        >
          {title}
        </h3>
        {text ? <p className={cn("mt-2 max-w-xl text-[0.98rem] text-muted sm:mt-0", compact && "hidden sm:block")}>{text}</p> : null}
      </div>
      {href ? (
        // Long thin editorial arrow (echoes the logo's line mark); slides right and warms on hover.
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 56 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mr-3 mt-3 h-3.5 w-10 shrink-0 text-ink/70 transition-[transform,color] duration-500 ease-out group-hover:translate-x-2 group-hover:text-accent motion-reduce:transition-none sm:mr-4 sm:mt-0 sm:w-14"
        >
          <path d="M1 7 H54" />
          <path d="M47 1 L54 7 L47 13" />
        </svg>
      ) : null}
    </>
  );
  // The hover wash sits exactly between the hairlines and starts where they start; the text
  // slides in a little so it never touches the edge of the wash.
  const row = cn("flex items-start gap-6 py-7 sm:items-center sm:py-9", compact && "py-4");
  const wash =
    "transition-colors duration-500 hover:bg-[linear-gradient(90deg,rgb(var(--accent)/0.08),transparent_80%)]";
  return (
    <li className="border-b border-line" data-reveal="">
      {href ? (
        <Link prefetch={false} href={href} className={cn("group", row, wash)}>
          {inner}
        </Link>
      ) : (
        <div className={row}>{inner}</div>
      )}
    </li>
  );
}
