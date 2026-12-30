import Link from "next/link";
import { notFound } from "next/navigation";
import { readWishlist } from "../../../lib/wishlist";
import { localeSchema } from "../../../lib/catalog";
import { getPrisma } from "../../../lib/prisma";

export const instant = false;

export default async function WishlistPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success) notFound();

  const ids = await readWishlist();
  const prisma = getPrisma();
  const products = prisma && ids.length
    ? await prisma.product.findMany({
        where: { id: { in: ids }, status: "ACTIVE" },
        include: {
          translations: true,
          images: { orderBy: { position: "asc" }, take: 1 },
        },
      })
    : [];

  return (
    <main className="catalog-page" dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsed.data}`}>TIUCI</Link>
        <Link href={`/${parsed.data}/shop`}>Shop</Link>
      </header>
      <section className="catalog-heading">
        <p className="eyebrow">TIUCI</p>
        <h1 className="editorial">Wishlist</h1>
      </section>
      {products.length === 0 ? (
        <div className="catalog-empty">
          <h2 className="editorial">Nothing saved yet</h2>
          <p>Saved pieces will appear here.</p>
        </div>
      ) : (
        <div className="catalog-grid">
          {products.map((product) => (
            <Link key={product.id} className="catalog-card" href={`/${parsed.data}/shop/${product.slug}`}>
              {product.images[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.images[0].url} alt="" />
              )}
              <div>
                <span>{product.translations.find((item) => item.locale === parsed.data.toUpperCase())?.name ?? product.slug}</span>
                <strong>{String(product.basePrice)} MAD</strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
