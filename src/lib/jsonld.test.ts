import { describe, expect, it } from "vitest";
import type { Entry } from "./content";
import { t } from "./i18n";
import { articleLd, contactPageLd, organizationLd, serviceListLd, serviceLd } from "./jsonld";

const entry: Entry = {
  collection: "guides",
  locale: "fr",
  slug: "x",
  title: "Titre",
  description: "Description",
  translationKey: "x",
  updated: "2026-09-30",
  category: "tax-and-wealth",
  draft: false,
  faq: [],
  cta: "check",
  sources: [{ label: "Fedlex", url: "https://www.fedlex.admin.ch/" }],
  body: "",
};

describe("articleLd", () => {
  it("emits keywords and about from frontmatter keywords", () => {
    const ld = articleLd({ ...entry, keywords: { primary: "résidence fiscale suisse", secondary: ["domicile fiscal suisse", "permis B"] } }, "https://example.ch/fr/guides/x/");
    expect(ld).toMatchObject({
      inLanguage: "fr",
      dateModified: "2026-09-30",
      keywords: "résidence fiscale suisse, domicile fiscal suisse, permis B",
      about: { "@type": "Thing", name: "résidence fiscale suisse" },
    });
  });

  it("omits keywords when the guide has none", () => {
    const ld = articleLd(entry, "https://example.ch/fr/guides/x/");
    expect(ld).not.toHaveProperty("keywords");
    expect(ld).not.toHaveProperty("about");
  });
});

describe("service vocabulary", () => {
  it("uses the market term as serviceType when given", () => {
    const ld = serviceLd({ ...entry, collection: "services", title: "Relocation" }, "https://example.ch/", "Relocation and destination services");
    expect(ld.serviceType).toBe("Relocation and destination services");
    expect(serviceLd({ ...entry, collection: "services", title: "Relocation" }, "https://example.ch/").serviceType).toBe("Relocation");
  });

  it("names relocation and destination services on the organisation", () => {
    expect(organizationLd().knowsAbout).toEqual(expect.arrayContaining(["Relocation services", "Destination services"]));
  });
});

describe("serviceListLd", () => {
  it("lists services in order, provided by the organisation", () => {
    const ld = serviceListLd([
      { name: "A", url: "https://example.ch/a/" },
      { name: "B", url: "https://example.ch/b/" },
    ]);
    expect(ld.itemListElement.map((e) => [e.position, e.item.name, e.item.url])).toEqual([
      [1, "A", "https://example.ch/a/"],
      [2, "B", "https://example.ch/b/"],
    ]);
    expect(ld.itemListElement[0].item.provider).toEqual({ "@id": organizationLd()["@id"] });
  });
});

describe("contactPageLd", () => {
  it("carries the published operator address in each language", () => {
    for (const [locale, city] of [["en", "Geneva"], ["fr", "Genève"], ["de", "Genf"]] as const) {
      const ld = contactPageLd("Contact", `https://example.ch/${locale}/contact/`, locale, t(locale, "contact.operatorAddress"));
      expect(ld["@type"]).toBe("ContactPage");
      expect(ld.inLanguage).toBe(locale);
      expect(ld.mainEntity.name).toBe("Ark Fiduciaire SA");
      expect(ld.mainEntity.address).toMatchObject({ postalCode: "1204", addressLocality: city, addressCountry: "CH" });
      expect(ld.mainEntity.address.streetAddress).toContain("Georges-Favon");
    }
  });
});
