/** Sign-in token in local storage. Private mode can refuse storage, so each call is guarded. */

const TOKEN_KEY = "shoptally.token";

export const token = {
  /** Read the saved token, or null when the shop is signed out. */
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  /** Save the token after login or register. */
  set: (t: string) => {
    try {
      localStorage.setItem(TOKEN_KEY, t);
    } catch {
      /* private mode */
    }
  },
  /** Drop the token on sign out or a 401. */
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* private mode */
    }
  },
};
