import { en, type Dictionary } from "./en";
import { es } from "./es";
import type { Locale } from "./locale";

export * from "./locale";
export type { Dictionary };

/** Interface text for each language. A missing Spanish entry is a type error. */
export const ui: Record<Locale, Dictionary> = { en, es };
