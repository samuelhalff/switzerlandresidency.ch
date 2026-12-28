"use client";

import { useEffect, useRef, useState } from "react";
import { CONSENT_EVENT, clearAnalyticsCookies, consentState, readConsent, writeConsent, type ConsentValue } from "@/lib/consent";
import { forgetStoredAttribution, persistAttribution } from "@/lib/attribution";
import Button from "./ui/Button";
import { usePathname } from "next/navigation";
import { capturePosthogPageview, posthogNeedsChoice, setPosthogConsent } from "@/lib/posthog";

type Props = {
  text: string;
  accept: string;
  decline: string;
  more: string;
  label: string;
  privacyHref: string;
};

/**
 * The banner only stores the visitor's choice and sends a Consent Mode update for all four keys.
 * gtag.js itself is loaded on every page by <AnalyticsBootstrap>, with region defaults.
 */
function applyChoice(value: ConsentValue) {
  window.gtag?.("consent", "update", consentState(value));
  if (value === "granted") {
    persistAttribution();
  } else {
    clearAnalyticsCookies();
    forgetStoredAttribution();
  }
}

export default function CookieBanner({ text, accept, decline, more, label, privacyHref }: Props) {
  const [open, setOpen] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => { capturePosthogPageview(); }, [pathname]);
  useEffect(() => {
    window.addEventListener("storage", capturePosthogPageview);
    return () => window.removeEventListener("storage", capturePosthogPageview);
  }, []);

  useEffect(() => {
    if (readConsent() === null || posthogNeedsChoice(readConsent() === "granted")) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_EVENT, reopen);
  }, []);

  const choose = (value: ConsentValue) => {
    writeConsent(value);
    setPosthogConsent(value === "granted");
    capturePosthogPageview();
    applyChoice(value);
    setOpen(false);
  };

  // Publish the banner's height while it is open, so forms can keep their submit button and
  // error messages clear of it (see the scroll-margin / padding rules in globals.css).
  useEffect(() => {
    const el = bannerRef.current;
    if (!open || !el) return;
    const root = document.documentElement;
    const publish = () => {
      const rect = el.getBoundingClientRect();
      const height = rect.height > 0 ? Math.ceil(window.innerHeight - rect.top) : 0;
      root.style.setProperty("--cookie-banner-h", `${Math.max(0, height)}px`);
    };
    root.setAttribute("data-cookie-banner", "");
    publish();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(publish);
    observer?.observe(el);
    window.addEventListener("resize", publish);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", publish);
      root.removeAttribute("data-cookie-banner");
      root.style.removeProperty("--cookie-banner-h");
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      ref={bannerRef}
      role="region"
      aria-label={label}
      className="cookie-banner fixed inset-x-2 bottom-2 z-50 rounded-soft bg-surface px-3 py-2 sm:px-5 sm:py-4 shadow-[inset_0_0_0_1px_rgb(var(--line)),0_10px_30px_-12px_rgb(var(--shadow)/0.25)] sm:inset-x-6 sm:bottom-6"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-tight sm:leading-snug text-ink">
          {text}{" "}
          <a className="link" href={privacyHref}>
            {more}
          </a>
        </p>
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <Button variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={() => choose("denied")}>
            {decline}
          </Button>
          <Button variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={() => choose("granted")}>
            {accept}
          </Button>
        </div>
      </div>
    </div>
  );
}
