import Link from "next/link";
import { getMessages, t, type Locale } from "@/lib/i18n";
import { localePath } from "@/lib/paths";

const labels = {
  fr: {
    services: "Choisir les prestations",
    cantons: "Comparer les cantons et leurs guides",
    origins: "Choisir votre région de départ",
    guides: "Rechercher un guide par thème",
    list: "Guides disponibles",
    operator: "Votre interlocuteur à Genève",
    operatorText: "Switzerland Residency est exploité par Ark Fiduciaire SA à Genève. Découvrez la société qui porte le service et ses compétences professionnelles ; les dossiers juridiques sont traités avec l’étude partenaire selon le mandat.",
    team: "Découvrir l’équipe d’Ark Fiduciaire",
    registry: "Rechercher Ark Fiduciaire SA au registre du commerce (Genève)",
    quote: "Périmètre, calendrier et honoraires",
    quoteLead: "Le premier échange sert à préciser les prestations nécessaires, les démarches à préparer et les intervenants. Avant de vous engager, demandez la proposition écrite et vérifiez ce qu’elle comprend, notamment les éventuels frais de tiers et d’autorités.",
  },
  en: {
    services: "Choose your services",
    cantons: "Compare cantons and their guides",
    origins: "Choose your departure region",
    guides: "Find a guide by topic",
    list: "Available guides",
    operator: "Your Geneva point of contact",
    operatorText: "Switzerland Residency is operated by Ark Fiduciaire SA in Geneva. Discover the company behind the service and its professional expertise; legal matters are handled with the partner law firm as appropriate to the mandate.",
    team: "Meet the Ark Fiduciaire team",
    registry: "Search for Ark Fiduciaire SA in Geneva’s commercial register (FR)",
    quote: "Scope, timing and fees",
    quoteLead: "The first conversation clarifies the services you need, the steps to prepare and the people involved. Before committing, request the written proposal and check what it covers, including any external professional and authority fees.",
  },
  de: {
    services: "Passende Leistungen auswählen",
    cantons: "Kantone und ihre Ratgeber vergleichen",
    origins: "Ihre Herkunftsregion auswählen",
    guides: "Ratgeber nach Thema finden",
    list: "Verfügbare Ratgeber",
    operator: "Ihr Ansprechpartner in Genf",
    operatorText: "Switzerland Residency wird von Ark Fiduciaire SA in Genf betrieben. Lernen Sie das Unternehmen hinter dem Angebot und seine Fachkompetenz kennen; rechtliche Fragen werden je nach Mandat mit der Partnerkanzlei bearbeitet.",
    team: "Das Team von Ark Fiduciaire kennenlernen",
    registry: "Ark Fiduciaire SA im Genfer Handelsregister suchen (FR)",
    quote: "Leistungsumfang, Zeitplan und Honorar",
    quoteLead: "Im Erstgespräch klären wir die benötigten Leistungen, die vorzubereitenden Schritte und die Beteiligten. Bitten Sie vor einer Zusage um das schriftliche Angebot und prüfen Sie, was darin enthalten ist, insbesondere mögliche Dritt- und Behördengebühren.",
  },
} satisfies Record<Locale, Record<string, string>>;

export function HubJump({ locale, kind, id }: { locale: Locale; kind: "services" | "cantons" | "origins" | "guides"; id: string }) {
  return <a href={"#" + id} className="link mt-5 inline-flex min-h-11 items-center gap-2 font-medium">{labels[locale][kind]} <span aria-hidden="true">↓</span></a>;
}

export function HubHeading({ locale, kind, id }: { locale: Locale; kind: "services" | "origins" | "list"; id: string }) {
  return <h2 id={id} className="mb-6 text-2xl sm:text-3xl">{labels[locale][kind]}</h2>;
}

export function OperatorDetails({ locale }: { locale: Locale }) {
  const d = labels[locale];
  return (
    <section aria-labelledby="operator-details-title" className="mt-10 border-t border-line pt-7">
      <h2 id="operator-details-title" className="text-2xl sm:text-3xl">{d.operator}</h2>
      <p className="mt-4 leading-relaxed text-muted">{d.operatorText}</p>
      <ul className="mt-4 space-y-3">
        <li><a href={"https://ark-fid.ch/" + locale + "/team/"} className="link inline-flex min-h-11 items-center">{d.team}</a></li>
        <li><a href="https://www.ge.ch/recherche-entreprises-dans-registre-du-commerce-geneve" className="link inline-flex min-h-11 items-center">{d.registry}</a></li>
      </ul>
    </section>
  );
}

export function QuoteDetails({ locale }: { locale: Locale }) {
  const d = labels[locale];
  const faq = getMessages(locale).home.faq.items;
  // Each answer needs its question: on its own, "It depends on..." has no subject.
  const items = [faq[2], faq[3]].filter(Boolean);
  return (
    <section aria-labelledby="quote-details-title" className="mt-10 border-t border-line pt-7">
      <h2 id="quote-details-title" className="text-2xl sm:text-3xl">{d.quote}</h2>
      {items.map((item) => (
        <div key={item.q} className="mt-4">
          <h3 className="text-lg">{item.q}</h3>
          <p className="mt-2 text-base leading-relaxed">{item.a}</p>
        </div>
      ))}
      <p className="mt-3 text-base leading-relaxed text-muted">{d.quoteLead}</p>
      <Link href={localePath(locale, "/contact/")} className="link mt-4 inline-flex min-h-11 items-center">{t(locale, "common.ctaConversation")}</Link>
    </section>
  );
}
