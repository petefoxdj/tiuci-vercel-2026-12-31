import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrisma } from "../../../../lib/prisma";
import { localeSchema } from "../../../../lib/catalog";
import { VariantSelector } from "../../../../components/VariantSelector";
import { WishlistButton } from "../../../../components/WishlistButton";

export const instant = false;

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const parsedLocale = localeSchema.safeParse(locale);
  if (!parsedLocale.success) notFound();

  const prisma = getPrisma();
  if (!prisma) notFound();

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      translations: true,
      images: { orderBy: { position: "asc" } },
      variants: {
        where: { isActive: true },
        include: { inventory: true },
        orderBy: [{ colorName: "asc" }, { size: "asc" }],
      },
      asset3d: true,
    },
  });

  if (!product || product.status !== "ACTIVE") notFound();

  const localeValue = parsedLocale.data.toUpperCase();
  const translation = product.translations.find(
    (item) => item.locale === localeValue,
  ) ?? product.translations[0];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: translation?.name ?? product.slug,
            description: translation?.description,
            sku: product.variants[0]?.sku,
            brand: { "@type": "Brand", name: "TIUCI" },
            offers: {
              "@type": "Offer",
              priceCurrency: "MAD",
              price: String(product.basePrice),
              availability: product.variants.some((variant) => (variant.inventory?.quantity ?? 0) > 0)
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <main className="product-page" dir={parsedLocale.data === "ar" ? "rtl" : "ltr"}>
        <header className="catalog-header">
          <Link className="wordmark" href={`/${parsedLocale.data}`}>TIUCI</Link>
          <Link href={`/${parsedLocale.data}/shop`}>Shop</Link>
        </header>

        <div className="product-layout">
          <section className="product-gallery">
            {product.images.map((image, index) => (
              // Media remains a direct 2D fallback until a genuine 3D asset is configured.
              // eslint-disable-next-line @next/next/no-img-element
              <img key={image.id} src={image.url} alt={image.alt ?? `${translation?.name ?? product.slug} view ${index + 1}`} />
            ))}
            {product.images.length === 0 && (
              <div className="product-image-placeholder">TIUCI</div>
            )}
          </section>

          <section className="product-details">
            <p className="eyebrow">{product.asset3d ? "VIEW AVAILABLE" : "2D PRODUCT VIEW"}</p>
            <h1 className="editorial">{translation?.name ?? product.slug}</h1>
            <p className="product-price">{String(product.basePrice)} MAD</p>
            <p className="product-description">{translation?.description}</p>

            <VariantSelector
              productId={product.id}
              variants={product.variants.map((variant) => ({
                id: variant.id,
                size: variant.size,
                colorName: variant.colorName,
                available: variant.inventory
                  ? variant.inventory.quantity - variant.inventory.reserved
                  : 0,
              }))}
            />
            <WishlistButton productId={product.id} />
          </section>
        </div>
      </main>
    </>
  );
}
