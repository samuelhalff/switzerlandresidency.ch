import Link from "next/link";
import { t } from "@/lib/i18n";
import { contactPageLd } from "@/lib/jsonld";
import { absoluteUrl, localePath } from "@/lib/paths";
import JsonLd from "@/components/JsonLd";
import { ARK_URL, whatsappUrl } from "@/lib/site";
import { getLocale, staticMetadata, type LocaleParams } from "@/lib/page";
import PageHeader from "@/components/PageHeader";
import ContactFormSwitch from "@/components/ContactFormSwitch";
import { adviserFormProps, contactFormProps } from "@/components/form/props";
import ContactChannels from "@/components/ContactChannels";
import Photo from "@/components/ui/Photo";
import { imageCaption } from "@/lib/images";
import Section from "@/components/ui/Section";

export const generateMetadata = staticMetadata("/contact/", "contact.title", "contact.description");

export default async function ContactPage({ params }: { params: LocaleParams }) {
  const locale = await getLocale(params);
  return (
    <>
      <PageHeader
        locale={locale}
        title={t(locale, "contact.title")}
        intro={t(locale, "contact.intro")}
        crumbs={[{ label: t(locale, "nav.contact"), path: "/contact/" }]}
      />
      <Section spacing="sm" className="pb-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14">
          <div id="form" className="scroll-mt-28">
            <ContactFormSwitch contact={contactFormProps(locale)} adviser={adviserFormProps(locale)} />
          </div>
          <aside className="space-y-10">
            <div className="border-t border-ink pt-6">
              <h2 className="text-[1.6rem]">
                {t(locale, "footer.operatedBy")} <a className="link" href={`${ARK_URL}/${locale}/`}>Ark Fiduciaire SA</a>
              </h2>
              <address className="mt-3 not-italic text-muted">{t(locale, "contact.operatorAddress")}</address>
            </div>
            {/* The form is the only written channel; show alternatives only when WhatsApp is configured. */}
            {whatsappUrl ? (
              <div className="border-t border-ink pt-6">
                <h2 className="text-[1.6rem]">{t(locale, "contact.channelsTitle")}</h2>
                <div className="mt-5">
                  <ContactChannels locale={locale} includeForm={false} />
                </div>
              </div>
            ) : null}
            <p className="border-t border-line pt-6 text-[0.95rem] text-muted">
              {t(locale, "advisers.contactNote")}{" "}
              <Link href={localePath(locale, "/for-advisers/") + "#introduce"} className="link text-ink">
                {t(locale, "advisers.contactNoteLink")}
              </Link>
            </p>
            <figure className="hidden lg:block">
              <Photo name="terraceLake" locale={locale} aspect="aspect-[4/5]" />
              <figcaption className="mt-3 text-sm text-muted">{imageCaption("terraceLake", locale)}</figcaption>
            </figure>
          </aside>
        </div>
      </Section>
      <JsonLd
        data={contactPageLd(
          t(locale, "contact.title"),
          absoluteUrl(localePath(locale, "/contact/")),
          locale,
          t(locale, "contact.operatorAddress"),
        )}
      />
    </>
  );
}
