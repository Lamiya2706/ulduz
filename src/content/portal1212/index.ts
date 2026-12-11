import type { Lang } from "@/i18n";
import type { Portal1212Content } from "./types";
import en from "./en";
import az from "./az";
import ru from "./ru";

export const PORTAL1212_CONTENT: Record<Lang, Portal1212Content> = { en, az, ru };
export const getPortal1212Content = (lang: Lang): Portal1212Content => PORTAL1212_CONTENT[lang];
export type { Portal1212Content };
