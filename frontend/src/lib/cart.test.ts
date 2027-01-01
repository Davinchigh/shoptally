/** Cart helpers used by the Sell screen. */

import { describe, expect, it } from "vitest";
import type { Product } from "../api/types";
import { bumpQuantity, cartItemCount, cartLines, cartTotal } from "./cart";

const milo: Product = { id: 1, name: "Milo", sku: "MILO", price_pesewas: 4500, stock: 5, reorder_level: 2, low_stock: false };
const rice: Product = { id: 2, name: "Rice", sku: "RICE", price_pesewas: 12000, stock: 3, reorder_level: 1, low_stock: false };

describe("cartLines", () => {
  it("keeps only products with a quantity", () => {
    expect(cartLines([milo, rice], { 1: 2 })).toEqual([{ productId: 1, quantity: 2, price: 4500 }]);
  });
});

describe("cartTotal", () => {
  it("adds line totals without float drift", () => {
    expect(cartTotal([{ productId: 1, quantity: 3, price: 10 }, { productId: 2, quantity: 1, price: 20 }])).toBe(50);
  });
});

describe("cartItemCount", () => {
  it("counts quantity, not lines", () => {
    expect(cartItemCount([{ productId: 1, quantity: 3, price: 10 }, { productId: 2, quantity: 1, price: 20 }])).toBe(4);
  });
});

describe("bumpQuantity", () => {
  it("never goes below zero or above stock", () => {
    expect(bumpQuantity({}, milo, 1)[1]).toBe(1);
    expect(bumpQuantity({ 1: 0 }, milo, -1)[1]).toBe(0);
    expect(bumpQuantity({ 1: 5 }, milo, 1)[1]).toBe(5);
  });
});
