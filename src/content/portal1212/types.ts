/** Texts for the 12.12 "energy portal" manifestation page and the bot's 12.12 morning note. */
export interface Portal1212Content {
  ui: {
    eyebrow: string; title: string; intro: string;
    status: { before: (days: number) => string; today: string; after: string };
    numbersTitle: string; numbersIntro: string;
    personalTitle: string; personalIntro: string; dateL: string; showBtn: string; fromProfile: string;
    lifePathTitle: (n: number) => string;
    ritualTitle: string; ritualIntro: string;
    promptsTitle: string; promptsIntro: string;
    journalTitle: string; journalIntro: string; intentL: string; intentPh: string; savedNote: string; clearBtn: string;
    cardBtn: string; cardTitle: string; cardText: string; cardShare: string; cardDownload: string; cardDrawing: string; cardError: string; close: string;
    cardEyebrow: string; cardIntentL: string; cardAffirmL: string; cardCta: string;
    doTitle: string; avoidTitle: string;
    joinTitle: string; joinText: string; joinBtn: string;
    memberTitle: string; memberText: string; memberBtn: string;
    safety: string; disclaimer: string;
  };
  /** Why the day is special: numerology of 12/12/2026 and the sky. */
  numbers: { big: string; title: string; text: string }[];
  /** The day's focus by Life Path number: keys 1–9, 11, 22, 33. */
  lifePath: Record<number, { focus: string; affirmation: string }>;
  steps: { title: string; text: string }[];   // 7
  prompts: string[];                           // 12
  do: string[]; avoid: string[];
  /** The bot's 12.12 morning note. */
  bot: { title: string; intro: string; lifePath: (n: number) => string; ritualTitle: string; ritual: string[]; button: string };
}
