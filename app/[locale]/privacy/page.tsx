import { POSTHOG_ENABLED } from "@/lib/posthog";
import { posthogCopy } from "@/lib/posthog-copy";
import { getMessages, t } from "@/lib/i18n";
import { GA_ID } from "@/lib/site";
import { getLocale, staticMetadata, type LocaleParams } from "@/lib/page";
import PageHeader from "@/components/PageHeader";
import Section from "@/components/ui/Section";
import LegalText from "@/components/LegalText";
import CookieSettingsButton from "@/components/CookieSettingsButton";

export const generateMetadata = staticMetadata("/privacy/", "privacy.title", "privacy.description");

/** Bump when the policy text changes. */
const UPDATED = POSTHOG_ENABLED ? "2026-12-28" : "2026-10-26";

export default async function PrivacyPage({ params }: { params: LocaleParams }) {
  const locale = await getLocale(params);
  return (
    <>
      <PageHeader
        locale={locale}
        title={t(locale, "privacy.title")}
        crumbs={[{ label: t(locale, "nav.privacy"), path: "/privacy/" }]}
      >
        <p className="mt-4 text-sm text-muted">
          {t(locale, "privacy.updatedLabel")}: <time dateTime={UPDATED}>{UPDATED}</time>
        </p>
      </PageHeader>
      <Section spacing="sm" container="narrow" className="pb-24">
        <LegalText sections={getMessages(locale).privacy.sections} />
        {POSTHOG_ENABLED && <p className="mt-8">{posthogCopy(locale).policy}</p>}
        {(GA_ID || POSTHOG_ENABLED) ? (
          <div className="mt-8">
            <CookieSettingsButton variant="button" label={t(locale, "footer.cookieSettings")} />
          </div>
        ) : null}
      </Section>
    </>
  );
}
