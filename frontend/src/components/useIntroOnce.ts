/** Play the logo intro once per browser session, not on every screen. */

import { useState } from "react";

/** True only the first time this browser session opens the app. */
export function useIntroOnce(key = "shoptally.intro") {
  const [play] = useState(() => {
    try {
      if (sessionStorage.getItem(key)) return false;
      sessionStorage.setItem(key, "1");
      return true;
    } catch {
      return true;
    }
  });
  return play;
}
