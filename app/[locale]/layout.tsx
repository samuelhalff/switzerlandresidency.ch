import { POSTHOG_ENABLED } from "@/lib/posthog";
import { posthogCopy } from "@/lib/posthog-copy";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import "../globals.css";
import { fraunces, frauncesItalic, inter } from "@/lib/fonts";
import { htmlLang, isLocale, locales, t } from "@/lib/i18n";
import { localePath } from "@/lib/paths";
import { GA_ID, NOINDEX, SITE_NAME, SITE_URL } from "@/lib/site";
import { organizationLd, websiteLd } from "@/lib/jsonld";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import AnalyticsBootstrap from "@/components/Analytics";
import CookieBanner from "@/components/CookieBanner";
import AttributionCapture from "@/components/AttributionCapture";
import { THEME_COLORS, themeInitScript } from "@/lib/theme";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  robots: NOINDEX ? { index: false, follow: false } : undefined,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  // Single, unscoped meta: the inline no-flash script and ThemeToggle keep its content in
  // sync with the effective theme, so a manual light/dark choice overrides the OS preference.
  themeColor: THEME_COLORS.light,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={htmlLang[locale]} className={`${fraunces.variable} ${frauncesItalic.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the saved light/dark choice before first paint. */}
        <script id="theme-init" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <AnalyticsBootstrap />
        <JsonLd data={[organizationLd(), websiteLd(locale)]} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-ink px-5 py-2.5 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t(locale, "common.skipToContent")}
        </a>
        <Header locale={locale} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer locale={locale} />
        <AttributionCapture />
        {(GA_ID || POSTHOG_ENABLED) ? (
          <CookieBanner
            text={t(locale, "cookies.text") + (POSTHOG_ENABLED ? " " + posthogCopy(locale).banner : "")}
            accept={t(locale, "cookies.accept")}
            decline={t(locale, "cookies.decline")}
            more={t(locale, "cookies.more")}
            label={t(locale, "cookies.label")}
            privacyHref={localePath(locale, "/privacy/")}
          />
        ) : null}
      </body>
    </html>
  );
}
