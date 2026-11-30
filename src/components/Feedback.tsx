// Feedback: a small tab on the right edge opens the form on any page, and on result pages a one-time
// prompt asks for a star rating after the visitor has spent some time there. Messages land in the
// Supabase table public.feedback through the submit_feedback() function.
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { track } from "@/lib/analytics";
import { useAuth } from "@/lib/auth";
import { useLang } from "./Layout";

const PROMPT_KEY = "ulduz.feedback.prompted";
const SENT_KEY = "ulduz.feedback.sent";
const PROMPT_DELAY_MS = 45_000;
/** Pages that show a finished result: the prompt only appears there. */
const RESULT_PAGE = /^\/(az|en|ru)\/(chart|numerology|couple|year|reading)\/.+/;

const flag = (k: string) => { try { return localStorage.getItem(k) === "1"; } catch { return true; } };
const setFlag = (k: string) => { try { localStorage.setItem(k, "1"); } catch { /* ignore */ } };

type Source = "button" | "prompt";

function Stars({ value, onChange, labels, size = "text-3xl" }: { value: number; onChange: (n: number) => void; labels: string[]; size?: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div>
      <div role="radiogroup" className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} — ${labels[n - 1]}`}
            onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)} onClick={() => onChange(n)}
            className={`${size} leading-none transition ${n <= shown ? "text-gold" : "text-gold/25 hover:text-gold/50"}`}>★</button>
        ))}
      </div>
      <p className="mt-1 min-h-[1.25rem] text-xs text-muted">{shown ? labels[shown - 1] : ""}</p>
    </div>
  );
}

function FeedbackDialog({ open, onClose, source, initialRating }: { open: boolean; onClose: () => void; source: Source; initialRating: number }) {
  const { t } = useTranslation();
  const lang = useLang();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [rating, setRating] = useState(initialRating);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const labels = t("feedback.stars", { returnObjects: true }) as string[];

  useEffect(() => { if (open) { setRating(initialRating); setState("idle"); setErr(""); } }, [open, initialRating]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && state !== "busy") onClose(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, state, onClose]);

  async function send() {
    setState("busy"); setErr("");
    try {
      const { supabase } = await import("@/lib/supabase");
      const { error } = await supabase.rpc("submit_feedback", {
        p_rating: rating || null, p_message: message.trim() || null, p_email: user?.email ?? (email.trim() || null),
        p_page: pathname.slice(0, 300), p_lang: lang, p_source: source,
      });
      if (error) throw error;
      track("feedback_sent", { rating: rating || undefined, has_message: !!message.trim(), source });
      setFlag(SENT_KEY);
      setMessage("");
      setState("done");
      setTimeout(onClose, 1800);
    } catch (e) {
      setErr(String((e as { message?: string })?.message ?? "").includes("too_many") ? t("feedback.tooMany") : t("feedback.error"));
      setState("idle");
    }
  }

  const canSend = state === "idle" && (rating > 0 || message.trim().length > 0);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-night/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => state !== "busy" && onClose()}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="feedback-title" onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", damping: 26, stiffness: 260 }}
            className="card w-full max-w-md rounded-b-none border-gold/30 bg-night-2 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-[24px] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 id="feedback-title" className="text-3xl">{t("feedback.title")}</h2>
              <button type="button" onClick={onClose} aria-label={t("feedback.close")} className="-mr-2 -mt-1 grid h-9 w-9 flex-none place-items-center rounded-full text-muted transition hover:bg-gold/10 hover:text-ivory">✕</button>
            </div>
            {state === "done" ? (
              <p className="py-10 text-center font-display text-2xl text-gold">✦ {t("feedback.thanks")}</p>
            ) : (
              <>
                <div className="mt-5 grid gap-4">
                  <div className="label">{t("feedback.rate")}<Stars value={rating} onChange={setRating} labels={labels} /></div>
                  <label className="label">{t("feedback.message")}
                    <textarea className="field min-h-[7rem] resize-y" maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("feedback.placeholder")} />
                  </label>
                  {!user && (
                    <label className="label">{t("feedback.email")}
                      <input className="field" type="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
                    </label>
                  )}
                </div>
                <p role="alert" className="mt-3 min-h-[1.25rem] text-sm text-rose">{err}</p>
                <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button type="button" className="text-sm text-muted hover:text-ivory" onClick={onClose} disabled={state === "busy"}>{t("feedback.cancel")}</button>
                  <button type="button" className="btn" disabled={!canSend} onClick={send}>{state === "busy" ? t("feedback.sending") : t("feedback.send")}</button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** The one-time prompt on result pages: pick a star to open the full form with that rating. */
function FeedbackPrompt({ onRate, onDismiss }: { onRate: (n: number) => void; onDismiss: () => void }) {
  const { t } = useTranslation();
  const labels = t("feedback.stars", { returnObjects: true }) as string[];
  return (
    <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
      className="no-print fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[22rem]">
      <div role="dialog" aria-labelledby="feedback-prompt-title" className="rounded-2xl border border-gold/25 bg-night-2/95 p-5 shadow-xl backdrop-blur-md">
        <div className="flex items-start justify-between gap-3">
          <p id="feedback-prompt-title" className="font-display text-xl text-ivory">{t("feedback.promptTitle")}</p>
          <button type="button" onClick={onDismiss} aria-label={t("feedback.close")} className="-mr-2 -mt-1 grid h-8 w-8 flex-none place-items-center rounded-full text-muted transition hover:bg-gold/10 hover:text-ivory">✕</button>
        </div>
        <p className="mt-1 text-sm text-muted">{t("feedback.promptText")}</p>
        <div className="mt-3"><Stars value={0} onChange={onRate} labels={labels} size="text-[2rem]" /></div>
      </div>
    </motion.div>
  );
}

export default function Feedback() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<Source>("button");
  const [rating, setRating] = useState(0);
  const [prompt, setPrompt] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Arm the prompt on result pages, once per browser and never after feedback was sent.
  useEffect(() => {
    clearTimeout(timer.current);
    if (!RESULT_PAGE.test(pathname) || flag(PROMPT_KEY) || flag(SENT_KEY)) return;
    timer.current = setTimeout(() => {
      if (document.visibilityState !== "visible" || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      setPrompt(true); setFlag(PROMPT_KEY); track("feedback_prompt_shown");
    }, PROMPT_DELAY_MS);
    return () => clearTimeout(timer.current);
  }, [pathname]);

  const openForm = (src: Source, r = 0) => { setSource(src); setRating(r); setPrompt(false); setOpen(true); };

  return (
    <>
      <button type="button" onClick={() => openForm("button")} data-track="feedback_open"
        className="no-print fixed right-0 top-1/2 z-30 -translate-y-1/2 rounded-l-xl border border-r-0 border-gold/25 bg-night-2/90 px-2 py-3 text-xs tracking-[0.14em] text-gold shadow-lg backdrop-blur-md transition hover:bg-gold hover:text-night [writing-mode:vertical-rl] rotate-180">
        {t("feedback.button")}
      </button>
      <AnimatePresence>
        {prompt && !open && <FeedbackPrompt onRate={(n) => openForm("prompt", n)} onDismiss={() => { setPrompt(false); track("feedback_prompt_dismissed"); }} />}
      </AnimatePresence>
      <FeedbackDialog open={open} onClose={() => setOpen(false)} source={source} initialRating={rating} />
    </>
  );
}
