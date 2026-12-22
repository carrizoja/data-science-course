import { defaultLocale, locales, type Locale } from "./locale";

/** Route parameters that generate a page once per language. English has no prefix. */
export const localePages = locales.map((locale) => ({
  params: { locale: locale === defaultLocale ? undefined : locale },
  props: { locale: locale as Locale },
}));
