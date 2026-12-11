import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import i18n, { isLang, LANG_LABEL, LANG_NAME, LANGS, type Lang } from "@/i18n";
import { Star, Starfield } from "./Decor";
import { isPrivatePath, pageMeta } from "@/lib/seo";
import { installClickTracking, trackPageView } from "@/lib/analytics";
import { useAuth } from "@/lib/auth";
import { InstallBar } from "@/components/InstallButton";
import { daysToPortal, portalPromoOn } from "@/lib/portal1212";

export function useLang(): Lang {
  const { lang } = useParams();
  return isLang(lang) ? lang : "az";
}

function LangSwitch() {
  const lang = useLang();
  const { pathname, search, hash } = useLocation();
  const rest = pathname.replace(/^\/(az|en|ru)/, "");
  return (
    <nav aria-label="Language" className="flex items-center gap-1 text-xs tracking-[0.18em]">
      {LANGS.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="text-gold/30">·</span>}
          <Link to={`/${l}${rest}${search}${hash}`} data-track="language_change" data-track-label={l} onClick={() => { try { localStorage.setItem("ulduz.lang", l); } catch { /* ignore */ } }}
            aria-current={l === lang ? "true" : undefined}
            className={`rounded px-1.5 py-1 transition ${l === lang ? "text-gold" : "text-muted hover:text-ivory"}`}>{LANG_LABEL[l]}</Link>
        </span>
      ))}
    </nav>
  );
}

