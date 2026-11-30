// Thin wrapper over Google Analytics 4 (gtag is injected at build time only when VITE_GA_ID is set).
type Params = Record<string, string | number | boolean | undefined>;
const gtag = () => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;

export function track(event: string, params: Params = {}) {
  try { gtag()?.("event", event, { page_path: location.pathname, language: document.documentElement.lang, ...params }); } catch { /* never break the UI */ }
  try { metaEvent(event, params); } catch { /* never break the UI */ }
}

// ── Meta Pixel (fbq is injected at build time only when VITE_META_PIXEL_ID is set) ──
const fbq = () => (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;

/** Site events that matter for Facebook/Instagram ads, mapped to Meta's standard events. */
const META_EVENTS: Record<string, (p: Params) => [string, Params]> = {
  sign_up: () => ["CompleteRegistration", {}],
  chart_create: () => ["Lead", { content_name: "natal_chart" }],
  couple_create: () => ["Lead", { content_name: "couple" }],
  numerology_create: () => ["Lead", { content_name: "numerology" }],
  year_create: () => ["Lead", { content_name: "year" }],
  add_payment_info: (p) => ["InitiateCheckout", { value: p.value, currency: p.currency, content_name: p.type }],
  purchase: (p) => ["Purchase", { value: p.value, currency: p.currency }],
};

function metaEvent(event: string, params: Params) {
  const f = fbq();
  const map = META_EVENTS[event];
  if (!f || !map) return;
  const [name, data] = map(params);
  const eventID = typeof params.transaction_id === "string" ? `${name}-${params.transaction_id}` : undefined;
  f("track", name, data, eventID ? { eventID } : undefined);
}

let lastMetaPath: string | undefined;
/** SPA route changes: the Pixel snippet sends the first PageView itself, later ones are sent from here. */
export function metaPageView(path: string) {
  if (lastMetaPath === undefined) { lastMetaPath = path; return; }
  if (path === lastMetaPath) return;
  lastMetaPath = path;
  try { fbq()?.("track", "PageView"); } catch { /* ignore */ }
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
