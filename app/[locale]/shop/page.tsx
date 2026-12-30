import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrisma } from "../../../lib/prisma";
import { localeSchema } from "../../../lib/catalog";

export const instant = false;

export default async function ShopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const parsedLocale = localeSchema.safeParse(locale);
  if (!parsedLocale.success) notFound();

  const prisma = getPrisma();
  let products: Array<{
    id: string;
    slug: string;
    basePrice: unknown;
    images: Array<{ url: string }>;
  }> = [];

  if (prisma) {
    products = await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  const emptyCopy = {
    en: ["The collection is being prepared", "No published pieces are available yet."],
    fr: ["La collection est en préparation", "Aucune pièce publiée n'est disponible pour le moment."],
    ar: ["المجموعة قيد التحضير", "لا توجد قطع منشورة متاحة حالياً."],
  } as const;

  return (
    <main className="catalog-page" dir={parsedLocale.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsedLocale.data}`}>TIUCI</Link>
        <Link href={`/${parsedLocale.data}`}>Close</Link>
      </header>

      <section className="catalog-heading">
        <p className="eyebrow">TIUCI COLLECTION</p>
        <h1 className="editorial">
          {parsedLocale.data === "en"
            ? "The shop"
            : parsedLocale.data === "fr"
              ? "La boutique"
              : "المتجر"}
        </h1>
      </section>

      {products.length === 0 ? (
        <div className="catalog-empty">
          <h2 className="editorial">{emptyCopy[parsedLocale.data][0]}</h2>
          <p>{emptyCopy[parsedLocale.data][1]}</p>
        </div>
      ) : (
        <div className="catalog-grid">
          {products.map((product) => (
            <Link
              key={product.id}
              className="catalog-card"
              href={`/${parsedLocale.data}/shop/${product.slug}`}
            >
              {product.images[0] && (
                // Database media is intentionally rendered without client-side optimization assumptions.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.images[0].url} alt="" />
              )}
              <div>
                <span>{product.slug}</span>
                <strong>{String(product.basePrice)} MAD</strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
