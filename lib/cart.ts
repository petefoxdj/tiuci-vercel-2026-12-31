"use server";

import { cookies } from "next/headers";
import { cartSchema, localeSchema } from "./catalog";

export type CartItem = {
  productId: string;
  variantId: string;
  quantity: number;
};

const CART_COOKIE = "tiuci_cart";

export async function readCart(): Promise<CartItem[]> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(CART_COOKIE)?.value;
  if (!raw) return [];

  try {
    const parsed = cartSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export async function setCart(items: CartItem[]) {
  const parsed = cartSchema.safeParse(items);
  if (!parsed.success) throw new Error("Invalid cart");

  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE, JSON.stringify(parsed.data), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function addCartItem(
  productId: string,
  variantId: string,
  quantity = 1,
) {
  const items = await readCart();
  const existing = items.find((item) => item.variantId === variantId);
  if (existing) {
    existing.quantity = Math.min(10, existing.quantity + quantity);
  } else {
    items.push({ productId, variantId, quantity });
  }
  await setCart(items);
}

export async function updateCartItem(variantId: string, quantity: number) {
  const items = await readCart();
  if (quantity <= 0) {
    await setCart(items.filter((item) => item.variantId !== variantId));
    return;
  }
  await setCart(
    items.map((item) =>
      item.variantId === variantId
        ? { ...item, quantity: Math.min(10, quantity) }
        : item,
    ),
  );
}

export async function clearCart() {
  await setCart([]);
}

export async function cartRedirectLocale(locale: unknown): Promise<string> {
  const parsed = localeSchema.safeParse(locale);
  return parsed.success ? parsed.data : "en";
}
