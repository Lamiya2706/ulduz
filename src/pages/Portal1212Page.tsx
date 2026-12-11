import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CarpetDivider, Reveal } from "@/components/Decor";
import { useLang } from "@/components/Layout";
import { getPortal1212Content } from "@/content/portal1212";
import { track } from "@/lib/analytics";
import { useAuth } from "@/lib/auth";
import { canvasToBlob } from "@/lib/chartCard";
import { daysToPortal, drawIntentionCard, lifePathOf } from "@/lib/portal1212";

const STORE = "ulduz.1212.intent";

/** Story-sized image of the intention (or the Life Path affirmation), with share and save. */
function IntentionCard({ text, isIntent, onClose }: { text: string; isIntent: boolean; onClose: () => void }) {
  const p = getPortal1212Content(useLang());
  const lang = useLang();
  const [img, setImg] = useState<{ url: string; blob: Blob } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const site = (location.host.replace(/^www\./, "") || "ulduz.space") + `/${lang}/1212`;
    drawIntentionCard({ locale: lang, eyebrow: p.ui.cardEyebrow, label: isIntent ? p.ui.cardIntentL : p.ui.cardAffirmL, text, cta: p.ui.cardCta, site })
      .then(canvasToBlob).then((blob) => { if (alive) setImg({ url: URL.createObjectURL(blob), blob }); }).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [text, isIntent, p, lang]);
  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);
  const file = img ? new File([img.blob], "ulduz-12-12.png", { type: "image/png" }) : null;
  const canShare = !!file && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
  const share = async () => { if (!file) return; track("portal1212_card", { method: "native" }); try { await navigator.share({ files: [file], title: "12.12" }); } catch { /* cancelled */ } };
  const download = () => { if (!img) return; track("portal1212_card", { method: "download" }); const a = document.createElement("a"); a.href = img.url; a.download = "ulduz-12-12.png"; a.click(); };
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-night/80 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="card-title" onClick={(e) => e.stopPropagation()}
        initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
        className="card grid max-h-full w-full max-w-sm gap-4 overflow-y-auto border-gold/30 bg-night-2 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div><h2 id="card-title" className="text-2xl">{p.ui.cardTitle}</h2><p className="mt-1 text-sm text-muted">{p.ui.cardText}</p></div>
          <button type="button" onClick={onClose} aria-label={p.ui.close} className="-mr-1 grid h-9 w-9 flex-none place-items-center rounded-full text-ivory hover:bg-gold/10">✕</button>
        </div>
        <div className="mx-auto aspect-[9/16] w-full max-w-[16rem] overflow-hidden rounded-xl border border-gold/20 bg-night">
          {img ? <img src={img.url} alt={text} className="h-full w-full" /> : <p className="grid h-full place-items-center px-4 text-center text-sm text-muted">{failed ? p.ui.cardError : p.ui.cardDrawing}</p>}
        </div>
        <div className="grid gap-2">
          {canShare && <button type="button" className="btn justify-center" onClick={share}>{p.ui.cardShare}</button>}
          <button type="button" className={`${canShare ? "btn-ghost" : "btn"} justify-center`} onClick={download} disabled={!img}>{p.ui.cardDownload}</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Portal1212Page() {
  const lang = useLang();
  const p = getPortal1212Content(lang);
  const { ready, user, profile } = useAuth();
  const profileDate = profile?.birth_date ?? "";
  // The profile's date of birth fills the form until the person types another one.
  const [typed, setTyped] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const date = typed ?? profileDate;
  const lp = lifePathOf(shown ?? profileDate);
  const fromProfile = shown === null && !!profileDate;
  const [intent, setIntent] = useState(() => { try { return localStorage.getItem(STORE) ?? ""; } catch { return ""; } });
  useEffect(() => { try { localStorage.setItem(STORE, intent); } catch { /* storage unavailable */ } }, [intent]);
  const [card, setCard] = useState(false);
  const [days] = useState(() => daysToPortal());
  const status = days > 0 ? p.ui.status.before(days) : days === 0 ? p.ui.status.today : p.ui.status.after;
  const focus = lp ? p.lifePath[lp] : null;
  const cardText = intent.trim() || focus?.affirmation || p.lifePath[3].affirmation;

  const showLp = (e: React.FormEvent) => {
    e.preventDefault();
    const n = lifePathOf(date);
    setShown(date);
    if (n) track("portal1212_lifepath", { number: n });
  };

  return (
    <div className="mx-auto max-w-4xl px-5 pt-8 sm:px-8 lg:pt-14">
      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} className="text-center">
        <p className="eyebrow">{p.ui.eyebrow}</p>
        <p aria-hidden className="mt-6 font-display text-[5.5rem] font-light leading-none text-gold drop-shadow-[0_0_30px_rgba(214,180,124,.35)] sm:text-[8rem]">12.12</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">{p.ui.title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-muted">{p.ui.intro}</p>
        <p className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.06] px-4 py-2 text-sm text-ivory"><span aria-hidden className="text-gold">✦</span>{status}</p>
      </motion.header>

      {/* Why 12.12 */}
      <section className="mt-14">
        <Reveal className="text-center"><h2 className="text-4xl sm:text-5xl">{p.ui.numbersTitle}</h2><p className="mx-auto mt-4 max-w-2xl text-sm text-muted">{p.ui.numbersIntro}</p></Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {p.numbers.map((n, i) => (
            <Reveal key={n.title} delay={(i % 2) * 0.06} className="h-full">
              <div className="card flex h-full gap-5">
                <span aria-hidden className="grid h-14 w-14 flex-none place-items-center rounded-full border border-gold/30 font-display text-3xl text-gold">{n.big}</span>
                <div><p className="font-display text-xl">{n.title}</p><p className="mt-2 text-sm leading-relaxed text-ivory/85">{n.text}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Personal focus */}
      <section className="card mt-12 border-gold/30 bg-gradient-to-br from-gold/[0.08] to-transparent">
        <h2 className="text-3xl">{p.ui.personalTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{p.ui.personalIntro}</p>
        <form onSubmit={showLp} className="mt-5 flex flex-wrap items-end gap-3">
          <label className="label min-w-[12rem] flex-1 sm:flex-none">{p.ui.dateL}
            <input type="date" className="field" value={date} min="1900-01-01" max="2026-12-31" onChange={(e) => setTyped(e.target.value)} required />
          </label>
          <button type="submit" className="btn" data-track="portal1212_show_lp">{p.ui.showBtn}</button>
        </form>
        <AnimatePresence mode="wait">
          {focus && lp && (
            <motion.div key={lp} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 border-t border-gold/15 pt-6">
              <div className="flex items-center gap-4">
                <span aria-hidden className="grid h-14 w-14 flex-none place-items-center rounded-full bg-gold/15 font-display text-3xl text-gold">{lp}</span>
                <div>
                  <p className="font-display text-2xl">{p.ui.lifePathTitle(lp)}</p>
                  {fromProfile && <p className="text-xs text-muted">{p.ui.fromProfile}</p>}
                </div>
              </div>
              <p className="mt-4 leading-relaxed text-ivory/90">{focus.focus}</p>
              <p className="mt-4 rounded-2xl border border-gold/20 bg-gold/[0.06] px-5 py-4 text-center font-display text-xl italic">{lang === "en" ? `“${focus.affirmation}”` : `«${focus.affirmation}»`}</p>
              {ready && !user && (
                <p className="mt-5 text-sm text-muted">{p.ui.joinText} <Link to={`/${lang}/login?mode=signup`} className="text-gold hover:text-ivory" data-track="portal1212_signup" data-track-place="lifepath">{p.ui.joinBtn} →</Link></p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Ritual */}
      <section className="mt-16">
        <Reveal className="text-center"><h2 className="text-4xl sm:text-5xl">{p.ui.ritualTitle}</h2><p className="mx-auto mt-4 max-w-2xl text-sm text-muted">{p.ui.ritualIntro}</p></Reveal>
        <ol className="mt-8 grid gap-3">
          {p.steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.04}>
              <li className="card flex gap-5 py-5">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-full border border-gold/30 font-display text-xl text-gold">{i + 1}</span>
                <div><p className="font-display text-xl">{s.title}</p><p className="mt-1 text-sm leading-relaxed text-ivory/85">{s.text}</p></div>
              </li>
            </Reveal>
          ))}
        </ol>
        <p className="mt-4 text-center text-xs text-muted">{p.ui.safety}</p>
      </section>

      {/* Intention + card */}
      <section className="card mt-12 border-gold/30">
        <p className="font-display text-2xl">✦ {p.ui.journalTitle}</p>
        <p className="mt-2 text-sm text-muted">{p.ui.journalIntro}</p>
        <label className="label mt-5">{p.ui.intentL}
          <textarea className="field min-h-[7rem] resize-y leading-relaxed" maxLength={220} value={intent} onChange={(e) => setIntent(e.target.value)} placeholder={p.ui.intentPh} />
        </label>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="btn" data-track="portal1212_card_open" onClick={() => setCard(true)}>✦ {p.ui.cardBtn}</button>
          <span className="flex items-center gap-4 text-xs text-muted">{p.ui.savedNote}{intent && <button type="button" className="text-gold hover:text-ivory" onClick={() => setIntent("")}>{p.ui.clearBtn}</button>}</span>
        </div>
      </section>
      <AnimatePresence>{card && <IntentionCard text={cardText} isIntent={!!intent.trim()} onClose={() => setCard(false)} />}</AnimatePresence>

      {/* 12 questions */}
      <section className="mt-16">
        <Reveal className="text-center"><h2 className="text-4xl sm:text-5xl">{p.ui.promptsTitle}</h2><p className="mx-auto mt-4 max-w-2xl text-sm text-muted">{p.ui.promptsIntro}</p></Reveal>
        <ol className="card mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {p.prompts.map((q, i) => (
            <li key={q} className="flex gap-3 text-sm leading-relaxed text-ivory/90"><span className="w-6 flex-none text-right font-display text-lg leading-tight text-gold">{i + 1}</span>{q}</li>
          ))}
        </ol>
      </section>

      {/* Do / avoid */}
      <section className="card mt-12 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.16em] text-emerald-300">{p.ui.doTitle}</p>
          <ul className="mt-3 grid gap-2">{p.do.map((x) => <li key={x} className="flex gap-3 text-sm text-ivory/90"><span className="text-emerald-300">✓</span>{x}</li>)}</ul>
        </div>
        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.16em] text-rose">{p.ui.avoidTitle}</p>
          <ul className="mt-3 grid gap-2">{p.avoid.map((x) => <li key={x} className="flex gap-3 text-sm text-ivory/90"><span className="text-rose">✕</span>{x}</li>)}</ul>
        </div>
      </section>

      <CarpetDivider className="my-16" />

      {/* Next step: sign up (visitors) or today's horoscope (members) */}
      {ready && (
        <section className="text-center">
          <h2 className="text-3xl italic sm:text-4xl">{user ? p.ui.memberTitle : p.ui.joinTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted">{user ? p.ui.memberText : p.ui.joinText}</p>
          {user
            ? <Link to={`/${lang}/today`} className="btn mt-7" data-track="portal1212_to_today">{p.ui.memberBtn} <span aria-hidden>→</span></Link>
            : <Link to={`/${lang}/login?mode=signup`} className="btn mt-7" data-track="portal1212_signup">{p.ui.joinBtn} <span aria-hidden>→</span></Link>}
        </section>
      )}
      <p className="mx-auto mt-12 max-w-xl text-center text-xs text-muted/70">{p.ui.disclaimer}</p>
    </div>
  );
}
