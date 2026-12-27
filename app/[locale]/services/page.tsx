import { getMessages, t } from "@/lib/i18n";
import { isPublished } from "@/lib/content";
import { serviceListLd } from "@/lib/jsonld";
import { absoluteUrl, localePath } from "@/lib/paths";
import JsonLd from "@/components/JsonLd";
import { getLocale, staticMetadata, type LocaleParams } from "@/lib/page";
import { HubJump, HubHeading, QuoteDetails } from "@/components/DecisionDetails";
import PageHeader from "@/components/PageHeader";
import { ServiceGrid } from "@/components/Cards";
import CtaBand from "@/components/CtaBand";
import Section from "@/components/ui/Section";

export const generateMetadata = staticMetadata("/services/", "services.title", "services.description");

export default async function ServicesPage({ params }: { params: LocaleParams }) {
  const locale = await getLocale(params);
  const services = Object.entries(getMessages(locale).services.items)
    .filter(([slug]) => isPublished(locale, "services", slug))
    .map(([slug, v]) => ({ name: v.title, url: absoluteUrl(localePath(locale, `/services/${slug}/`)) }));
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
      <JsonLd data={serviceListLd(services)} />
    </>
  );
}
