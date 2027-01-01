/** Cart lines for the Sell screen. Totals stay in whole pesewas. */

import type { Product } from "../api/types";

export type CartLine = { productId: number; quantity: number; price: number };

/** Build cart lines from the quantity map. Products with quantity 0 are left out. */
export function cartLines(products: Product[], qty: Record<number, number>): CartLine[] {
  return products.filter((p) => qty[p.id]).map((p) => ({ productId: p.id, quantity: qty[p.id], price: p.price_pesewas }));
}

/** Add line totals. Price times quantity is integer maths, so the sum cannot drift. */
export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
}

/** How many items are in the cart, counting quantity on each line. */
export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.quantity, 0);
}

/** Raise or lower one product's quantity, never below 0 or above stock. */
export function bumpQuantity(qty: Record<number, number>, product: Product, by: number): Record<number, number> {
  return { ...qty, [product.id]: Math.max(0, Math.min(product.stock, (qty[product.id] ?? 0) + by)) };
}
