/** One function per API call. Screens import from here, not from fetch. */

import { request } from "./client";
import type { Daily, Product, Reconciliation, Sale, Shop } from "./types";

export { ApiError } from "./client";
export { token } from "./token";
export type { Daily, Flag, Match, Product, Reconciliation, Sale, SaleItem, Shop } from "./types";

export const api = {
  /** Exchange email and password for a token. */
  login: (email: string, password: string) =>
    request<{ access_token: string }>("/api/auth/login", {
      method: "POST",
      body: new URLSearchParams({ username: email, password }),
    }),
  /** Create a shop and return a token. */
  register: (shop_name: string, email: string, password: string) =>
    request<{ access_token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ shop_name, email, password }),
    }),
  /** The signed-in shop. */
  me: () => request<Shop>("/api/auth/me"),
  /** This shop's products. */
  products: () => request<Product[]>("/api/products"),
  /** Add a product. Price is whole pesewas. */
  addProduct: (p: { name: string; sku: string; price_pesewas: number; stock: number; reorder_level: number }) =>
    request<Product>("/api/products", { method: "POST", body: JSON.stringify(p) }),
  /** Add stock after a delivery. */
  restock: (id: number, quantity: number) =>
    request<Product>(`/api/products/${id}/restock`, { method: "POST", body: JSON.stringify({ quantity }) }),
  /** Record a sale. The server prices it. */
  sell: (body: { items: { product_id: number; quantity: number }[]; payment_method: "cash" | "momo"; momo_reference?: string }) =>
    request<{ id: number; total_pesewas: number }>("/api/sales", { method: "POST", body: JSON.stringify(body) }),
  /** Sales between two timestamps, newest first. */
  sales: (start: string, end: string) =>
    request<Sale[]>(`/api/sales?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}&limit=500`),
  /** Totals and low stock for one day, or today when day is omitted. */
  daily: (day?: string) => request<Daily>(`/api/reports/daily${day ? `?day=${day}` : ""}`),
  /** Upload a CSV statement and get matches and flags. */
  reconcile: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<Reconciliation>("/api/reconciliation", { method: "POST", body: form });
  },
};
