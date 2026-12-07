import { franc } from "franc";
import { iso6393To1 } from "iso-639-3";

const MIN_LETTERS = 40;
const NATIVE_SCRIPT_SHARE = 0.3;

const LANGUAGE_VARIANTS: Record<string, string[]> = {
  ara: ["arb", "ary", "arz", "apc", "acm"],
  aym: ["ayr"],
  aze: ["azj"],
  ber: ["tzm", "kab", "shi"],
  eng: ["pcm", "sco"],
  est: ["ekk"],
  fas: ["pes"],
  fil: ["tgl"],
  grn: ["gug"],
  kon: ["kng"],
  lav: ["lvs"],
  mlg: ["plt"],
  mon: ["khk"],
  msa: ["zsm", "zlm", "ind"],
  nep: ["npi"],
  nor: ["nob", "nno"],
  prs: ["pes"],
  que: ["quy", "quz"],
  sqi: ["als"],
  swa: ["swh"],
  uzb: ["uzn"],
  zho: ["cmn", "yue"],
};

export function detectLanguage(text: string) {
  const letters = text.match(/\p{L}/gu) ?? [];

  if (letters.length < MIN_LETTERS) {
    return null;
  }

  const nativeLetters = letters.filter((letter) => !/\p{Script=Latin}/u.test(letter));
  const usesNativeScript = nativeLetters.length / letters.length >= NATIVE_SCRIPT_SHARE;
  const textToCheck = usesNativeScript ? text.replace(/\p{Script=Latin}+/gu, " ") : text;

  const language = franc(textToCheck, { minLength: 10 });
  return language === "und" ? null : language;
}

export function isOneOfLanguages(language: string, allowedLanguages: string[]) {
  if (allowedLanguages.length === 0) {
    return true;
  }

  return allowedLanguages.some((allowed) => allowed === language || LANGUAGE_VARIANTS[allowed]?.includes(language));
}

export function toTwoLetterCodes(languages: string[]) {
  const codes = languages.map((language) => iso6393To1[language]).filter((code): code is string => Boolean(code));
  return [...new Set(codes)];
}
