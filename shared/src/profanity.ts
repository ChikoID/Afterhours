const words = [
  "anjing", "anjir", "anjay", "anjrit", "bangsat", "bajingan", "brengsek",
  "kontol", "memek", "ngentot", "entot", "jancok", "jancuk", "cuk", "asu",
  "goblok", "tolol", "bego", "kampret", "tai", "bacot", "keparat", "pepek",
  "perek", "lonte", "babi", "bangke", "monyet", "anjg", "anjng", "kntl", "mmk",
  "fuck", "fucker", "fucking", "motherfucker", "motherfucking",
  "shit", "bullshit", "shitty", "bitch", "bitches", "asshole", "dick",
  "dickhead", "cunt", "bastard", "whore", "slut", "pussy", "cock",
  "douchebag", "jackass", "dumbass", "dipshit", "faggot", "nigger", "nigga", "fuk",
];

const substitutions: Record<string, string> = {
  "0": "o", "1": "i", "2": "z", "3": "e", "4": "a", "5": "s",
  "6": "g", "7": "t", "8": "b", "9": "g", "@": "a", "$": "s",
  "!": "i", "¡": "i", "ı": "i", "а": "a", "е": "e", "і": "i",
  "о": "o", "р": "p", "с": "c", "х": "x", "ѕ": "s",
};

// Keep offsets in the original UTF-16 string so masking preserves its length.
export function maskProfanity(text: string): string {
  const units: { start: number; end: number; value: string; symbol: boolean }[] = [];
  let offset = 0;
  for (const grapheme of text.match(/\P{M}\p{M}*|\p{M}+/gu) ?? []) {
    const normalized = grapheme.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "");
    const value = substitutions[normalized] ?? normalized;
    units.push({
      start: offset, end: offset + grapheme.length, value,
      symbol: !/[\p{L}\p{N}]/u.test(normalized),
    });
    offset += grapheme.length;
  }

  let result = "", copied = 0;
  for (let i = 0; i < units.length; i++) {
    if (i && !units[i - 1].symbol) continue;
    let end = i;
    for (const word of words) {
      if (units[i].value !== word[0]) continue;
      let cursor = i + 1;
      for (let letter = 1; letter < word.length; letter++) {
        while (cursor < units.length && units[cursor].value !== word[letter] &&
          (units[cursor].symbol || units[cursor].value === word[letter - 1])) cursor++;
        if (units[cursor]?.value !== word[letter]) break;
        cursor++;
        if (letter === word.length - 1) {
          while (units[cursor]?.value === word[letter]) cursor++;
          if (!units[cursor] || units[cursor].symbol) end = Math.max(end, cursor);
        }
      }
    }
    if (end === i) continue;
    const start = units[i].start, stop = units[end - 1].end;
    result += text.slice(copied, start) + "*".repeat(stop - start);
    copied = stop;
    i = end - 1;
  }
  return result + text.slice(copied);
}
