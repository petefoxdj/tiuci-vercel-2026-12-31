"use client";

import { useTransition } from "react";
import { toggleWishlist } from "../lib/wishlist";

export function WishlistButton({ productId }: { productId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="wishlist-button"
      disabled={pending}
      onClick={() => startTransition(async () => {
        await toggleWishlist(productId);
      })}
    >
      {pending ? "Saving..." : "Save to wishlist"}
    </button>
  );
}
