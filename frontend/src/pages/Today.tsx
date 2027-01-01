/** Today's takings, low stock, and the day's receipts. */

import { Icon, useGlassThumb } from "../components";
import { clock, dayLabel, todayIso } from "../lib/dates";
import { amount, ghs } from "../lib/money";
import { type Filter, useToday } from "../state/useToday";

/** Day summary. The demo shop opens on the sample statement day. */
export default function Today({ shopName, initialDay, onSell }: { shopName: string; initialDay?: string; onSell: () => void }) {
  const today = useToday(initialDay);
  const chipsRef = useGlassThumb((["all", "momo", "cash"] as Filter[]).indexOf(today.filter));
  const label = dayLabel(today.day);

  return (
    <>
      <section className="hero" aria-labelledby="today-title">
        <label className="day-pick">
          <span id="today-title" className="date">
            {label}
          </span>
          <span className="change">Change day</span>
          <input
            type="date"
            value={today.day}
            max={todayIso()}
            aria-label="Show another day"
            onChange={(e) => e.target.value && today.setDay(e.target.value)}
          />
        </label>
        {today.data ? (
          <>
            <h1 className="big">
              <span className="num">{amount(today.data.total_pesewas)}</span>
              <span>
                GHS sold in {today.data.sales_count} receipt{today.data.sales_count === 1 ? "" : "s"}
              </span>
            </h1>
            <div className="split">
              <span>
                MoMo <b>{amount(today.data.momo_pesewas)}</b>
              </span>
              <span>
                Cash <b>{amount(today.data.cash_pesewas)}</b>
              </span>
            </div>
          </>
        ) : (
          <h1 className="big">
            <span className="num" aria-busy="true">
              {today.error ? "?" : "…"}
            </span>
            <span>{shopName}</span>
          </h1>
        )}
      </section>

      {today.error && (
        <p className="note error inset" role="alert">
          {today.error}
        </p>
      )}

      {today.data && today.data.low_stock.length > 0 && (
        <div className="inset notes">
          {today.data.low_stock.map((p) => (
            <p className="note" key={p.id}>
              <Icon name="low" size={20} />
              <span>
                <b>{p.name}:</b> {p.stock === 0 ? "out of stock" : `${p.stock} left`}, reorder at {p.reorder_level}
              </span>
            </p>
          ))}
        </div>
      )}

      <div className="chips" role="group" aria-label="Show receipts" ref={chipsRef}>
        <span className="thumb" aria-hidden="true" />
        {(["all", "momo", "cash"] as Filter[]).map((f) => (
          <button key={f} aria-pressed={today.filter === f} onClick={() => today.setFilter(f)}>
            {f === "all" ? "All" : f === "momo" ? "MoMo" : "Cash"} {today.sales ? today.count(f) : ""}
          </button>
        ))}
      </div>

      <div className="feed" aria-busy={!today.sales && !today.error}>
        {!today.sales && !today.error && (
          <>
            <div className="skeleton" />
            <div className="skeleton" />
          </>
        )}
        {today.sales && today.shown.length === 0 && (
          <div className="empty">
            <strong>{today.sales.length === 0 ? "No receipts yet" : "No receipts in this view"}</strong>
            {today.sales.length === 0 ? "Record your first sale and it shows up here." : "Try another filter."}
          </div>
        )}
        {today.shown.map((s) => (
          <div className="slip" key={s.id}>
            <div className="paper">
              <span className="top">
                <span className="no num">No. {String(s.id).padStart(4, "0")}</span>
                <span>
                  {clock(s.created_at)} · {s.payment_method === "momo" ? "MoMo" : "Cash"}
                </span>
              </span>
              <span className="items">
                {s.items.map((i) => `${today.names[i.product_id] ?? "Item"}${i.quantity > 1 ? ` × ${i.quantity}` : ""}`).join(", ")}
              </span>
              <span className="bottom">
                <span className="amt num" aria-label={ghs(s.total_pesewas)}>
                  {amount(s.total_pesewas)}
                </span>
                {s.payment_method === "momo" ? (
                  <span className="status plain">{s.momo_reference ? `Ref ${s.momo_reference}` : "Check it on Reconcile"}</span>
                ) : (
                  <span className="status plain">Cash</span>
                )}
              </span>
            </div>
          </div>
        ))}
      </div>

      <button className="btn primary cta" onClick={onSell}>
        <Icon name="plus" />
        Record a sale
      </button>
    </>
  );
}
