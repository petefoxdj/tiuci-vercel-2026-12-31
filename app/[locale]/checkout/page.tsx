import Link from "next/link";
import { notFound } from "next/navigation";
import Decimal from "decimal.js";
import { readCart } from "../../../lib/cart";
import { localeSchema } from "../../../lib/catalog";
import { getPrisma } from "../../../lib/prisma";
import { placeOrder } from "../../../lib/checkout";
import { getShippingAmount } from "../../../lib/env";

export const instant = false;

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success) notFound();
  const activeLocale = parsed.data;

  const cart = await readCart();
  const prisma = getPrisma();
  let subtotal = new Decimal(0);
  let itemCount = 0;

  if (prisma && cart.length) {
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: cart.map((item) => item.variantId) } },
      include: { product: true },
    });

    for (const item of cart) {
      const variant = variants.find((candidate) => candidate.id === item.variantId);
      if (variant) {
        subtotal = subtotal.plus(
          new Decimal(String(variant.price ?? variant.product.basePrice)).mul(item.quantity),
        );
        itemCount += item.quantity;
      }
    }
  }

  const shipping = getShippingAmount();
  const copy = {
    en: ["Checkout", "Contact and delivery", "Cash on Delivery", "Online payment unavailable"],
    fr: ["Commande", "Coordonnées et livraison", "Paiement à la livraison", "Paiement en ligne indisponible"],
    ar: ["إتمام الطلب", "معلومات التواصل والتوصيل", "الدفع عند الاستلام", "الدفع الإلكتروني غير متاح"],
  } as const;

  async function submitCheckout(formData: FormData) {
    "use server";
    await placeOrder(activeLocale, formData);
  }

  return (
    <main className="checkout-page" dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsed.data}`}>TIUCI</Link>
        <Link href={`/${parsed.data}/bag`}>Bag</Link>
      </header>

      {itemCount === 0 ? (
        <div className="checkout-empty">
          <h1 className="editorial">Your bag is empty</h1>
          <Link href={`/${parsed.data}/shop`}>Discover the collection</Link>
        </div>
      ) : (
        <div className="checkout-layout">
          <section>
            <p className="eyebrow">TIUCI / SECURE ORDER</p>
            <h1 className="editorial">{copy[parsed.data][0]}</h1>
            <h2>{copy[parsed.data][1]}</h2>
            <form id="checkout-form" action={submitCheckout} className="checkout-form">
              <label>
                Full name
                <input name="fullName" type="text" autoComplete="name" minLength={3} maxLength={100} required />
              </label>
              <label>
                Moroccan phone
                <input name="phone" type="tel" autoComplete="tel" placeholder="+212..." pattern="(\+212|0)([5-7])[0-9]{8}" required />
              </label>
              <label>
                City
                <input name="city" type="text" autoComplete="address-level2" minLength={2} maxLength={80} required />
              </label>
              <label>
                Region
                <input name="region" type="text" autoComplete="address-level1" minLength={2} maxLength={80} required />
              </label>
              <label className="checkout-full">
                Address
                <input name="address" type="text" autoComplete="street-address" minLength={5} maxLength={200} required />
              </label>
              <label className="checkout-full">
                Delivery instructions
                <textarea name="instructions" maxLength={500} />
              </label>

              <fieldset className="checkout-full payment-options">
                <legend>Payment method</legend>
                <label>
                  <input type="radio" name="paymentMethod" value="COD" defaultChecked />
                  <span>
                    <strong>{copy[parsed.data][2]}</strong>
                    <small>Verified after the order is received.</small>
                  </span>
                </label>
                <label className="payment-disabled">
                  <input type="radio" name="paymentMethod" value="ONLINE" disabled />
                  <span>
                    <strong>Online payment</strong>
                    <small>{copy[parsed.data][3]}</small>
                  </span>
                </label>
              </fieldset>

              <button className="checkout-submit checkout-full" type="submit" disabled={!shipping}>
                Place COD order
              </button>
            </form>
          </section>

          <aside className="checkout-summary">
            <p>{itemCount} {itemCount === 1 ? "item" : "items"}</p>
            <div><span>Subtotal</span><strong>{subtotal.toFixed(2)} MAD</strong></div>
            <div><span>Shipping</span><strong>{shipping ? `${shipping.toFixed(2)} MAD` : "Not configured"}</strong></div>
            {shipping
              ? <div className="checkout-total"><span>Total</span><strong>{subtotal.plus(shipping).toFixed(2)} MAD</strong></div>
              : <p className="shipping-unavailable">Shipping fees have not been configured yet.</p>}
          </aside>
        </div>
      )}
    </main>
  );
}
