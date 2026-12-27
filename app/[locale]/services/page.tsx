import { t } from "@/lib/i18n";
import { getLocale, staticMetadata, type LocaleParams } from "@/lib/page";
import { HubJump, HubHeading, QuoteDetails } from "@/components/DecisionDetails";
import PageHeader from "@/components/PageHeader";
import { ServiceGrid } from "@/components/Cards";
import CtaBand from "@/components/CtaBand";
import Section from "@/components/ui/Section";

export const generateMetadata = staticMetadata("/services/", "services.title", "services.description");

export default async function ServicesPage({ params }: { params: LocaleParams }) {
  const locale = await getLocale(params);
  return (
    <>
      <PageHeader
        locale={locale}
        title={t(locale, "services.title")}
        intro={t(locale, "services.intro")}
        image="homeLakeside"
        crumbs={[{ label: t(locale, "nav.services"), path: "/services/" }]}
      >
        <HubJump locale={locale} kind="services" id="services-list" />
      </PageHeader>
      <Section id="services-list" spacing="sm" className="pb-24">
        <HubHeading locale={locale} kind="services" id="services-list-title" />
        <ServiceGrid locale={locale} />
        <QuoteDetails locale={locale} />
      </Section>
      <CtaBand locale={locale} />
    </>
  );
}
