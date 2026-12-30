import Link from "next/link";
import { notFound } from "next/navigation";
import { localeSchema } from "../../../../lib/catalog";
import { getPrisma } from "../../../../lib/prisma";

export const instant = false;

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ locale: string; number: string }>;
}) {
  const { locale, number } = await params;
  const parsed = localeSchema.safeParse(locale);
  if (!parsed.success) notFound();

  const prisma = getPrisma();
  if (!prisma) notFound();

  const order = await prisma.order.findUnique({
    where: { number },
  });
  if (!order) notFound();

  return (
    <main className="confirmation-page" dir={parsed.data === "ar" ? "rtl" : "ltr"}>
      <header className="catalog-header">
        <Link className="wordmark" href={`/${parsed.data}`}>TIUCI</Link>
      </header>
      <section>
        <p className="eyebrow">ORDER RECEIVED</p>
        <h1 className="editorial">Thank you.</h1>
        <p>Order <strong>{order.number}</strong></p>
        <p>Your COD order is pending verification. No payment has been taken.</p>
        <Link href={`/${parsed.data}/shop`}>Continue shopping</Link>
      </section>
    </main>
  );
}
