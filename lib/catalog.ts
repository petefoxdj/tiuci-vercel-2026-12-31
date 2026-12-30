import { z } from "zod";

export const localeSchema = z.enum(["en", "fr", "ar"]);
export type StoreLocale = z.infer<typeof localeSchema>;

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(3).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(\+212|0)([5-7])[0-9]{8}$/),
  city: z.string().trim().min(2).max(80),
  region: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(200),
  instructions: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["COD", "ONLINE"]),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
});

export const cartSchema = z.array(cartItemSchema).max(50);
