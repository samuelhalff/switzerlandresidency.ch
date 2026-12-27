import Link from "next/link";
import { getPublishedEntries } from "@/lib/content";
import { t, type Locale } from "@/lib/i18n";
import { localePath } from "@/lib/paths";
import { ARK_URL } from "@/lib/site";
import Button from "./ui/Button";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";
import { formatDate } from "./EntryCard";

const starts = ["swiss-permits-explained", "swiss-tax-residency", "first-90-days-checklist"];

/** First-step links from published, localized guide metadata. No new legal assertions. */
export default function StartingPoints({ locale }: { locale: Locale }) {
  const guides = getPublishedEntries(locale, "guides");
  const entries = starts.flatMap((slug) => guides.filter((guide) => guide.slug === slug));
  return (
    <Section spacing="sm">
      <SectionHeading title={t(locale, "home.startingPoints")} />
      <ul className="mt-8 grid gap-6 border-t border-line md:grid-cols-3">
        {entries.map((guide) => (
          <li key={guide.slug} className="border-b border-line py-5">
            <h3 className="text-xl leading-snug">
              <Link prefetch={false} className="link" href={localePath(locale, `/guides/${guide.slug}/`)}>{guide.title}</Link>
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">{guide.description}</p>
            <p className="mt-3 text-xs text-muted">{t(locale, "common.updated")} {formatDate(guide.updated, locale)}</p>
            {guide.sources[0] ? <p className="mt-3 text-xs"><a className="link" href={guide.sources[0].url}>{guide.sources[0].label}</a></p> : null}
          </li>
        ))}
      </ul>
      <Button href={localePath(locale, "/guides/")} prefetch={false} variant="link" arrow className="mt-6">
        {t(locale, "home.guides.cta")}
      </Button>
      <p className="mt-6 text-sm text-muted">
        {t(locale, "common.indicative")}{" "}
        {t(locale, "footer.operatedBy")} <a className="link" href={`${ARK_URL}/${locale}/`}>Ark Fiduciaire SA</a>, {t(locale, "footer.operatorCity")}.{" "}
        <Link prefetch={false} className="link" href={localePath(locale, "/about/")}>{t(locale, "nav.about")}</Link>
      </p>
    </Section>
  );
}
