import Link from "next/link";
import { notFound } from "next/navigation";
import { localeSchema } from "../../../lib/catalog";

export const instant = false;

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success) notFound();

  return (
    <main className="catalog-page" dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsed.data}`}>TIUCI</Link>
        <Link href={`/${parsed.data}/shop`}>Shop</Link>
      </header>
      <section className="catalog-heading">
        <p className="eyebrow">CUSTOMER ACCOUNT</p>
        <h1 className="editorial">Account</h1>
      </section>
      <div className="catalog-empty">
        <h2 className="editorial">Secure sign-in is not configured</h2>
        <p>Guest checkout and order confirmation remain available.</p>
        <Link href={`/${parsed.data}/bag`}>View your bag</Link>
      </div>
    </main>
  );
}
