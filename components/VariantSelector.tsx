"use client";

import { useState, useTransition } from "react";
import { addCartItem } from "../lib/cart";

type Variant = {
  id: string;
  size: string;
  colorName: string;
  available: number;
};

export function VariantSelector({
  productId,
  variants,
}: {
  productId: string;
  variants: Variant[];
}) {
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const colors = [...new Set(variants.map((variant) => variant.colorName))];
  const sizes = [...new Set(variants.map((variant) => variant.size))];
  const selected = variants.find(
    (variant) => variant.colorName === color && variant.size === size,
  );

  function addToBag() {
    if (!selected) {
      setMessage("Please select a size and color.");
      return;
    }
    if (selected.available <= 0) {
      setMessage("This variant is currently unavailable.");
      return;
    }
    startTransition(async () => {
      await addCartItem(productId, selected.id);
      setMessage("Added to your bag.");
    });
  }

  return (
    <div>
      <div className="variant-group">
        <p>Color</p>
        <div>
          {colors.map((name) => (
            <button key={name} type="button" className={color === name ? "variant-selected" : ""} onClick={() => setColor(name)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="variant-group">
        <p>Size</p>
        <div>
          {sizes.map((name) => (
            <button key={name} type="button" className={size === name ? "variant-selected" : ""} onClick={() => setSize(name)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      {selected && <p className="stock-note">{selected.available > 0 ? "In stock" : "Unavailable"}</p>}
      {message && <p className="variant-message" role="status">{message}</p>}
      <button className="product-add" type="button" onClick={addToBag} disabled={pending}>
        {pending ? "Adding..." : "Add to bag"}
      </button>
    </div>
  );
}
