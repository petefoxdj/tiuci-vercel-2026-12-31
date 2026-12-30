import Link from "next/link";
import { notFound } from "next/navigation";
import Decimal from "decimal.js";
import { readCart, updateCartItem } from "../../../lib/cart";
import { localeSchema } from "../../../lib/catalog";
import { getPrisma } from "../../../lib/prisma";

export const instant = false;

export default async function BagPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success) notFound();

  const cart = await readCart();
  const prisma = getPrisma();
  const variantIds = cart.map((item) => item.variantId);
  const variants = prisma && variantIds.length
    ? await prisma.productVariant.findMany({
        where: { id: { in: variantIds }, isActive: true },
        include: {
          product: {
            include: {
              translations: true,
              images: { orderBy: { position: "asc" }, take: 1 },
            },
          },
          inventory: true,
        },
      })
    : [];

  const copy = {
    en: ["Shopping bag", "Your bag is empty", "Checkout"],
    fr: ["Sac shopping", "Votre sac est vide", "Commander"],
    ar: ["حقيبة التسوق", "حقيبتك فارغة", "إتمام الطلب"],
  } as const;

  const items = cart.flatMap((item) => {
    const variant = variants.find((candidate) => candidate.id === item.variantId);
    return variant ? [{ item, variant }] : [];
  });

  const subtotal = items.reduce((sum, { item, variant }) => {
    const price = new Decimal(String(variant.price ?? variant.product.basePrice));
    return sum.plus(price.mul(item.quantity));
  }, new Decimal(0));

  return (
    <main className="bag-page" dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsed.data}`}>TIUCI</Link>
        <Link href={`/${parsed.data}/shop`}>Shop</Link>
      </header>

      <section className="bag-layout">
        <div>
          <p className="eyebrow">TIUCI</p>
          <h1 className="editorial">{copy[parsed.data][0]}</h1>
        </div>

        {items.length === 0 ? (
          <div className="bag-page-empty">
            <p>{copy[parsed.data][1]}</p>
            <Link href={`/${parsed.data}/shop`}>Discover the collection</Link>
          </div>
        ) : (
          <div className="bag-products">
            {items.map(({ item, variant }) => {
              const image = variant.product.images[0];
              const name = variant.product.translations.find(
                (translation) => translation.locale === parsed.data.toUpperCase(),
              )?.name ?? variant.product.slug;
              const price = variant.price ?? variant.product.basePrice;

              async function updateQuantity(formData: FormData) {
                "use server";
                const quantity = Number(formData.get("quantity"));
                await updateCartItem(variant.id, quantity);
              }

              return (
                <article className="bag-product" key={variant.id}>
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image.url} alt={image.alt ?? name} />
                  ) : (
                    <div className="bag-product-placeholder">TIUCI</div>
                  )}
                  <div className="bag-product-info">
                    <h2 className="editorial">{name}</h2>
                    <p>{variant.colorName} / {variant.size}</p>
                    <p>{String(price)} MAD</p>
                    <form action={updateQuantity}>
                      <label>
                        Qty
                        <select name="quantity" defaultValue={item.quantity}>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((quantity) => (
                            <option key={quantity} value={quantity}>{quantity}</option>
                          ))}
                        </select>
                      </label>
                      <button type="submit">Update</button>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {items.length > 0 && (
          <aside className="bag-summary">
            <div><span>Subtotal</span><strong>{subtotal.toFixed(2)} MAD</strong></div>
            <p>Shipping is calculated at checkout.</p>
            <Link href={`/${parsed.data}/checkout`}>{copy[parsed.data][2]}</Link>
          </aside>
        )}
      </section>
    </main>
  );
}
