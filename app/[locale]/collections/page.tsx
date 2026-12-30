import Link from "next/link";
import { notFound } from "next/navigation";
import { localeSchema } from "../../../lib/catalog";
import { getPrisma } from "../../../lib/prisma";

export const instant = false;

export default async function CollectionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success) notFound();

  const prisma = getPrisma();
  const collections = prisma
    ? await prisma.collection.findMany({
        where: { isActive: true },
        include: { translations: true, products: { take: 1 } },
        orderBy: { sortOrder: "asc" },
      })
    : [];

  return (
    <main className="catalog-page" dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsed.data}`}>TIUCI</Link>
        <Link href={`/${parsed.data}/shop`}>Shop</Link>
      </header>
      <section className="catalog-heading">
        <p className="eyebrow">TIUCI UNIVERSE</p>
        <h1 className="editorial">Collections</h1>
      </section>
      {collections.length === 0 ? (
        <div className="catalog-empty">
          <h2 className="editorial">The collection universe is being prepared</h2>
          <p>No published collections are available yet.</p>
        </div>
      ) : (
        <div className="catalog-grid">
          {collections.map((collection) => (
            <article className="catalog-card" key={collection.id}>
              <div className="collection-art art-silk" />
              <div>
                <span>{collection.translations.find((item) => item.locale === parsed.data.toUpperCase())?.name ?? collection.slug}</span>
                <strong>{collection.products.length} pieces</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