/** Phones: one small button with the current language; tapping it opens the three choices. */
function LangMenu() {
  const lang = useLang();
  const { pathname, search, hash } = useLocation();
  const rest = pathname.replace(/^\/(az|en|ru)/, "");
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!(e.target as Element).closest?.("[data-lang-menu]")) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div data-lang-menu className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" aria-label={`Language: ${LANG_NAME[lang]}`}
        className="inline-flex h-9 items-center gap-1 rounded-full px-2 text-xs tracking-[0.18em] text-gold transition hover:bg-gold/10">
        {LANG_LABEL[lang]}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden className={`transition ${open ? "rotate-180" : ""}`}><path d="M2 3.5l3 3 3-3" /></svg>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 min-w-[11rem] overflow-hidden rounded-2xl border border-gold/20 bg-night/95 py-1 shadow-xl backdrop-blur-md">
          {LANGS.map((l) => (
            <Link key={l} role="menuitem" to={`/${l}${rest}${search}${hash}`} data-track="language_change" data-track-label={l}
              onClick={() => { try { localStorage.setItem("ulduz.lang", l); } catch { /* ignore */ } setOpen(false); }}
              aria-current={l === lang ? "true" : undefined}
              className={`flex items-center justify-between gap-4 px-4 py-3 text-sm transition hover:bg-gold/10 ${l === lang ? "text-gold" : "text-ivory"}`}>
              {LANG_NAME[l]}<span className="text-xs tracking-[0.18em] text-muted">{LANG_LABEL[l]}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** "Log in" when signed out, a link to the account when signed in. Hidden until the session is known, to avoid a flash. */
function AccountButton({ place, onClick }: { place: "header" | "mobile_menu"; onClick?: () => void }) {
  const { t } = useTranslation();
  const lang = useLang();
  const { ready, user, profile } = useAuth();
  if (!ready) return <span className="inline-block h-9 w-9 sm:w-20" aria-hidden />;
  if (!user) {
    return (
      <Link to={`/${lang}/login`} onClick={onClick} data-track="nav_click" data-track-place={place} data-track-label="login"
        className="inline-flex h-9 items-center rounded-full border border-gold/30 px-4 text-sm text-ivory transition hover:border-gold hover:text-gold">{t("auth.header.login")}</Link>
    );
  }
  const initial = (profile?.full_name || user.email || "?").trim().charAt(0).toLocaleUpperCase(lang);
  return (
    <Link to={`/${lang}/account`} onClick={onClick} data-track="nav_click" data-track-place={place} data-track-label="account" aria-label={t("auth.header.account")}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-gold/30 pl-1 pr-1 text-sm text-ivory transition hover:border-gold hover:text-gold sm:pr-4">
      <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-gold/15 font-display text-base text-gold">{initial}</span>
      <span className="hidden sm:inline">{t("auth.header.account")}</span>
    </Link>
  );
}

function Header() {
  const { t } = useTranslation();
  const lang = useLang();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  const links = [
    { to: `/${lang}/today`, label: t("daily.nav") },
    { to: `/${lang}/moon`, label: t("sky.nav") },
    { to: `/${lang}/full-moon`, label: t("fullmoon.nav") },
    { to: `/${lang}/year`, label: t("year.nav") },
    { to: `/${lang}/numerology`, label: t("numerology.nav") },
    { to: `/${lang}/couple`, label: t("couple.nav") },
    { to: `/${lang}#faq`, label: t("nav.faq") },
  ];
  // Visitors see a calm header; the tools show up after sign-in (their pages stay reachable by link and from the footer).
  const shown = user ? links : links.filter((l) => l.to.endsWith("#faq"));
  // On wide screens the header carries only the main readings (one line each); the menu button always has everything.
  const MAIN = ["/today", "/year", "/numerology", "/couple"];
  const headerLinks = user ? links.filter((l) => MAIN.some((m) => l.to.endsWith(m))) : shown;
  return (
    <header className="no-print relative z-40 pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link to={`/${lang}`} className="group flex flex-none items-center gap-2.5" aria-label="Ulduz">
          <Star className="h-5 w-5 text-gold transition group-hover:rotate-45" />
          <span className="font-display text-2xl tracking-[0.08em] text-ivory">Ulduz</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-6">
          <nav className={`hidden items-center gap-6 text-sm text-muted ${user ? "xl:flex" : "sm:flex"}`}>
            {headerLinks.map((l) => <Link key={l.to} to={l.to} data-track="nav_click" data-track-place="header" className="whitespace-nowrap hover:text-ivory">{l.label}</Link>)}
          </nav>
          <div className="hidden sm:block"><LangSwitch /></div>
          <div className="sm:hidden"><LangMenu /></div>
          <AccountButton place="header" />
          {user && <button type="button" data-track="menu_toggle" data-track-label={open ? "close" : "open"} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}
            className="-mr-2 grid h-10 w-10 place-items-center rounded-full text-ivory transition hover:bg-gold/10">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
              {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h9" />}
            </svg>
          </button>}
        </div>
      </div>
      {open && user && (
        <div id="mobile-menu" className={`fixed inset-x-0 bottom-0 top-[calc(76px+env(safe-area-inset-top))] z-40 overflow-y-auto border-t border-gold/10 bg-night/95 px-5 pb-10 pt-6 backdrop-blur-md`}>
          <nav className="grid">
            {shown.map((l) => (
              <Link key={l.to} to={l.to} data-track="nav_click" data-track-place="mobile_menu" onClick={() => setOpen(false)} className="flex items-center justify-between border-b border-gold/10 py-4 font-display text-2xl text-ivory">
                {l.label}<span aria-hidden className="text-base text-gold">→</span>
              </Link>
            ))}
          </nav>
          <div className="mt-8 flex justify-center">
            {user
              ? <Link to={`/${lang}`} onClick={() => setOpen(false)} className="btn">{t("auth.home.eyebrow")} <span aria-hidden>→</span></Link>
              : <Link to={`/${lang}/login?mode=signup`} onClick={() => setOpen(false)} className="btn">{t("auth.home.join")} <span aria-hidden>→</span></Link>}
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const { t } = useTranslation();
  const lang = useLang();
  const links = ["about", "terms", "privacy", "refund", "contact"] as const;
  return (
    <footer className="no-print relative z-10 mt-28 border-t border-gold/10">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5"><Star className="h-4 w-4 text-gold" /><span className="font-display text-xl">Ulduz</span></div>
          <p className="mt-3 max-w-sm text-sm text-muted">{t("footer.tagline")}</p>
          <p className="mt-6 max-w-md text-xs leading-relaxed text-muted/70">{t("footer.disclaimer")}</p>
        </div>
        <div className="flex flex-wrap content-start gap-x-6 gap-y-3 text-sm text-muted md:justify-end">
          <Link to={`/${lang}/today`} className="hover:text-gold">{t("daily.nav")}</Link>
          <Link to={`/${lang}/moon`} className="hover:text-gold">{t("sky.nav")}</Link>
          <Link to={`/${lang}/full-moon`} className="hover:text-gold">{t("fullmoon.nav")}</Link>
          <Link to={`/${lang}/year`} className="hover:text-gold">{t("year.nav")}</Link>
          <Link to={`/${lang}/numerology`} className="hover:text-gold">{t("numerology.nav")}</Link>
          <Link to={`/${lang}/couple`} className="hover:text-gold">{t("couple.nav")}</Link>
          <Link to={`/${lang}#faq`} className="hover:text-gold">{t("footer.links.faq")}</Link>
          {links.map((l) => <Link key={l} to={`/${lang}/page/${l}`} className="hover:text-gold">{t(`footer.links.${l}`)}</Link>)}
        </div>
      </div>
      <div className="border-t border-gold/10 py-5 text-center text-xs text-muted/60">© {new Date().getFullYear()} Ulduz. {t("footer.rights")}</div>
    </footer>
  );
}

function VisitorInstallBar() {
  const { ready, user } = useAuth();
  return ready && !user ? <InstallBar /> : null;
}

/** 12.12 campaign: a slim, dismissible strip under the header until the end of 12 December (Baku time). */
function PortalBanner() {
  const { t } = useTranslation();
  const lang = useLang();
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem("ulduz.banner.1212") === "1"; } catch { return false; } });
  if (hidden || !portalPromoOn() || /\/1212\/?$/.test(pathname)) return null;
  const hide = () => { setHidden(true); try { localStorage.setItem("ulduz.banner.1212", "1"); } catch { /* storage unavailable */ } };
  return (
    <div className="no-print relative z-30 mx-auto w-full max-w-6xl px-5 sm:px-8">
      <div className="flex items-center gap-2 rounded-2xl border border-gold/40 bg-gradient-to-r from-gold/[0.16] to-gold/[0.04] py-1 pl-4 pr-1">
        <Link to={`/${lang}/1212`} data-track="portal1212_banner" className="group flex flex-1 flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
          <span aria-hidden className="font-display text-lg leading-none text-gold">12.12</span>
          <span className="text-ivory">{t(daysToPortal() === 0 ? "portal1212.banner.today" : "portal1212.banner.before")}</span>
          <span className="text-gold transition group-hover:text-ivory">{t("portal1212.banner.cta")} →</span>
        </Link>
        <button type="button" onClick={hide} data-track="portal1212_banner_close" aria-label={t("portal1212.banner.close")} className="grid h-9 w-9 flex-none place-items-center rounded-full text-muted transition hover:bg-gold/10 hover:text-ivory">✕</button>
      </div>
    </div>
  );
}

export default function Layout() {
  const { lang } = useParams();
  const { hash, pathname } = useLocation();
  const valid = isLang(lang);

  useEffect(() => {
    if (!valid) return;
    if (i18n.language !== lang) i18n.changeLanguage(lang);
    document.documentElement.lang = lang!;
    const rest = pathname.replace(/^\/(az|en|ru)/, "");
    const meta = pageMeta(lang as Lang, rest);
    const base = `${location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}`;
    const setMeta = (sel: string, make: () => Element, attr: string, value: string) => {
      let el = document.head.querySelector(sel);
      if (!el) { el = make(); document.head.appendChild(el); }
      el.setAttribute(attr, value);
    };
    const tag = (name: string, attrs: Record<string, string>) => () => { const e = document.createElement(name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
    document.title = meta.title;
    setMeta('meta[name="description"]', tag("meta", { name: "description" }), "content", meta.description);
    setMeta('meta[property="og:title"]', tag("meta", { property: "og:title" }), "content", meta.title);
    setMeta('meta[property="og:description"]', tag("meta", { property: "og:description" }), "content", meta.description);
    setMeta('meta[name="robots"]', tag("meta", { name: "robots" }), "content", isPrivatePath(rest) ? "noindex, follow" : "index, follow");
    setMeta('link[rel="canonical"]', tag("link", { rel: "canonical" }), "href", `${base}/${lang}${rest.replace(/\/$/, "")}/`);
    for (const l of LANGS) setMeta(`link[hreflang="${l}"]`, tag("link", { rel: "alternate", hreflang: l }), "href", `${base}/${l}${rest.replace(/\/$/, "")}/`);
    // GA4 counts page views (including SPA route changes) on its own; the Meta Pixel needs one per route.
    trackPageView();
  }, [lang, valid, pathname]);

  useEffect(() => installClickTracking(), []);

  useEffect(() => {
    if (hash) { const el = document.getElementById(hash.slice(1)); if (el) { setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 50); return; } }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  if (!valid) return <Navigate to={`/az${pathname}`} replace />;
  return (
    <>
      <Starfield />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />
        <PortalBanner />
        <main className="flex-1"><Outlet /></main>
        <Footer />
        <VisitorInstallBar />
      </div>
    </>
  );
}
