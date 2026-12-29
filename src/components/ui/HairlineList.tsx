import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "./cn";

/** Editorial list: a serif title, description and fine dividers. */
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
  /** Phones: title only; the description shows from sm up. */
  compact?: boolean;
}) {
  const inner = (
    <>
      <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-baseline sm:gap-10">
        <h3
          className={cn(
            "transition-colors group-hover:text-accent",
            href && "underline decoration-line underline-offset-4 group-hover:decoration-current group-focus-visible:decoration-current",
            size === "lg" ? "text-[1.9rem] leading-tight sm:text-[2.6rem]" : "text-[1.45rem] leading-snug sm:text-[1.75rem]",
          )}
        >
          {title}
        </h3>
        {text ? <p className={cn("mt-2 max-w-xl text-[0.98rem] text-muted sm:mt-0", compact && "hidden sm:block")}>{text}</p> : null}
      </div>
    </>
  );
  const row = cn("flex items-start gap-6 py-7 sm:items-center sm:py-9", compact && "py-4");
  const wash =
    "transition-colors hover:bg-[rgb(var(--accent)/0.04)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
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
