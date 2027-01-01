/** Signed-in shop: token, name, demo flag, and sign out. */

import { useEffect, useState } from "react";
import { api, token } from "../api";
import { DEMO_EMAIL } from "../lib/routing";

/** Keep the signed-in shop in sync with the saved token. */
export function useSession() {
  const [authed, setAuthed] = useState(Boolean(token.get()));
  const [shopName, setShopName] = useState("");
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    if (!authed) return;
    api
      .me()
      .then((s) => {
        setShopName(s.name);
        setIsDemo(s.email === DEMO_EMAIL);
      })
      .catch(() => setAuthed(Boolean(token.get())));
  }, [authed]);

  /** Mark the shop as signed in after login or register. */
  const signedIn = () => {
    setAuthed(true);
    window.location.hash = "today";
  };

  /** Drop the token and return to the sign-in screen. */
  const signOut = () => {
    token.clear();
    setAuthed(false);
    window.location.hash = "";
  };

  return { authed, shopName, isDemo, signedIn, signOut };
}
