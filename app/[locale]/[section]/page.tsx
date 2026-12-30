import Link from "next/link";
import { notFound } from "next/navigation";
import { localeSchema } from "../../../lib/catalog";

const sections = new Set([
  "about",
  "contact",
  "faq",
  "size-guide",
  "shipping",
  "returns",
  "privacy",
  "terms",
]);

export const instant = false;

export function generateStaticParams() {
  return ["en", "fr", "ar"].flatMap((locale) =>
    [...sections].map((section) => ({ locale, section })),
  );
}

export default async function InformationPage({
  params,
}: {
  params: Promise<{ locale: string; section: string }>;
}) {
  const { locale, section } = await params;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success || !sections.has(section)) notFound();

  const titles: Record<string, Record<string, string>> = {
    about: { en: "About TIUCI", fr: "À propos de TIUCI", ar: "عن تييوسي" },
    contact: { en: "Contact", fr: "Contact", ar: "التواصل" },
    faq: { en: "Frequently asked questions", fr: "Questions fréquentes", ar: "الأسئلة الشائعة" },
    "size-guide": { en: "Size guide", fr: "Guide des tailles", ar: "دليل المقاسات" },
    shipping: { en: "Shipping policy", fr: "Politique de livraison", ar: "سياسة الشحن" },
    returns: { en: "Returns and exchanges", fr: "Retours et échanges", ar: "الإرجاع والاستبدال" },
    privacy: { en: "Privacy policy", fr: "Politique de confidentialité", ar: "سياسة الخصوصية" },
    terms: { en: "Terms and conditions", fr: "Conditions générales", ar: "الشروط والأحكام" },
  };

  return (
    <main className="catalog-page" dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsed.data}`}>TIUCI</Link>
        <Link href={`/${parsed.data}`}>Close</Link>
      </header>
      <section className="information-page">
        <p className="eyebrow">TIUCI</p>
        <h1 className="editorial">{titles[section][parsed.data]}</h1>
        <div className="information-copy">
          <p>
            This page is prepared for the store owner to publish verified policy, contact,
            and customer-service information.
          </p>
          <p>
            No operational claims or policy terms have been invented for this foundation.
          </p>
        </div>
      </section>
    </main>
  );
}
