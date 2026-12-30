"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import Decimal from "decimal.js";
import { Prisma } from "../generated/prisma/client";
import { getShippingAmount } from "./env";
import { checkoutSchema, localeSchema } from "./catalog";
import { clearCart, readCart } from "./cart";
import { getPrisma } from "./prisma";

export async function placeOrder(locale: string, formData: FormData) {
  const parsedLocale = localeSchema.safeParse(locale);
  if (!parsedLocale.success) throw new Error("Invalid locale");

  const parsed = checkoutSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    region: formData.get("region"),
    address: formData.get("address"),
    instructions: formData.get("instructions") || undefined,
    paymentMethod: formData.get("paymentMethod"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Please check the checkout fields.");
  }

  if (parsed.data.paymentMethod !== "COD") {
    throw new Error("Online payment is not configured.");
  }

  const prisma = getPrisma();
  if (!prisma) {
    throw new Error("Checkout is unavailable until the database is configured.");
  }

  const cart = await readCart();
  if (cart.length === 0) {
    throw new Error("Your bag is empty.");
  }

  const orderNumber = `TU-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
  const shippingCost = getShippingAmount();
  if (!shippingCost) {
    throw new Error("Shipping fees are not configured.");
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const ids = cart.map((item) => item.variantId);
      const variants = await tx.productVariant.findMany({
        where: { id: { in: ids }, isActive: true },
        include: {
          product: { include: { translations: true } },
          inventory: true,
        },
      });

      if (variants.length !== cart.length) {
        throw new Error("One or more bag items are no longer available.");
      }

      let subtotal = new Decimal(0);
      const orderItems = cart.map((item) => {
        const variant = variants.find((candidate) => candidate.id === item.variantId);
        if (!variant) throw new Error("One or more bag items are unavailable.");

        const available = variant.inventory
          ? variant.inventory.quantity - variant.inventory.reserved
          : 0;
        if (available < item.quantity) {
          throw new Error(`Insufficient stock for ${variant.sku}.`);
        }

        const unitPrice = new Decimal(
          String(variant.price ?? variant.product.basePrice),
        );
        const lineTotal = unitPrice.mul(item.quantity);
        subtotal = subtotal.plus(lineTotal);

        return {
          productId: variant.productId,
          variantId: variant.id,
          nameSnapshot: variant.product.translations.find(
            (translation) => translation.locale === parsedLocale.data.toUpperCase(),
          )?.name ?? variant.product.slug,
          skuSnapshot: variant.sku,
          sizeSnapshot: variant.size,
          colorSnapshot: variant.colorName,
          unitPrice: unitPrice.toDecimalPlaces(2).toString(),
          quantity: item.quantity,
          lineTotal: lineTotal.toDecimalPlaces(2).toString(),
        };
      });

      const total = subtotal.plus(shippingCost);
      const createdOrder = await tx.order.create({
        data: {
          number: orderNumber,
          status: "PENDING",
          currency: "MAD",
          shippingName: parsed.data.fullName,
          shippingPhone: parsed.data.phone,
          shippingCity: parsed.data.city,
          shippingRegion: parsed.data.region,
          shippingAddress: parsed.data.address,
          shippingInstructions: parsed.data.instructions,
          subtotal: subtotal.toDecimalPlaces(2).toString(),
          shippingCost: shippingCost.toDecimalPlaces(2).toString(),
          discountTotal: "0.00",
          total: total.toDecimalPlaces(2).toString(),
          items: { create: orderItems },
          statusHistory: {
            create: {
              status: "PENDING",
              note: "COD order created by customer",
            },
          },
          payments: {
            create: {
              method: "COD",
              status: "PENDING",
              amount: total.toDecimalPlaces(2).toString(),
              idempotencyKey: randomUUID(),
            },
          },
          shipments: {
            create: { status: "PENDING" },
          },
        },
      });

      for (const item of cart) {
        const updatedRows = await tx.$executeRaw(Prisma.sql`
          UPDATE "Inventory"
          SET "quantity" = "quantity" - ${item.quantity}
          WHERE "variantId" = ${item.variantId}
            AND "quantity" - "reserved" >= ${item.quantity}
        `);
        if (updatedRows !== 1) {
          throw new Error("Inventory changed while placing your order. Please review your bag.");
        }
        await tx.inventoryMovement.create({
          data: {
            variantId: item.variantId,
            type: "SALE",
            quantity: -item.quantity,
            reason: "COD order",
            reference: orderNumber,
          },
        });
      }

      return createdOrder;
    });

    await clearCart();
    redirect(`/${parsedLocale.data}/order-confirmation/${order.number}`);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    throw error;
  }
}
