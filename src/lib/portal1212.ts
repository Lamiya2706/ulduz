// The 12.12 campaign: dates (in Baku time, where most visitors are), Life Path and the story card.
import { numerology } from "@shared/numerology";

export const PORTAL_DATE = "2026-12-12";
/** The banner and the home tile show from this day (Baku time) until the end of 12.12. */
export const PROMO_FROM = "2026-12-09";

/** Today's date in Baku, as YYYY-MM-DD. */
export function bakuToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Baku", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Whole days from today (Baku) to 12.12: 0 on the day, negative after it. */
export function daysToPortal(now = new Date()): number {
  return Math.round((Date.parse(PORTAL_DATE + "T00:00:00Z") - Date.parse(bakuToday(now) + "T00:00:00Z")) / 86400000);
}

/** True while the 12.12 banner and home tile should be shown. */
export function portalPromoOn(now = new Date()): boolean {
  const d = bakuToday(now);
  return d >= PROMO_FROM && d <= PORTAL_DATE;
}

export const lifePathOf = (date: string): number | null => (/^\d{4}-\d{2}-\d{2}$/.test(date) ? numerology("", date).lifePath : null);

// ---------- Story card (1080×1920), drawn locally ----------
export interface IntentionCardText { locale: string; eyebrow: string; label: string; text: string; cta: string; site: string }

const W = 1080, H = 1920;
const GOLD = "#D6B47C", IVORY = "#F4EDE2", MUTED = "#A79E92";
// Fallbacks that also have every Azerbaijani letter (Ə ə, Ş ş, Ğ ğ, İ ı), in case the web font is not ready.
const DISPLAY = '"Cormorant Garamond", "Noto Serif", "Times New Roman", serif';
const SANS = "Inter, system-ui, sans-serif";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split(/\n+/)) {
    let line = "";
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${w}` : w;
      if (ctx.measureText(next).width > maxW && line) { out.push(line); line = w; } else line = next;
    }
    if (line) out.push(line);
  }
  return out;
}

/** Every letter the card may need, so each font subset (latin, latin-ext, cyrillic) is loaded before drawing. */
export const AZ_SAMPLE = "AaƏəŞşĞğİıÇçÖöÜüЖжЁё12";

export async function drawIntentionCard(t: IntentionCardText): Promise<HTMLCanvasElement> {
  try {
    await Promise.all([`300 120px ${DISPLAY}`, `italic 400 60px ${DISPLAY}`, `400 40px ${SANS}`].map((f) => document.fonts.load(f, AZ_SAMPLE)));
    await document.fonts.ready;
  } catch { /* draw with whatever is available */ }
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0B1026"); bg.addColorStop(0.55, "#141B3D"); bg.addColorStop(1, "#2A1F3D");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 560, 20, W / 2, 560, 620);
  glow.addColorStop(0, "rgba(214,180,124,0.30)"); glow.addColorStop(1, "rgba(214,180,124,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

  // Stars, the same every time
  let s = 1212;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // Keep the text bands clear of stars.
  const busy = (x: number, y: number) => x > 110 && x < 970 && ((y > 190 && y < 280) || (y > 380 && y < 800) || (y > 840 && y < 1640) || (y > 1660 && y < 1800));
  for (let i = 0; i < 160; i++) {
    const x = rand() * W, y = rand() * H, r = rand() * 2.2 + 0.4;
    if (busy(x, y)) continue;
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.fillStyle = IVORY;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Frame
  ctx.strokeStyle = "rgba(214,180,124,0.45)"; ctx.lineWidth = 2;
  ctx.strokeRect(60, 60, W - 120, H - 120);

  ctx.textAlign = "center";
  ctx.fillStyle = GOLD;
  ctx.font = `500 34px ${SANS}`;
  ctx.fillText(t.eyebrow.toLocaleUpperCase(t.locale), W / 2, 250);

  ctx.fillStyle = IVORY;
  ctx.font = `300 300px ${DISPLAY}`;
  ctx.fillText("12.12", W / 2, 640);

  ctx.fillStyle = GOLD;
  ctx.font = `400 48px ${DISPLAY}`;
  ctx.fillText("✦", W / 2, 780);

  ctx.fillStyle = MUTED;
  ctx.font = `500 32px ${SANS}`;
  ctx.fillText(t.label.toLocaleUpperCase(t.locale), W / 2, 900);

  // The intention, as large as fits
  let px = 76, lines: string[] = [];
  for (; px >= 44; px -= 4) {
    ctx.font = `italic 400 ${px}px ${DISPLAY}`;
    lines = wrap(ctx, t.text, W - 240);
    if (lines.length * px * 1.3 <= 620) break;
  }
  if (lines.length * px * 1.3 > 620) lines = lines.slice(0, Math.floor(620 / (px * 1.3)));
  ctx.fillStyle = IVORY;
  const top = 1000 + (620 - lines.length * px * 1.3) / 2;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, top + px + i * px * 1.3));

  ctx.fillStyle = MUTED;
  ctx.font = `400 34px ${SANS}`;
  ctx.fillText(t.cta, W / 2, 1720);
  ctx.fillStyle = GOLD;
  ctx.font = `500 44px ${SANS}`;
  ctx.fillText(t.site, W / 2, 1780);
  return cv;
}
