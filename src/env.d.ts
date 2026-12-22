declare namespace App {
  interface Locals {
    /** Language of the course text on the page. It differs from the page language when a module is not translated. */
    contentLocale?: import("./i18n").Locale;
  }
}
