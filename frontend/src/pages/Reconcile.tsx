/** Upload a MoMo statement and show matches, flags, and skipped lines. */

import { Icon } from "../components";
import { amount, ghs } from "../lib/money";
import { differenceHeadline, FLAG_COPY, sortFlags } from "../lib/reconcileView";
import { useReconcile } from "../state/useReconcile";

/** Statement upload and the match result. */
export default function Reconcile() {
  const rec = useReconcile();
  const diff = rec.result?.difference_pesewas ?? 0;

  return (
    <>
      <section className="hero">
        <h1>Check MoMo payments</h1>
        {!rec.result && (
          <p>Upload the statement from your MoMo account. Each payment is matched to a receipt, and anything that doesn't add up is listed.</p>
        )}
        {rec.result && (
          <>
            <p>{differenceHeadline(diff, amount)}</p>
            <div className="totals">
              <div>
                <span>You sold by MoMo</span>
                <b>{amount(rec.result.expected_pesewas)}</b>
              </div>
              <div>
                <span>Statement received</span>
                <b>{amount(rec.result.received_pesewas)}</b>
              </div>
              <div>
                <span>Matched</span>
                <b>
                  {rec.result.matches.length} of {rec.result.momo_sales_count}
                </b>
              </div>
              <div>
                <span>Needs a look</span>
                <b>{rec.result.exceptions.length}</b>
              </div>
            </div>
          </>
        )}
      </section>

      <div
        className={`upload${rec.over ? " over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          rec.setOver(true);
        }}
        onDragLeave={() => rec.setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          rec.setOver(false);
          const f = e.dataTransfer.files[0];
          if (f) rec.run(f);
        }}
      >
        <Icon name="upload" size={28} />
        <p>
          <b>{rec.result ? "Check another statement" : "Drop the CSV statement here"}</b>
        </p>
        <div className="actions">
          <button className="btn dark" disabled={rec.busy} onClick={() => rec.input.current?.click()}>
            {rec.busy ? "Checking" : "Choose file"}
          </button>
          <button className="btn quiet" disabled={rec.busy} onClick={rec.useSample}>
            Use the sample statement
          </button>
        </div>
        <input
          ref={rec.input}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) rec.run(f);
            e.target.value = "";
          }}
        />
      </div>

      {rec.error && (
        <p className="note error inset" role="alert">
          {rec.error}
        </p>
      )}

      {rec.result && (
        <>
          <section className="section" aria-labelledby="look">
            <div className="section-head">
              <h2 id="look">Needs a look</h2>
              <span className="muted">{rec.result.exceptions.length}</span>
            </div>
            {rec.result.exceptions.length === 0 && (
              <p className="note good">
                <Icon name="tick" size={20} />
                Every payment matches a receipt.
              </p>
            )}
            <div className="feed flush">
              {sortFlags(rec.result.exceptions).map((f, i) => {
                const k = FLAG_COPY[f.kind];
                const money = f.expected_pesewas ?? f.received_pesewas ?? 0;
                return (
                  <div className="slip" key={i}>
                    {k.copy && <span className={`copy ${k.copy}`} aria-hidden="true" />}
                    <div className={`paper${f.kind === "unrecorded_payment" ? " stranger" : ""}`}>
                      <span className="top">
                        <span className="no num">{f.sale_id ? `No. ${String(f.sale_id).padStart(4, "0")}` : "Statement only"}</span>
                        <span>{f.transaction_id ?? "No transaction"}</span>
                      </span>
                      <span className="items">{k.title}</span>
                      <span className="why">{f.message}</span>
                      <span className="bottom">
                        <span className="amt num" aria-label={ghs(money)}>
                          {amount(money)}
                        </span>
                        <span className={`status ${f.kind === "duplicate_transaction" ? "plain" : "bad"}`}>
                          {f.kind === "amount_mismatch" && f.received_pesewas !== null ? (
                            <>
                              <Icon name="alert" size={18} />
                              Paid {amount(f.received_pesewas)}
                            </>
                          ) : f.kind === "duplicate_transaction" ? (
                            "Counted once"
                          ) : (
                            <>
                              <Icon name="alert" size={18} />
                              {k.title}
                            </>
                          )}
                        </span>
                      </span>
                      <span className="why">{k.why}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="section" aria-labelledby="matched">
            <div className="section-head">
              <h2 id="matched">Matched</h2>
              <span className="muted">{rec.result.matches.length}</span>
            </div>
            {rec.result.matches.length === 0 && (
              <div className="empty">
                <strong>Nothing matched yet</strong>Check the statement covers the right days.
              </div>
            )}
            <div className="feed flush">
              {rec.result.matches.map((m, i) => (
                <div className="slip" key={m.transaction_id}>
                  <span className="copy align" style={{ ["--i" as string]: i }} aria-hidden="true" />
                  <div className="paper">
                    <span className="top">
                      <span className="no num">No. {String(m.sale_id).padStart(4, "0")}</span>
                      <span>{m.transaction_id}</span>
                    </span>
                    <span className="bottom">
                      <span className="amt num" aria-label={ghs(m.amount_pesewas)}>
                        {amount(m.amount_pesewas)}
                      </span>
                      <span className="status ok">
                        <Icon name="tick" size={18} />
                        {m.method === "reference" ? "By transaction ID" : `By amount, ${m.minutes_apart} min apart`}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {rec.result.skipped_rows.length > 0 && (
            <details className="section">
              <summary>
                {rec.result.skipped_rows.length} line{rec.result.skipped_rows.length === 1 ? "" : "s"} in the file couldn't be read
              </summary>
              <ul>
                {rec.result.skipped_rows.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </>
  );
}
