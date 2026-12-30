import { notFound } from "next/navigation";
import { TiuciHome } from "../../components/TiuciHome";

const locales = ["en", "fr", "ar"] as const;
type Locale = (typeof locales)[number];

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocalePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();

  return <TiuciHome locale={locale as Locale} />;
}
