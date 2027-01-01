/** Load one day's totals, receipts, and product names for the Today screen. */

import { useEffect, useMemo, useState } from "react";
import { api, type Daily, type Product, type Sale } from "../api";
import { todayIso } from "../lib/dates";

export type Filter = "all" | "momo" | "cash";

/** Load totals and receipts for one day, and keep the cash/MoMo filter. */
export function useToday(initialDay?: string) {
  const [day, setDay] = useState(initialDay ?? todayIso());
  const [data, setData] = useState<Daily | null>(null);
  const [sales, setSales] = useState<Sale[] | null>(null);
  const [names, setNames] = useState<Record<number, string>>({});
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState("");

  useEffect(() => {
    setData(null);
    setSales(null);
    setError("");
    Promise.all([api.daily(day), api.sales(`${day}T00:00:00`, `${day}T23:59:59`), api.products()])
      .then(([d, s, p]) => {
        setData(d);
        setSales(s);
        setNames(Object.fromEntries(p.map((x: Product) => [x.id, x.name])));
      })
      .catch((e) => setError(e.message));
  }, [day]);

  const shown = useMemo(() => (sales ?? []).filter((s) => filter === "all" || s.payment_method === filter), [sales, filter]);
  const count = (f: Filter) => (sales ?? []).filter((s) => f === "all" || s.payment_method === f).length;

  return { day, setDay, data, sales, names, filter, setFilter, error, shown, count };
}
