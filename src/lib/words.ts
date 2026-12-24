const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

/** A count in words up to twenty, then in figures, so a sentence stays true as the site grows. */
export const inWords = (n: number) => WORDS[n] ?? String(n);

export const capitalized = (t: string) => t[0].toUpperCase() + t.slice(1);
