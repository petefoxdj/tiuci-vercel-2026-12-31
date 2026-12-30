import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { localeSchema } from "../../lib/catalog";

export function generateStaticParams() {
  return ["en", "fr", "ar"].map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success) notFound();

  return (
    <div lang={parsed.data} dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      {children}
    </div>
  );
}
