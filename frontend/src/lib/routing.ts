/** Hash routes for the four tabs and the privacy page. */

export type Tab = "today" | "sell" | "stock" | "reconcile";
export const LABELS: Record<Tab, string> = { today: "Today", sell: "Sell", stock: "Stock", reconcile: "Reconcile" };
export type Route = Tab | "privacy";

/** Read a hash, or the current one. Unknown hashes fall back to Today. */
export function routeFromHash(hash = window.location.hash): Route {
  const h = hash.replace("#", "");
  return h === "privacy" || h in LABELS ? (h as Route) : "today";
}

/** The demo shop's sales and the sample MoMo statement are both from this day. */
export const DEMO_DAY = "2026-11-05";

/** Demo shop email, used to show the demo chip and open Today on the sample day. */
export const DEMO_EMAIL = "demo@shoptally.app";
