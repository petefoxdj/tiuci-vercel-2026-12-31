import Link from "next/link";
import { notFound } from "next/navigation";
import { localeSchema } from "../../../lib/catalog";
import { getPrisma } from "../../../lib/prisma";

export const instant = false;

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale } = await params;
  const { q } = await searchParams;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success) notFound();

  const query = (q ?? "").trim();
  const prisma = getPrisma();
  let products: Array<{
    id: string;
    slug: string;
    basePrice: unknown;
    images: Array<{ url: string }>;
  }> = [];

  if (prisma && query) {
    products = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        OR: [
          { slug: { contains: query, mode: "insensitive" } },
          { translations: { some: { name: { contains: query, mode: "insensitive" } } } },
        ],
      },
      include: {
        translations: true,
        images: { orderBy: { position: "asc" }, take: 1 },
      },
      take: 30,
    });
  }

  return (
    <main className="catalog-page" dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsed.data}`}>TIUCI</Link>
        <Link href={`/${parsed.data}/shop`}>Close</Link>
      </header>
      <section className="catalog-heading">
        <p className="eyebrow">TIUCI SEARCH</p>
        <h1 className="editorial">{query ? `“${query}”` : "Search"}</h1>
      </section>
      {query && products.length === 0 ? (
        <div className="catalog-empty">
          <h2 className="editorial">No results</h2>
          <p>Try another name or collection.</p>
        </div>
      ) : (
        <div className="catalog-grid">
          {products.map((product) => (
            <Link key={product.id} className="catalog-card" href={`/${parsed.data}/shop/${product.slug}`}>
              {product.images[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.images[0].url} alt="" />
              )}
              <div><span>{product.slug}</span><strong>{String(product.basePrice)} MAD</strong></div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
