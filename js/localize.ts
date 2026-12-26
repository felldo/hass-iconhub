import de from "./translations/de.json";
import en from "./translations/en.json";

// To add a language, copy translations/en.json and list the file here.
// Texts missing in a language are shown in English.
const LANGUAGES: Record<string, unknown> = { de, en };

const lookup = (language: string, key: string): string | undefined =>
  key.split(".").reduce((node: any, part) => node?.[part], LANGUAGES[language]);

const text = (hass, key: string): string => {
  const language: string = hass?.locale?.language ?? "en";
  return (
    lookup(language, key) ??
    lookup(language.split("-")[0], key) ?? // E.g. "es" for "es-419"
    lookup("en", key) ??
    key
  );
};

// Text in the user's language, with {name} replaced by values.name
export const localize = (
  hass,
  key: string,
  values: Record<string, unknown> = {}
): string =>
  text(hass, key).replace(/{(\w+)}/g, (match, name) =>
    String(values[name] ?? match)
  );

// The same for values that are templates, e.g. a link inside of a sentence
export const localizeTemplate = (
  hass,
  key: string,
  values: Record<string, unknown>
): unknown[] =>
  // Splitting by a group: every other part is the name of a value
  text(hass, key)
    .split(/{(\w+)}/)
    .map((part, i) => (i % 2 ? values[part] : part));
