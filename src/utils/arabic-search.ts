/**
 * Forgiving Arabic text search for the assistant's FAQ. Spelling variants people
 * type every day (أ/إ/آ/ا, ة/ه, ى/ي, diacritics, Arabic-Indic digits) all match.
 */

const DIACRITICS = /[ً-ٰٟۖ-ۭ]/g;
const TATWEEL = /ـ/g;
const ARABIC_INDIC_DIGITS = /[٠-٩]/g;
const PERSIAN_DIGITS = /[۰-۹]/g;
const PUNCTUATION = /[^\p{L}\p{N}\s]/gu;

/** Question words and connectors that say nothing about the topic. */
const STOP_WORDS = new Set(
  [
    'ما', 'ماذا', 'هل', 'كيف', 'كم', 'متي', 'لماذا', 'اين', 'اي', 'هو', 'هي', 'في', 'من', 'الي',
    'علي', 'عن', 'مع', 'او', 'ام', 'ثم', 'لا', 'نعم', 'ان', 'انا', 'لي', 'هذا', 'هذه', 'ذلك',
    'التي', 'الذي', 'بين', 'كل', 'عند', 'شنو', 'شو', 'ايش', 'وش', 'بكم', 'افضل', 'احسن',
  ].map(normalizeArabic),
);

/** Single-letter prefixes that attach to Arabic words: و (and), ب (with), ل (for), ف (so), ك (like). */
const CLITIC_PREFIXES = ['و', 'ب', 'ل', 'ف', 'ك'];

/** Lowercase, unify letter variants and digits, and drop diacritics and punctuation. */
export function normalizeArabic(text: string): string {
  return text
    .replace(DIACRITICS, '')
    .replace(TATWEEL, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(ARABIC_INDIC_DIGITS, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(PERSIAN_DIGITS, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(PUNCTUATION, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The forms of one search word worth looking for: as typed, without a leading
 * و/ب/ل/ف/ك, without "ال", and without a plural or feminine ending (ات/ين/ون/ه),
 * so "بالبطاريات" also finds "بطارية".
 */
function wordForms(word: string): string[] {
  const forms = new Set([word]);
  for (const prefix of CLITIC_PREFIXES) {
    if (word.startsWith(prefix) && word.length > 4) forms.add(word.slice(1));
  }
  for (const form of [...forms]) {
    if (form.startsWith('ال') && form.length > 4) forms.add(form.slice(2));
  }
  for (const form of [...forms]) {
    for (const suffix of ['ات', 'ين', 'ون', 'ه']) {
      if (form.endsWith(suffix) && form.length - suffix.length >= 3) forms.add(form.slice(0, -suffix.length));
    }
  }
  return [...forms];
}

/** Meaningful search words in the query, already normalized. */
export function searchTerms(query: string): string[] {
  return normalizeArabic(query)
    .split(' ')
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));
}

export type SearchField = {
  text: string;
  /** How much a match in this field counts (e.g. the question weighs more than the answer). */
  weight: number;
};

/**
 * Scores how well the fields match the query terms. Returns 0 when any term is
 * missing from every field, so results always contain everything that was typed.
 */
export function scoreMatch(terms: string[], fields: SearchField[]): number {
  if (terms.length === 0) return 0;
  const normalized = fields.map((field) => ({ text: normalizeArabic(field.text), weight: field.weight }));

  let total = 0;
  for (const term of terms) {
    const forms = wordForms(term);
    let best = 0;
    for (const field of normalized) {
      if (forms.some((form) => field.text.includes(form))) best = Math.max(best, field.weight);
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}
