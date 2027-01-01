/** Spring helpers for the sliding thumb and the bottom sheet. Damping and response follow Apple's notes. */

export type SpringState = { x: number; v: number; raf: number };

/** True when the phone asks for less motion. Springs then jump to the end. */
export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How far a flick would travel, used to decide whether a sheet should close. */
export const project = (v: number, d = 0.998) => ((v / 1000) * d) / (1 - d);

/** Rubber-band a drag past the top of the sheet so it resists instead of flying off. */
export const rubber = (o: number, dim: number, c = 0.55) => (o * dim * c) / (dim + c * Math.abs(o));

/** Animate a value toward `to` with a spring, calling onUpdate each frame. */
export function runSpring(
  st: SpringState,
  to: number,
  opts: { response: number; damping: number },
  onUpdate: (x: number) => void,
  onDone?: () => void,
) {
  cancelAnimationFrame(st.raf);
  const k = ((2 * Math.PI) / opts.response) ** 2;
  const c = (4 * Math.PI * opts.damping) / opts.response;
  let last = performance.now();
  const step = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    for (let i = 0; i < 6; i++) {
      const h = dt / 6;
      st.v += (-k * (st.x - to) - c * st.v) * h;
      st.x += st.v * h;
    }
    if (Math.abs(st.v) < 1 && Math.abs(st.x - to) < 0.5) {
      st.x = to;
      st.v = 0;
      onUpdate(to);
      onDone?.();
      return;
    }
    onUpdate(st.x);
    st.raf = requestAnimationFrame(step);
  };
  st.raf = requestAnimationFrame(step);
}
