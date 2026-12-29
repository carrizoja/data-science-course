export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Course text. English is always present, and Spanish may be missing until it is translated. */
export type Localized = { en: string; es?: string | undefined };

export function pick(text: Localized, locale: Locale): string {
  return text[locale] ?? text.en;
}

/** Folder of the site within its address, without a slash at the end. Empty when the site is at the top level. */
const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Turns a path such as `/course/` into a link, with the site's folder and the language prefix. English has no prefix. */
export function localePath(locale: Locale, path: string): string {
  return locale === defaultLocale ? `${base}${path}` : `${base}/${locale}${path}`;
}

/** Returns the address of the same page in another language. */
export function switchLocale(pathname: string, target: Locale): string {
  return localePath(target, pathname.replace(/^\/es(?=\/)/, ""));
}
