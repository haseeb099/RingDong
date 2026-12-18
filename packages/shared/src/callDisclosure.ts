import { isRuntimeLocale, type RuntimeLocale } from "./locales";

/** Phone and browser calls keep a recording. The spoken disclosure follows this. */
export const LIVE_CALLS_RECORDED = true;

export const CALL_DISCLOSURE_MAX_LENGTH = 400;

type DisclosureLine = { withRecording: string; withoutRecording: string };

// The line a call opens with when the business hasn't written its own.
// Recording is on for every call today, so the longer line is the one callers hear.
const disclosures: Record<RuntimeLocale, DisclosureLine> = {
  en: {
    withRecording: "You're speaking with an AI assistant, and this call may be recorded.",
    withoutRecording: "You're speaking with an AI assistant.",
  },
  fr: {
    withRecording: "Vous parlez à un assistant d'intelligence artificielle, et cet appel peut être enregistré.",
    withoutRecording: "Vous parlez à un assistant d'intelligence artificielle.",
  },
  es: {
    withRecording: "Está hablando con un asistente de inteligencia artificial, y esta llamada puede grabarse.",
    withoutRecording: "Está hablando con un asistente de inteligencia artificial.",
  },
  sr: {
    withRecording: "Razgovarate sa AI asistentom, i ovaj poziv se može snimati.",
    withoutRecording: "Razgovarate sa AI asistentom.",
  },
  de: {
    withRecording: "Sie sprechen mit einem KI-Assistenten, und dieses Gespräch kann aufgezeichnet werden.",
    withoutRecording: "Sie sprechen mit einem KI-Assistenten.",
  },
  pt: {
    withRecording: "Você está falando com um assistente de inteligência artificial, e esta chamada pode ser gravada.",
    withoutRecording: "Você está falando com um assistente de inteligência artificial.",
  },
  it: {
    withRecording: "Sta parlando con un assistente di intelligenza artificiale, e questa chiamata può essere registrata.",
    withoutRecording: "Sta parlando con un assistente di intelligenza artificiale.",
  },
  nl: {
    withRecording: "U spreekt met een AI-assistent, en dit gesprek kan worden opgenomen.",
    withoutRecording: "U spreekt met een AI-assistent.",
  },
  pl: {
    withRecording: "Rozmawia Pan lub Pani z asystentem AI, a ta rozmowa może być nagrywana.",
    withoutRecording: "Rozmawia Pan lub Pani z asystentem AI.",
  },
  tr: {
    withRecording: "Bir yapay zeka asistanıyla konuşuyorsunuz ve bu görüşme kaydedilebilir.",
    withoutRecording: "Bir yapay zeka asistanıyla konuşuyorsunuz.",
  },
  vi: {
    withRecording: "Quý khách đang nói chuyện với trợ lý trí tuệ nhân tạo, và cuộc gọi này có thể được ghi âm.",
    withoutRecording: "Quý khách đang nói chuyện với trợ lý trí tuệ nhân tạo.",
  },
  tl: {
    withRecording: "Kausap ninyo ang isang AI assistant, at maaaring i-record ang tawag na ito.",
    withoutRecording: "Kausap ninyo ang isang AI assistant.",
  },
  sv: {
    withRecording: "Du pratar med en AI-assistent, och det här samtalet kan spelas in.",
    withoutRecording: "Du pratar med en AI-assistent.",
  },
  ru: {
    withRecording: "Вы говорите с ИИ-ассистентом, и этот звонок может быть записан.",
    withoutRecording: "Вы говорите с ИИ-ассистентом.",
  },
  uk: {
    withRecording: "Ви розмовляєте з ШІ-асистентом, і цей дзвінок може бути записаний.",
    withoutRecording: "Ви розмовляєте з ШІ-асистентом.",
  },
};

/** The disclosure a business hears until it writes its own, in the language the call opens in. */
export function defaultCallDisclosure(locale: RuntimeLocale = "en", options: { recording: boolean }): string {
  const line = disclosures[locale];
  return options.recording ? line.withRecording : line.withoutRecording;
}

export type CallDisclosureSettings = {
  /** Absent on a snapshot from before this setting existed, which still discloses. */
  enabled?: boolean;
  /** The business's own wording. Blank uses {@link defaultCallDisclosure}. */
  text?: string | null;
};

/**
 * What the caller hears first: the disclosure, then the greeting.
 * Turned off only when the business set `enabled` to false. A snapshot that
 * predates the setting still discloses, and a blank wording uses the default
 * for the call's language. The recording sentence is in that default only
 * when calls are recorded.
 */
export function spokenCallOpening(input: {
  greeting: string;
  locale?: string | null;
  disclosure?: CallDisclosureSettings | null;
  recording: boolean;
}): string {
  const greeting = input.greeting.trim();
  if (input.disclosure?.enabled === false) return greeting;
  const custom = input.disclosure?.text?.trim();
  const locale = isRuntimeLocale(input.locale) ? input.locale : "en";
  const line = custom || defaultCallDisclosure(locale, { recording: input.recording });
  return greeting ? `${line} ${greeting}` : line;
}

type SpokenSnapshot = {
  greeting: string;
  defaultLocale?: string | null;
  callDisclosure?: CallDisclosureSettings | null;
};

/**
 * The snapshot a live session is accepted with. The system prompt quotes
 * `greeting` as the words to say when the call starts, and the worker's
 * greeting command repeats those same words. Both have to be the disclosure
 * plus the business greeting, or the model can open with only one of them.
 */
export function snapshotWithSpokenOpening<T extends SpokenSnapshot>(snapshot: T, recording = LIVE_CALLS_RECORDED): T {
  const locale = snapshot.defaultLocale;
  return {
    ...snapshot,
    greeting: spokenCallOpening({
      greeting: snapshot.greeting,
      ...(locale !== undefined ? { locale } : {}),
      ...(snapshot.callDisclosure ? { disclosure: snapshot.callDisclosure } : {}),
      recording,
    }),
  };
}
