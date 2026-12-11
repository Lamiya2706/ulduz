export interface City { name: string; country: string; lat: number; lon: number; tz: string; aliases: string[] }
type Raw = [string, string, number, number, string, string[]?];

let cache: Promise<City[]> | null = null;
export function loadCities(): Promise<City[]> {
  cache ??= fetch(`${import.meta.env.BASE_URL}cities.json`).then((r) => r.json()).then((rows: Raw[]) =>
    rows.map(([name, country, lat, lon, tz, aliases]) => ({ name, country, lat, lon, tz, aliases: aliases ?? [] })));
  return cache;
}

const AZ_MAP: Record<string, string> = { "ə": "e", "ı": "i", "ş": "s", "ç": "c", "ğ": "g", "ö": "o", "ü": "u", "i̇": "i" };
export const fold = (s: string) =>
  [...s.toLocaleLowerCase()].map((c) => AZ_MAP[c] ?? c).join("").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ё/g, "е");

export function searchCities(all: City[], q: string, limit = 8): City[] {
  const f = fold(q.trim());
  if (f.length < 2) return [];
  const starts: City[] = [], contains: City[] = [];
  for (const c of all) {
    const names = [c.name, ...c.aliases].map(fold);
    if (names.some((n) => n.startsWith(f))) starts.push(c);
    else if (names.some((n) => n.includes(f))) contains.push(c);
    if (starts.length >= limit) break;
  }
  return [...starts, ...contains].slice(0, limit);
}

const regionNames: Record<string, Intl.DisplayNames | null> = {};
/** Some browsers have no Azerbaijani region names and silently answer in another language (e.g. Russian), so AZ has its own list. */
const AZ_COUNTRIES: Record<string, string> = {
  AZ: "Azərbaycan", TR: "Türkiyə", RU: "Rusiya", GE: "Gürcüstan", UA: "Ukrayna", KZ: "Qazaxıstan", UZ: "Özbəkistan", TM: "Türkmənistan",
  KG: "Qırğızıstan", TJ: "Tacikistan", BY: "Belarus", IR: "İran", IQ: "İraq", AE: "BƏƏ", SA: "Səudiyyə Ərəbistanı", QA: "Qətər", IL: "İsrail",
  US: "ABŞ", CA: "Kanada", GB: "Böyük Britaniya", DE: "Almaniya", FR: "Fransa", IT: "İtaliya", ES: "İspaniya", NL: "Niderland", BE: "Belçika",
  AT: "Avstriya", CH: "İsveçrə", PL: "Polşa", CZ: "Çexiya", SE: "İsveç", NO: "Norveç", FI: "Finlandiya", DK: "Danimarka", EE: "Estoniya",
  LV: "Latviya", LT: "Litva", MD: "Moldova", RO: "Rumıniya", BG: "Bolqarıstan", GR: "Yunanıstan", HU: "Macarıstan", PT: "Portuqaliya", IE: "İrlandiya",
  CN: "Çin", JP: "Yaponiya", KR: "Cənubi Koreya", IN: "Hindistan", PK: "Pakistan", AF: "Əfqanıstan", EG: "Misir", AU: "Avstraliya", BR: "Braziliya",
};
export function countryName(code: string, lang: string): string {
  if (!code) return "";
  if (lang === "az" && AZ_COUNTRIES[code]) return AZ_COUNTRIES[code];
  if (!(lang in regionNames)) {
    try {
      const dn = new Intl.DisplayNames([lang], { type: "region" });
      regionNames[lang] = dn.resolvedOptions().locale.split("-")[0] === lang ? dn : null;
    } catch { regionNames[lang] = null; }
  }
  return regionNames[lang]?.of(code) ?? code;
}

/** A saved place label is kept as typed at the time; on a non-Russian page drop a country part written in Cyrillic. */
export function displayPlace(place: string, lang: string): string {
  if (lang === "ru") return place;
  const parts = place.split(",").map((x) => x.trim());
  const kept = parts.filter((x, i) => i === 0 || !/[\u0400-\u04FF]/.test(x));
  return kept.join(", ");
}
