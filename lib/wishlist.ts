"use server";

import { cookies } from "next/headers";
import { z } from "zod";

const wishlistSchema = z.array(z.string().min(1)).max(100);
const COOKIE_NAME = "tiuci_wishlist";

export async function readWishlist(): Promise<string[]> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return [];

  try {
    const parsed = wishlistSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export async function toggleWishlist(productId: string) {
  const parsed = z.string().min(1).safeParse(productId);
  if (!parsed.success) throw new Error("Invalid product");

  const ids = await readWishlist();
  const next = ids.includes(parsed.data)
    ? ids.filter((id) => id !== parsed.data)
    : [...ids, parsed.data];

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}
