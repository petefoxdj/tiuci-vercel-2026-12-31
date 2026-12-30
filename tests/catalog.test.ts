import { afterEach, describe, expect, it, vi } from "vitest";
import { cartSchema, checkoutSchema, localeSchema } from "../lib/catalog";
import { getShippingAmount, parseEnvironment } from "../lib/env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("catalog validation", () => {
  it("accepts supported locales", () => {
    expect(localeSchema.parse("en")).toBe("en");
    expect(localeSchema.parse("fr")).toBe("fr");
    expect(localeSchema.parse("ar")).toBe("ar");
  });

  it("rejects unsupported locales", () => {
    expect(localeSchema.safeParse("es").success).toBe(false);
  });

  it("validates Moroccan checkout fields", () => {
    expect(checkoutSchema.safeParse({
      fullName: "Sara El Mansouri",
      phone: "+212612345678",
      city: "Casablanca",
      region: "Casablanca-Settat",
      address: "12 Rue Example",
      instructions: "Call on arrival",
      paymentMethod: "COD",
    }).success).toBe(true);

    expect(checkoutSchema.safeParse({
      fullName: "Sara",
      phone: "555123456",
      city: "C",
      region: "R",
      address: "No",
      paymentMethod: "ONLINE",
    }).success).toBe(false);
  });

  it("rejects invalid cart quantities", () => {
    expect(cartSchema.safeParse([{
      productId: "product-1",
      variantId: "variant-1",
      quantity: 11,
    }]).success).toBe(false);
  });

  it("allows an unconfigured admin while requiring complete strong credentials", () => {
    expect(parseEnvironment({
      ADMIN_BASIC_USER: "",
      ADMIN_BASIC_PASSWORD: "",
    }).ADMIN_BASIC_USER).toBeUndefined();

    expect(() => parseEnvironment({
      ADMIN_BASIC_USER: "operator",
      ADMIN_BASIC_PASSWORD: "",
    })).toThrow();

    expect(() => parseEnvironment({
      ADMIN_BASIC_USER: "operator",
      ADMIN_BASIC_PASSWORD: "short",
    })).toThrow();
  });

  it("does not invent shipping fees when none are configured", () => {
    vi.stubEnv("TIUCI_SHIPPING_MAD", "");
    expect(getShippingAmount()).toBeNull();
    vi.stubEnv("TIUCI_SHIPPING_MAD", "49.90");
    expect(getShippingAmount()?.toFixed(2)).toBe("49.90");
    vi.stubEnv("TIUCI_SHIPPING_MAD", "invalid");
    expect(getShippingAmount()).toBeNull();
  });
});
