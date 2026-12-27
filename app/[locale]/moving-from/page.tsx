import { t } from "@/lib/i18n";
import { getLocale, staticMetadata, type LocaleParams } from "@/lib/page";
import { HubJump, HubHeading } from "@/components/DecisionDetails";
import PageHeader from "@/components/PageHeader";
import { OriginGrid } from "@/components/Cards";
import CtaBand from "@/components/CtaBand";
import Section from "@/components/ui/Section";

export const generateMetadata = staticMetadata("/moving-from/", "origins.title", "origins.description");

export default async function MovingFromPage({ params }: { params: LocaleParams }) {
  const locale = await getLocale(params);
  return (
    <>
      <PageHeader
        locale={locale}
        title={t(locale, "origins.title")}
        intro={t(locale, "origins.intro")}
        image="villageLane"
        crumbs={[{ label: t(locale, "nav.movingFrom"), path: "/moving-from/" }]}
      >
        <HubJump locale={locale} kind="origins" id="origins-list" />
      </PageHeader>
      <Section id="origins-list" spacing="sm" className="pb-24">
        <HubHeading locale={locale} kind="origins" id="origins-list-title" />
        <OriginGrid locale={locale} />
      </Section>
      <CtaBand locale={locale} />
    </>
  );
}
