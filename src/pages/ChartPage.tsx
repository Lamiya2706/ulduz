import { useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  attachment, computeChart, dominantElement, dominantModality, fmtDeg, isHard, isSoft, jungianType, pairKey,
  PLANETS, SIGN_ELEMENT, SIGN_MODALITY, signOf, weakElement, type Aspect, type Chart, type PlanetKey,
} from "@shared/astro";
import { numerology } from "@shared/numerology";
import { encodeNum } from "@shared/numerology-full";
import ChartWheel from "@/components/ChartWheel";
import ShareCard from "@/components/ShareCard";
import { useAuth } from "@/lib/auth";
import { CarpetDivider, Reveal } from "@/components/Decor";
import { useLang } from "@/components/Layout";
import { getContent, type Content } from "@/content";
import { decodeBirth } from "@/lib/birth";
import { formatDate } from "@/lib/date";
import { displayPlace } from "@/lib/cities";
import { getChartExtra, SIGN_SYMBOLS } from "@/content/chartExtra";

const EL_COLOR = { Fire: "#D6B47C", Earth: "#8FAE96", Air: "#9FB3D1", Water: "#B79CC9" } as const;

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-24 scroll-mt-28">
      <Reveal><p className="eyebrow">{eyebrow}</p><h2 className="mb-7 mt-3 text-4xl sm:text-[2.6rem]">{title}</h2></Reveal>
      {children}
    </section>
  );
}
function Card({ sub, title, children, className = "" }: { sub?: string; title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Reveal className={`card ${className}`}>
      {sub && <p className="mb-2 text-[0.7rem] uppercase tracking-[0.16em] text-gold">{sub}</p>}
      {title && <h3 className="mb-3 text-[1.75rem] leading-tight">{title}</h3>}
      <div className="grid gap-3 leading-relaxed text-ivory/90">{children}</div>
    </Reveal>
  );
}
function Bar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div className="grid grid-cols-[92px_1fr_42px] items-center gap-3 text-sm">
      <span className="text-muted">{label}</span>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <div className="h-1.5 rounded-full" style={{ width: `${Math.max(3, pct)}%`, background: color }} />
      </div>
      <span className="text-right text-muted">{pct}%</span>
    </div>
  );
}

function aspectSentence(a: Aspect, c: Content) {
  const sp = (isSoft(a.type) && c.specialSoft[pairKey(a.a, a.b)]) || c.special[pairKey(a.a, a.b)];
  return `${c.tpl.aspectLine(c.planetDomain[a.a], c.planetDomain[a.b], c.aspectText[a.type])}${sp ? " " + sp : ""}`;
}
const specialFor = (a: Aspect, c: Content) => (isSoft(a.type) && c.specialSoft[pairKey(a.a, a.b)]) || c.special[pairKey(a.a, a.b)] || null;

