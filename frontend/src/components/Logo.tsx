/** The ShopTally mark: four tally strokes and a slash. */

/** With `intro`, the mark is counted in and the name follows. */
export function Logo({ intro = false }: { intro?: boolean }) {
  return (
    <span className={`brand${intro ? " intro" : ""}`} aria-label="ShopTally">
      <span className="tally" aria-hidden="true">
        <svg viewBox="0 0 30 30">
          {[5, 10.5, 16, 21.5].map((x, n) => (
            <line key={n} x1={x} y1={5} x2={x} y2={25} style={{ ["--n" as string]: n }} />
          ))}
          <line className="slash" x1={2} y1={21} x2={27} y2={9} style={{ ["--n" as string]: 4 }} />
        </svg>
      </span>
      <span className="word" aria-hidden="true">
        {[..."ShopTally"].map((c, i) => (
          <span key={i} style={{ ["--c" as string]: i }}>
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}
