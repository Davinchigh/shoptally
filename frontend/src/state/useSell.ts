/** Cart, payment method, and submit for the Sell screen. */

import { useEffect, useMemo, useState } from "react";
import { api, type Product } from "../api";
import { bumpQuantity, cartItemCount, cartLines, cartTotal } from "../lib/cart";
import { ghs } from "../lib/money";

/** Hold the cart and payment choice, then record the sale. */
export function useSell(onSold: (message: string) => void) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [qty, setQty] = useState<Record<number, number>>({});
  const [method, setMethod] = useState<"cash" | "momo">("momo");
  const [reference, setReference] = useState("");
  const [showRef, setShowRef] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.products().then(setProducts).catch((e) => setError(e.message));
  }, []);

  const lines = useMemo(() => cartLines(products ?? [], qty), [products, qty]);
  const total = cartTotal(lines);
  const items = cartItemCount(lines);
  const shown = (products ?? []).filter((p) => (p.name + p.sku).toLowerCase().includes(query.toLowerCase()));

  const bump = (p: Product, by: number) => setQty((q) => bumpQuantity(q, p, by));

  /** Send the cart to the server, then clear it. */
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const sale = await api.sell({
        items: lines.map((l) => ({ product_id: l.productId, quantity: l.quantity })),
        payment_method: method,
        momo_reference: method === "momo" && reference.trim() ? reference.trim() : undefined,
      });
      setQty({});
      setReference("");
      setShowRef(false);
      onSold(`Receipt No. ${String(sale.id).padStart(4, "0")} saved · ${ghs(sale.total_pesewas)} ${method === "momo" ? "MoMo" : "cash"}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return {
    products,
    qty,
    method,
    setMethod,
    reference,
    setReference,
    showRef,
    setShowRef,
    query,
    setQuery,
    error,
    busy,
    lines,
    total,
    items,
    shown,
    bump,
    submit,
  };
}