export default function ChartPage() {
  const { code } = useParams();
  const lang = useLang();
  const { t } = useTranslation();
  const c = getContent(lang);
  const input = useMemo(() => (code ? decodeBirth(code) : null), [code]);
  const chart = useMemo<Chart | null>(() => (input ? computeChart(input) : null), [input]);
  const nm = useMemo(() => (input ? numerology(input.fullName, input.date) : null), [input]);
  const [copied, setCopied] = useState(false);
  const { user } = useAuth();
  if (!input || !chart || !nm) return <Navigate to={`/${lang}`} replace />;

  const p = chart.pos, sun = p.Sun.sign, moon = p.Moon.sign;
  const asc = chart.angles ? signOf(chart.angles.asc) : null, mc = chart.angles ? signOf(chart.angles.mc) : null;
  const S = c.signs;
  const code4 = jungianType(chart);
  const [aName, aText] = c.archetypes[code4];
  const att = c.attachment[attachment(chart)];
  const domEl = dominantElement(chart), lowEl = weakElement(chart), domMo = dominantModality(chart);
  const node = p.Node.sign, opp = (node + 6) % 12;
  const dsc = asc !== null ? (asc + 6) % 12 : null;
  const first = input.fullName.trim().split(/\s+/)[0];
  const keyAsp = chart.aspects.filter((a) => !(a.a === "Node" || a.b === "Node") || a.type === "conjunction").slice(0, 6);
  const loveAsp = chart.aspects.filter((a) => (["Venus", "Moon"].includes(a.a) || ["Venus", "Moon"].includes(a.b)) && specialFor(a, c)).slice(0, 2);
  const soft = chart.aspects.find((a) => isSoft(a.type) && a.a !== "Node" && a.b !== "Node");
  const hard = chart.aspects.find((a) => isHard(a.type) && a.a !== "Node" && a.b !== "Node");
  const lp = c.numbers[nm.lifePath];
  const dateStr = formatDate(input.date, lang);

  const X = getChartExtra(lang), U = X.ui;
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  const firstSentence = (x: string) => (x.match(/^.*?[.!?](\s|$)/)?.[0] ?? x).trim();
  const area = (k: PlanetKey) => (p[k].house ? <AreaTag label={U.lifeArea} text={c.houses[p[k].house!]} /> : null);
  const sym = SIGN_SYMBOLS[sun];

  const navItems: [string, string][] = [["summary", U.navSummary], ["who", U.navWho], ["love", U.navLove], ["work", U.navWork],
    ["numbers", U.navNumbers], ["light", U.navLight], ["details", U.navDetails], ["reading", t("chart.nav.reading")]];
  const gifts = [S[sun].shine, c.tpl.giftElement(c.elementText[domEl].gift), c.tpl.giftsJupiter(S[p.Jupiter.sign].grow),
    soft ? c.tpl.giftSoft(c.planetDomain[soft.a], c.planetDomain[soft.b]) : null, c.tpl.giftLifePath(nm.lifePath, lp[1])].filter(Boolean) as string[];
  const shadows = [c.tpl.shadowSun(S[sun].shadow), S[moon].stress, c.tpl.shadowSaturn(S[p.Saturn.sign].lesson),
    hard ? c.tpl.shadowHard(c.planetDomain[hard.a], c.planetDomain[hard.b]) : null, c.tpl.shadowLifePath(lp[0], lp[2])].filter(Boolean) as string[];
  const posKeys = ["lifePath", "expression", "soul", "personality", "birthday"] as const;
  const lockedSections = t("chart.locked.sections", { returnObjects: true }) as string[];
  const trio: { glyph: string; label: string; sign: number | null }[] = [
    { glyph: "☉", label: U.trioSun, sign: sun }, { glyph: "☽", label: U.trioMoon, sign: moon }, { glyph: "↑", label: U.trioRising, sign: asc }];
  const takeaways: [string, string][] = [[U.tStrength, S[sun].shine], [U.tNeed, S[moon].need], [U.tLove, firstSentence(S[p.Venus.sign].love)], [U.tLesson, cap(S[p.Saturn.sign].lesson) + "."]];

  const planetRow = (k: PlanetKey, text: string) => {
    const P0 = PLANETS.find((x) => x.key === k)!, ps = p[k];
    return (
      <div key={k} className="grid grid-cols-[28px_1fr] gap-3 border-b border-gold/10 py-5 last:border-0 sm:grid-cols-[44px_1fr] sm:gap-4">
        <span className="glyph pt-0.5 text-center text-xl text-gold sm:text-2xl">{P0.glyph}</span>
        <div>
          <h3 className="font-display text-xl font-normal">{c.planetNames[k]} {c.signIn[ps.sign]}
            <span className="block font-sans text-xs text-muted sm:ml-2 sm:inline">{fmtDeg(ps.lon)}{ps.retro ? ` · ${t("chart.planets.retrograde")}` : ""}{ps.house ? ` · ${c.ordinal(ps.house)} ${t("chart.planets.house")}` : ""}{ps.dignity ? ` · ${c.dignityNames[ps.dignity]}` : ""}</span>
          </h3>
          <p className="mt-1.5 leading-relaxed text-ivory/85">{text}{ps.retro && c.retro[k] ? " " + c.retro[k] : ""}</p>
          {area(k)}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-8">
      {/* HEADER */}
      <header className="pt-8 text-center">
        <p className="eyebrow">{t("chart.eyebrow")}</p>
        <h1 className="mt-4 text-5xl sm:text-6xl">{input.fullName}</h1>
        <p className="mt-3 text-sm text-muted">{dateStr} · {input.time ?? t("chart.timeUnknown")}{input.place ? ` · ${displayPlace(input.place, lang)}` : ""}</p>
        {(!chart.timeKnown || chart.moonAlt !== null) && (
          <p className="mx-auto mt-6 max-w-2xl rounded-2xl border border-gold/25 bg-gold/[0.06] px-5 py-4 text-sm text-ivory/85">
            {!chart.timeKnown && t("chart.noTimeNotice")} {chart.moonAlt !== null && c.tpl.moonAlt(c.signNames[moon], c.signNames[chart.moonAlt])}
          </p>
        )}
      </header>

      {/* SUMMARY */}
      <section id="summary" className="mt-10 scroll-mt-28">
        <Reveal className="card border-gold/30">
          <p className="eyebrow">{U.summaryEyebrow}</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">{U.summaryTitle}</h2>
          <p className="mt-2 text-sm text-muted">{U.summaryIntro}</p>
          <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
            {trio.map((x) => (
              <div key={x.label} className="rounded-2xl border border-gold/15 bg-white/[0.03] px-2 py-4 text-center sm:px-4">
                <div className="glyph text-2xl text-gold">{x.glyph}</div>
                <div className="mt-1 text-[0.62rem] uppercase tracking-[0.12em] text-muted sm:text-[0.68rem]">{x.label}</div>
                <div className="mt-1.5 font-display text-xl leading-tight sm:text-2xl">{x.sign !== null ? c.signNames[x.sign] : "—"}</div>
                <div className="mt-2 text-xs leading-snug text-ivory/75">{x.sign !== null ? X.keywords[x.sign].join(" · ") : U.trioRisingHidden}</div>
              </div>
            ))}
          </div>
          <h3 className="mt-8 text-[0.7rem] uppercase tracking-[0.16em] text-gold">{U.takeawaysTitle}</h3>
          <ul className="mt-3 grid gap-3.5">
            {takeaways.map(([k, v]) => (
              <li key={k} className="flex gap-3"><span className="text-gold">✦</span><span className="leading-relaxed"><b className="font-medium text-ivory">{k}.</b> <span className="text-ivory/85">{v}</span></span></li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            <Chip>{t("chart.lifePathChip")} <b>{nm.lifePath}</b> · {lp[0]}</Chip>
            <Chip>{t("chart.typeChip")} <b>{code4}</b> · {aName}</Chip>
          </div>
        </Reveal>
        <Reveal className="card mt-4">
          <p className="text-[0.7rem] uppercase tracking-[0.16em] text-gold">{U.symbolsTitle}</p>
          <p className="mt-1 text-xs text-muted">{U.symbolsIntro}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-5">
            {([[U.sElement, c.elementNames[SIGN_ELEMENT[sun]]], [U.sRuler, c.planetNames[sym.ruler]], [U.sDay, cap(X.weekdays[sym.day])],
              [U.sColor, cap(X.colors[sun])], [U.sStone, cap(X.stones[sun])]] as const).map(([k, v]) => (
              <div key={k}><dt className="text-[0.66rem] uppercase tracking-[0.14em] text-muted">{k}</dt><dd className="mt-0.5 font-display text-lg">{v}</dd></div>
            ))}
          </dl>
        </Reveal>
      </section>

      <div className="mt-10"><ChartWheel chart={chart} content={c} noonLabel={t("chart.noonChart")} /></div>

      <nav className="no-print sticky top-0 z-30 -mx-5 mt-10 flex gap-1 overflow-x-auto border-y border-gold/10 bg-night/85 px-5 py-3 backdrop-blur-md [scrollbar-width:none] sm:-mx-8 sm:px-8">
        {navItems.map(([k, label]) => (
          <a key={k} href={`#${k}`} className={`flex-none rounded-full px-3.5 py-1.5 text-xs transition hover:bg-gold/10 hover:text-ivory ${k === "reading" ? "text-gold" : "text-muted"}`}>{label}</a>
        ))}
      </nav>

      {/* 1. WHO YOU ARE */}
      <Section id="who" eyebrow={U.whoEyebrow} title={U.whoTitle}>
        <div className="grid gap-4">
          <Card sub={t("chart.core.sunSub", { sign: c.signIn[sun] })} title={t("chart.core.sunTitle", { sign: c.signNames[sun] })}>
            <p>{S[sun].core} {S[sun].shine}</p>
            <p className="text-sm text-muted">{t("chart.core.sunNote", { sign: c.signNames[sun], mode: c.modalityNames[SIGN_MODALITY[sun]].toLowerCase(), element: c.elementNames[SIGN_ELEMENT[sun]].toLowerCase() })}</p>
            {area("Sun")}
          </Card>
          <Card sub={t("chart.core.moonSub", { sign: c.signIn[moon] })} title={t("chart.core.moonTitle", { sign: c.signNames[moon] })}>
            <p>{S[moon].need} {S[moon].stress}</p>
            <p className="text-sm text-muted">{t("chart.core.moonNote")}</p>
            {area("Moon")}
          </Card>
          <Card sub={t("chart.core.risingSub")} title={asc !== null ? t("chart.core.risingTitle", { sign: c.signNames[asc] }) : t("chart.core.risingHiddenTitle")}>
            {asc !== null ? <>
              <p>{S[asc].first} {t("chart.core.risingNote")}</p>
              <p className="text-sm text-muted">{asc === sun ? c.tpl.risingSame : c.tpl.risingDiff(c.signNames[asc], c.signNames[sun])}</p>
            </> : <p>{t("chart.core.risingHidden")}</p>}
          </Card>
          <Card sub={U.mindSub.replace("{{sign}}", c.signIn[p.Mercury.sign])}>
            <p>{S[p.Mercury.sign].mind}</p>
            {area("Mercury")}
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card sub={t("chart.temper.elements")}>
              <div className="grid gap-3">{(["Fire", "Earth", "Air", "Water"] as const).map((e) => <Bar key={e} label={c.elementNames[e]} pct={chart.elements[e]} color={EL_COLOR[e]} />)}</div>
              <p className="mt-2">{c.elementText[domEl].dom}</p>
              {lowEl && <p className="text-sm text-muted">{c.elementText[lowEl].low}</p>}
            </Card>
            <Card sub={t("chart.temper.typeSub", { code: code4 })} title={aName}>
              <p>{aText}</p><p className="text-sm text-muted">{t("chart.temper.typeNote")}</p>
            </Card>
          </div>
        </div>
        <Takeaway label={U.takeaway} rows={[[U.kWhoCore, X.keywords[sun].join(", ")], [U.kWhoBalance, c.elementNames[domEl]]]} />
      </Section>

      {/* 2. LOVE */}
      <Section id="love" eyebrow={U.loveEyebrow} title={t("chart.love.title")}>
        <div className="grid gap-4">
          <Card sub={t("chart.love.venus", { sign: c.signIn[p.Venus.sign] })}><p>{S[p.Venus.sign].love}</p></Card>
          <Card sub={t("chart.love.mars", { sign: c.signIn[p.Mars.sign] })}>
            <p>{S[p.Mars.sign].drive} {SIGN_ELEMENT[p.Venus.sign] === SIGN_ELEMENT[p.Mars.sign] ? c.tpl.elementsShared : c.tpl.elementsDiffer}</p>
          </Card>
          <Card sub={dsc !== null ? t("chart.love.drawnDsc", { sign: c.signIn[dsc] }) : t("chart.love.drawn")}>
            <p>{dsc !== null ? c.tpl.descendant(c.signNames[dsc], S[dsc].partner) : c.tpl.drawnTo(S[p.Venus.sign].partner)}</p>
            {loveAsp.map((a, i) => <p key={i}>{specialFor(a, c)}</p>)}
          </Card>
          <Card className="border-l-2 border-l-gold" sub={t("chart.attach.title")} title={att.name}>
            <p>{att.sum}</p>
            <dl className="mt-2 grid gap-4 sm:grid-cols-3">
              {([["need", att.need], ["trig", att.trig], ["grow", att.grow]] as const).map(([k, v]) => (
                <div key={k}><dt className="text-[0.68rem] uppercase tracking-[0.14em] text-muted">{t(`chart.attach.${k}`)}</dt><dd className="mt-1 text-sm">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-2 text-xs text-muted">{t("chart.attach.note")}</p>
          </Card>
        </div>
        <Takeaway label={U.takeaway} rows={[[U.kLoveWith, cap(dsc !== null ? S[dsc].partner : S[p.Venus.sign].partner)], [U.kLoveNeed, att.need]]} />
      </Section>

      {/* 3. WORK & PURPOSE */}
      <Section id="work" eyebrow={U.workEyebrow} title={U.workTitle}>
        <div className="grid gap-4">
          <Card sub={mc !== null ? t("chart.calling.mcSub", { sign: c.signIn[mc] }) : t("chart.calling.noMcSub")}>
            <p>{mc !== null ? c.tpl.mc(c.signNames[mc], S[mc].shine) : c.tpl.noMc(S[sun].shine, S[p.Saturn.sign].grow)}</p>
            <p>{c.tpl.lifePathEcho(nm.lifePath, lp[1])}</p>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card sub={U.luckSub.replace("{{sign}}", c.signIn[p.Jupiter.sign])}><p>{c.tpl.jupiter(S[p.Jupiter.sign].grow)}</p>{area("Jupiter")}</Card>
            <Card sub={U.lessonSub.replace("{{sign}}", c.signIn[p.Saturn.sign])}><p>{c.tpl.saturn(S[p.Saturn.sign].lesson)}</p>{area("Saturn")}</Card>
          </div>
          <Card sub={U.pathSub.replace("{{sign}}", c.signIn[node])}><p>{c.tpl.node(S[node].grow, S[opp].grow)}</p></Card>
        </div>
        <Takeaway label={U.takeaway} rows={[[U.kWorkGrow, cap(S[p.Jupiter.sign].grow)], [U.kWorkLesson, cap(S[p.Saturn.sign].lesson)]]} />
      </Section>

      {/* 4. NUMBERS */}
      <Section id="numbers" eyebrow={U.numbersEyebrow} title={t("chart.numbers.title")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posKeys.map((k, i) => {
            const v = nm[k]; if (v == null) return null;
            const [title, themes] = c.numbers[v];
            const [pos, why] = t(`chart.numbers.pos.${k}`, { returnObjects: true }) as [string, string];
            return (
              <Reveal key={k} delay={i * 0.06} className="card text-center">
                <div className="font-display text-6xl leading-none text-gold">{v}</div>
                <div className="mt-3 font-display text-xl">{title}</div>
                <div className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-muted">{pos}</div>
                <p className="mt-3 text-sm leading-relaxed text-ivory/80">{c.tpl.numberCard(why, themes)}</p>
              </Reveal>
            );
          })}
          <Reveal delay={0.3} className="card border-gold/35 text-center">
            <div className="font-display text-6xl leading-none text-gold">{nm.personalYear}</div>
            <div className="mt-3 font-display text-xl">{t("chart.numbers.personalYear", { year: nm.year })}</div>
            <div className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-muted">{t("chart.numbers.yearTheme")}</div>
            <p className="mt-3 text-sm leading-relaxed text-ivory/80">{c.personalYear[nm.personalYear]}</p>
          </Reveal>
        </div>
        <div className="mt-6 text-center"><Link to={`/${lang}/numerology/${encodeNum(input.fullName, input.date)}`} className="btn-ghost">{t("numerology.fromChart")} <span aria-hidden>→</span></Link></div>
      </Section>

      {/* 5. LIGHT & SHADOW */}
      <Section id="light" eyebrow={U.lightEyebrow} title={t("chart.light.title")}>
        <div className="grid gap-4 md:grid-cols-2">
          <Card sub={t("chart.light.strengths")}><ul className="grid gap-3">{gifts.map((g, i) => <li key={i} className="flex gap-3"><span className="text-gold">✦</span><span>{g}</span></li>)}</ul></Card>
          <Card sub={t("chart.light.edges")}><ul className="grid gap-3">{shadows.map((g, i) => <li key={i} className="flex gap-3"><span className="text-rose">◐</span><span>{g}</span></li>)}</ul></Card>
        </div>
      </Section>

      {/* DETAILS (collapsed) */}
      <section id="details" className="mt-24 scroll-mt-28">
        <details className="group card">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="eyebrow block">{U.detailsEyebrow}</span>
              <span className="mt-2 block font-display text-2xl sm:text-3xl">{U.detailsTitle}</span>
              <span className="mt-1 block text-sm text-muted">{U.detailsIntro}</span>
            </span>
            <span className="flex-none rounded-full border border-gold/30 px-4 py-1.5 text-xs text-gold"><span className="group-open:hidden">{U.detailsOpen}</span><span className="hidden group-open:inline">{U.detailsClose}</span></span>
          </summary>
          <div className="mt-6">
            <p className="text-[0.7rem] uppercase tracking-[0.16em] text-gold">{U.planetsTitle}</p>
            {planetRow("Sun", S[sun].core)}
            {planetRow("Moon", S[moon].need)}
            {planetRow("Mercury", S[p.Mercury.sign].mind)}
            {planetRow("Venus", S[p.Venus.sign].love)}
            {planetRow("Mars", S[p.Mars.sign].drive)}
            {planetRow("Jupiter", c.tpl.jupiter(S[p.Jupiter.sign].grow))}
            {planetRow("Saturn", c.tpl.saturn(S[p.Saturn.sign].lesson))}
            {planetRow("Node", c.tpl.node(S[node].grow, S[opp].grow))}
            <p className="pt-6 text-[0.7rem] uppercase tracking-[0.16em] text-gold">{t("chart.planets.generational")}</p>
            {(["Uranus", "Neptune", "Pluto"] as const).map((k) => planetRow(k, c.tpl.outerLine(c.outer[k], S[p[k].sign].grow, !!p[k].house)))}

            <p className="pt-8 text-[0.7rem] uppercase tracking-[0.16em] text-gold">{U.aspectsTitle}</p>
            <p className="mt-2 text-sm text-muted">{t("chart.aspects.intro")}</p>
            {keyAsp.length ? keyAsp.map((a, i) => {
              const cls = a.type === "conjunction" ? "bg-gold/15 text-gold" : isSoft(a.type) ? "bg-sage/15 text-sage" : "bg-rose/15 text-rose";
              return (
                <div key={i} className="border-b border-gold/10 py-5 last:border-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg">{c.planetNames[a.a]} <span className="glyph text-gold">{["☌", "⚹", "□", "△", "☍"][["conjunction", "sextile", "square", "trine", "opposition"].indexOf(a.type)]}</span> {c.planetNames[a.b]}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[0.68rem] uppercase tracking-wider ${cls}`}>{c.aspectNames[a.type]}</span>
                    <span className="text-xs text-muted">{t("chart.aspects.orb")} {a.orb.toFixed(1)}°</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-ivory/85">{aspectSentence(a, c)}</p>
                </div>
              );
            }) : <p className="py-5">{t("chart.aspects.none")}</p>}

            <p className="pt-8 text-[0.7rem] uppercase tracking-[0.16em] text-gold">{U.modalitiesTitle}</p>
            <div className="mt-4 grid gap-3">{(["Cardinal", "Fixed", "Mutable"] as const).map((m) => <Bar key={m} label={c.modalityNames[m]} pct={chart.modalities[m]} color="#C98B84" />)}</div>
            <p className="mt-3 leading-relaxed text-ivory/85">{c.modalityText[domMo]}</p>
          </div>
        </details>
      </section>

      <CarpetDivider className="mt-24" />

      {/* LOCKED READING */}
      <section id="reading" className="mt-16 scroll-mt-28">
        <Reveal className="text-center">
          <p className="eyebrow">{t("chart.locked.eyebrow")}</p>
          <h2 className="mt-3 text-4xl sm:text-5xl">{t("chart.locked.title")}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-muted">{t("chart.locked.intro")}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="relative mx-auto mt-10 max-w-2xl">
            <div className="paper paper-text max-h-[560px] overflow-hidden px-8 py-10 sm:px-12" aria-hidden>
              {lockedSections.map((s, i) => (
                <div key={i}>
                  <h3>{s}</h3>
                  <p className="select-none blur-[5px]">{first}, {S[[sun, moon, p.Venus.sign, sun, p.Saturn.sign, mc ?? sun, sun, sun, moon][i]].core}</p>
                </div>
              ))}
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-end rounded-md bg-gradient-to-t from-night via-night/80 to-transparent pb-10">
              <span data-track="reading_coming_soon" className="rounded-full border border-gold/40 bg-gold/10 px-7 py-3.5 text-base font-medium text-gold">{t("chart.locked.soon")} ✦</span>
              <p className="mt-4 max-w-sm text-center text-xs text-muted">{t("chart.locked.soonNote")}</p>
            </div>
          </div>
        </Reveal>
      </section>

      <div className="no-print mt-16 flex flex-wrap items-center justify-center gap-3">
        {user && <ShareCard chart={chart} content={c} name={input.fullName} lifePath={nm.lifePath} />}
        <button className="btn-ghost" data-track="share_link" data-track-type="chart" onClick={async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* ignore */ } }}>
          {copied ? t("chart.actions.copied") : t("chart.actions.copy")}
        </button>
        <Link to={`/${lang}#start`} className="btn-ghost">{t("chart.actions.another")}</Link>
      </div>
      <p className="mx-auto mt-14 max-w-2xl text-center text-xs leading-relaxed text-muted/70">{t("footer.disclaimer")}</p>

    </div>
  );
}

function AreaTag({ label, text }: { label: string; text: string }) {
  return <p className="text-xs text-muted"><span className="mr-1.5 uppercase tracking-[0.12em] text-gold/80">{label}:</span>{text}</p>;
}
function Takeaway({ label, rows }: { label: string; rows: [string, string][] }) {
  return (
    <Reveal className="mt-5 rounded-2xl border border-gold/35 bg-gold/[0.07] px-5 py-5 sm:px-7">
      <p className="text-[0.7rem] uppercase tracking-[0.16em] text-gold">✦ {label}</p>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {rows.map(([k, v]) => <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="mt-0.5 leading-relaxed text-ivory">{v}</dd></div>)}
      </dl>
    </Reveal>
  );
}
function Chip({ glyph, children }: { glyph?: string; children: ReactNode }) {
  return (
    <span className="rounded-full border border-gold/20 bg-white/[0.03] px-4 py-1.5 text-ivory/90 [&_b]:font-medium [&_b]:text-gold">
      {glyph && <span className="glyph mr-1.5 text-gold">{glyph}</span>}{children}
    </span>
  );
}
