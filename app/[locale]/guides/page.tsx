import { t } from "@/lib/i18n";
import { getLocale, staticMetadata, type LocaleParams } from "@/lib/page";
import { HubJump, HubHeading } from "@/components/DecisionDetails";
import PageHeader from "@/components/PageHeader";
import GuideIndex from "@/components/GuideIndex";
import CtaBand from "@/components/CtaBand";
import Section from "@/components/ui/Section";

export const generateMetadata = staticMetadata("/guides/", "guides.title", "guides.description");

export default async function GuidesPage({ params }: { params: LocaleParams }) {
  const locale = await getLocale(params);
  return (
    <>
      <PageHeader
        locale={locale}
        title={t(locale, "guides.title")}
        intro={t(locale, "guides.intro")}
        image="vineyards"
        crumbs={[{ label: t(locale, "nav.guides"), path: "/guides/" }]}
      >
        <HubJump locale={locale} kind="guides" id="guides-list" />
      </PageHeader>
      <Section id="guides-list" spacing="sm" className="pb-24">
        <HubHeading locale={locale} kind="list" id="guides-list-title" />
        <GuideIndex locale={locale} />
      </Section>
      <CtaBand locale={locale} />
    </>
  );
}
