// Thin wrapper over Google Analytics 4 and the Meta (Facebook) Pixel.
// Both scripts are injected at build time only when their IDs are set (VITE_GA_ID, VITE_META_PIXEL_ID).
type Params = Record<string, string | number | boolean | undefined>;
type Fn = (...a: unknown[]) => void;
const gtag = () => (window as unknown as { gtag?: Fn }).gtag;
const fbq = () => (window as unknown as { fbq?: Fn }).fbq;

/**
 * Pages whose address carries birth data or one-time tokens (charts, readings, payments, unsubscribe and reset links).
 * The Pixel sends the page address to Meta with every event, so it stays silent on these pages.
 */
export const hasPersonalUrl = (pathname: string) =>
  /^\/(az|en|ru)\/(chart|reading|payment|unsubscribe|reset-password)\b|^\/(az|en|ru)\/(couple|numerology|year)\/.+/.test(pathname);

/** Our event names → Meta standard events. Anything not listed here is not sent to Meta. */
const META_EVENTS: Record<string, { name: string; custom?: boolean }> = {
  sign_up: { name: "CompleteRegistration" },
  chart_create: { name: "ChartCreate", custom: true },
  app_installed: { name: "AppInstall", custom: true },
  telegram_connect: { name: "TelegramConnect", custom: true },
};

function meta(event: string, params: Params = {}) {
  const m = META_EVENTS[event];
  if (!m || hasPersonalUrl(location.pathname)) return;
  try { fbq()?.(m.custom ? "trackCustom" : "track", m.name, params.method ? { method: params.method } : {}); } catch { /* never break the UI */ }
}

export function track(event: string, params: Params = {}) {
  try { gtag()?.("event", event, { page_path: location.pathname, language: document.documentElement.lang, ...params }); } catch { /* never break the UI */ }
  meta(event, params);
}

/** Meta PageView for the first load and every SPA route change (GA4 counts these on its own). */
let lastPageView = "";
export function trackPageView() {
  // A redirect can remount the layout on the same address; count that address once.
  if (hasPersonalUrl(location.pathname) || location.pathname === lastPageView) return;
  lastPageView = location.pathname;
  try { fbq()?.("track", "PageView"); } catch { /* never break the UI */ }
}

/**
 * Google sign-ups never pass through the sign-up form, so they are counted on the first signed-in visit:
 * a Google account created in the last 15 minutes, once per account on this device.
 */
export function trackNewGoogleUser(user: { id: string; created_at?: string; app_metadata?: { provider?: string } } | null) {
  if (!user || user.app_metadata?.provider !== "google" || !user.created_at) return;
  if (Date.now() - new Date(user.created_at).getTime() > 15 * 60_000) return;
  const key = `ulduz.signup.${user.id}`;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch { return; }
  track("sign_up", { method: "google" });
}

/**
 * One delegated listener for all clicks:
 * - elements with data-track="event_name" (optional data-track-label / data-track-*) send that event;
 * - any other .btn / .btn-ghost sends a generic "button_click" with its text, so no button goes untracked.
 */
export function installClickTracking() {
  const onClick = (e: MouseEvent) => {
    const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track], a.btn, button.btn, a.btn-ghost, button.btn-ghost");
    if (!el) return;
    const label = (el.dataset.trackLabel ?? el.innerText ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
    const extra: Params = {};
    for (const [k, v] of Object.entries(el.dataset)) if (k.startsWith("track") && k !== "track" && k !== "trackLabel") extra[k.slice(5).toLowerCase()] = v;
    const href = el instanceof HTMLAnchorElement ? el.getAttribute("href") ?? undefined : undefined;
    track(el.dataset.track ?? "button_click", { label, link_url: href, ...extra });
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}
