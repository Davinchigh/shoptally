/** Record a sale: pick items, choose cash or MoMo, then save the receipt. */

import { Icon, useGlassThumb } from "../components";
import { amount, ghs } from "../lib/money";
import { useSell } from "../state/useSell";

/** Till screen. onSold receives the receipt toast after a successful save. */
export default function Sell({ onSold }: { onSold: (message: string) => void }) {
  const sell = useSell(onSold);
  const segRef = useGlassThumb(sell.method === "momo" ? 0 : 1);

  return (
    <>
      <section className="hero">
        <h1>New sale</h1>
        <p>Tap + for each item, choose how they paid, then record it.</p>
      </section>

      <label className="search">
        <span className="visually-hidden">Find a product</span>
        <Icon name="search" size={20} />
        <input
          type="search"
          placeholder="Find a product"
          value={sell.query}
          onChange={(e) => sell.setQuery(e.target.value)}
          enterKeyHint="search"
        />
      </label>

      <div className="section">
        <div className="list" aria-busy={!sell.products && !sell.error}>
          {!sell.products && !sell.error && (
            <>
              <div className="skeleton line" />
              <div className="skeleton line" />
              <div className="skeleton line" />
            </>
          )}
          {sell.products?.length === 0 && (
            <div className="empty">
              <strong>No products yet</strong>Add what you sell on the Stock tab first.
            </div>
          )}
          {sell.products && sell.products.length > 0 && sell.shown.length === 0 && (
            <div className="empty">
              <strong>Nothing matches “{sell.query}”</strong>Check the spelling or search by code.
            </div>
          )}
          {sell.shown.map((p) => (
            <div className="item" key={p.id}>
              <div className="grow">
                <p className="name">{p.name}</p>
                <span className="meta">
                  {ghs(p.price_pesewas)} · {p.stock === 0 ? "out of stock" : `${p.stock} in stock`}
                </span>
              </div>
              <div className={`stepper${sell.qty[p.id] ? " on" : ""}`}>
                <button aria-label={`One less ${p.name}`} onClick={() => sell.bump(p, -1)} disabled={!sell.qty[p.id]}>
                  <Icon name="minus" size={20} />
                </button>
                <output aria-live="polite" aria-label={`${p.name} quantity`}>
                  {sell.qty[p.id] ?? 0}
                </output>
                <button aria-label={`One more ${p.name}`} onClick={() => sell.bump(p, 1)} disabled={(sell.qty[p.id] ?? 0) >= p.stock}>
                  <Icon name="plus" size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
        {sell.error && (
          <p className="note error gap-top" role="alert">
            {sell.error}
          </p>
        )}
        <div className={`order-space ${sell.method === "momo" && sell.showRef ? "momo" : "cash"}`} aria-hidden="true" />
      </div>

      <section className="order" aria-label="This sale">
        <div className="seg" role="group" aria-label="How they paid" ref={segRef}>
          <span className="thumb" aria-hidden="true" />
          <button aria-pressed={sell.method === "momo"} onClick={() => sell.setMethod("momo")}>
            MoMo
          </button>
          <button aria-pressed={sell.method === "cash"} onClick={() => sell.setMethod("cash")}>
            Cash
          </button>
        </div>
        {sell.method === "momo" && !sell.showRef && (
          <button className="btn link ref-toggle" onClick={() => sell.setShowRef(true)}>
            Add the MoMo transaction ID (optional)
          </button>
        )}
        {sell.method === "momo" && sell.showRef && (
          <label>
            <span>
              MoMo transaction ID <span className="hint">(optional, makes the check exact)</span>
            </span>
            <input
              value={sell.reference}
              onChange={(e) => sell.setReference(e.target.value)}
              placeholder="MP251105.0812.A1"
              autoCapitalize="characters"
              autoCorrect="off"
            />
          </label>
        )}
        <div className="total">
          <span className="muted">
            {sell.items} item{sell.items === 1 ? "" : "s"}
          </span>
          <span className="num">GHS {amount(sell.total)}</span>
        </div>
        <button className="btn primary block" disabled={sell.busy || sell.lines.length === 0} onClick={sell.submit}>
          {sell.busy ? "Saving the receipt" : sell.lines.length === 0 ? "Add an item to record a sale" : `Record ${ghs(sell.total)} sale`}
        </button>
      </section>
    </>
  );
}
