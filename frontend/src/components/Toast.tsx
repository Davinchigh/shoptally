/** Calm, short confirmations after a sale or a restock. */

import { useCallback, useRef, useState } from "react";

/** Returns the toast node to render, and a function that shows a message. */
export function useToast() {
  const [msg, setMsg] = useState("");
  const [on, setOn] = useState(false);
  const timer = useRef<number>(0);
  const show = useCallback((text: string) => {
    setMsg(text);
    requestAnimationFrame(() => setOn(true));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOn(false), 2600);
  }, []);
  const node = (
    <div className={`toast${on ? " on" : ""}`} role="status" aria-live="polite">
      {msg}
    </div>
  );
  return [node, show] as const;
}
