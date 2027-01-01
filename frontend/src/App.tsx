/** App shell: hash routing, header, tabs, and the signed-in screens. */

import { useEffect, useRef, useState } from "react";
import { Icon, Logo, useGlassThumb, useIntroOnce, useToast } from "./components";
import { DEMO_DAY, LABELS, routeFromHash, type Route, type Tab } from "./lib/routing";
import Login from "./pages/Login";
import Privacy from "./pages/Privacy";
import Reconcile from "./pages/Reconcile";
import Sell from "./pages/Sell";
import Stock from "./pages/Stock";
import Today from "./pages/Today";
import { useSession } from "./state/session";

/** Choose the page from the hash, and show the header and tab bar when signed in. */
export default function App() {
  const { authed, shopName, isDemo, signedIn, signOut } = useSession();
  const [route, setRoute] = useState<Route>(routeFromHash);
  const [version, setVersion] = useState(0); // bump to refresh screens after a sale or restock
  const [toastNode, toast] = useToast();
  const intro = useIntroOnce();
  const order = Object.keys(LABELS) as Tab[];
  const activeTab = order.indexOf(route as Tab);
  const tabsRef = useGlassThumb(Math.max(0, activeTab));
  const prevTab = useRef(activeTab);
  const dir = activeTab >= prevTab.current ? 1 : -1;
  useEffect(() => {
    prevTab.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    const onHash = () => {
      setRoute(routeFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const back = () => {
    window.location.hash = authed ? "today" : "";
  };
  if (route === "privacy") return <Privacy onBack={back} />;
  if (!authed) return <Login onDone={signedIn} />;

  const tab: Tab = route as Tab;
  const go = (t: Tab) => {
    window.location.hash = t;
  };
  const changed = () => setVersion((v) => v + 1);

  return (
    <div className={`app${tab === "today" ? " has-cta" : ""}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <span className="logo-wrap">
          <Logo intro={intro} />
        </span>
        {isDemo && (
          <span className="chip-demo" title="Made-up products and sales for trying the app">
            Demo shop
          </span>
        )}
        <button className="icon-btn" aria-label={shopName ? `Sign out of ${shopName}` : "Sign out"} onClick={signOut}>
          <Icon name="out" />
        </button>
      </header>

      <main id="main" key={tab} className="view" style={{ ["--dir" as string]: dir }}>
        {tab === "today" && (
          <Today key={`${version}-${isDemo}`} shopName={shopName} initialDay={isDemo ? DEMO_DAY : undefined} onSell={() => go("sell")} />
        )}
        {tab === "sell" && (
          <Sell
            key={version}
            onSold={(msg) => {
              changed();
              toast(msg);
            }}
          />
        )}
        {tab === "stock" && (
          <Stock
            key={version}
            onChanged={(msg) => {
              changed();
              toast(msg);
            }}
          />
        )}
        {tab === "reconcile" && <Reconcile />}
      </main>

      <p className="foot">
        <a href="#privacy">How ShopTally uses your data</a>
      </p>

      <nav className="tabbar" aria-label="Main" ref={tabsRef}>
        <span className="thumb" aria-hidden="true" />
        {(Object.keys(LABELS) as Tab[]).map((t) => (
          <button key={t} className="tab" aria-current={tab === t ? "page" : undefined} onClick={() => go(t)}>
            <span className="pill">
              <Icon name={t} />
            </span>
            {LABELS[t]}
          </button>
        ))}
      </nav>
      {toastNode}
    </div>
  );
}
