import { z } from "zod";
import Decimal from "decimal.js";

const optionalValue = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().min(1).optional(),
);

const optionalMoney = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().regex(/^\d+(?:\.\d{1,2})?$/).optional(),
);

const envSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  DIRECT_URL: z.string().url().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  TIUCI_SHIPPING_MAD: optionalMoney,
  ADMIN_BASIC_USER: optionalValue,
  ADMIN_BASIC_PASSWORD: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().min(16).optional(),
  ),
}).superRefine((environment, context) => {
  if (Boolean(environment.ADMIN_BASIC_USER) !== Boolean(environment.ADMIN_BASIC_PASSWORD)) {
    context.addIssue({
      code: "custom",
      message: "Set both admin credentials or leave both blank.",
      path: ["ADMIN_BASIC_PASSWORD"],
    });
  }
});

export type TiuciEnvironment = z.infer<typeof envSchema>;

export function parseEnvironment(input: unknown): TiuciEnvironment {
  return envSchema.parse(input);
}

export function getEnvironment(): TiuciEnvironment {
  return parseEnvironment({
    DATABASE_URL: process.env.DATABASE_URL,
    DIRECT_URL: process.env.DIRECT_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    TIUCI_SHIPPING_MAD: process.env.TIUCI_SHIPPING_MAD,
    ADMIN_BASIC_USER: process.env.ADMIN_BASIC_USER,
    ADMIN_BASIC_PASSWORD: process.env.ADMIN_BASIC_PASSWORD,
  });
}

export function getShippingAmount(): Decimal | null {
  const parsed = optionalMoney.safeParse(process.env.TIUCI_SHIPPING_MAD);
  if (!parsed.success || parsed.data === undefined) return null;
  return new Decimal(parsed.data);
}
