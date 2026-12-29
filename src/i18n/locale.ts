export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Course text. English is always present, and Spanish may be missing until it is translated. */
export type Localized = { en: string; es?: string | undefined };

export function pick(text: Localized, locale: Locale): string {
  return text[locale] ?? text.en;
}

/** Adds the language prefix to a path such as `/course/`. English has no prefix. */
export function localePath(locale: Locale, path: string): string {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

/** Returns the address of the same page in another language. */
export function switchLocale(pathname: string, target: Locale): string {
  return localePath(target, pathname.replace(/^\/es(?=\/)/, ""));
}
