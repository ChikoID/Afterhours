import { describe, expect, it } from "vitest";
import { maskProfanity } from "../src/profanity.js";

describe("profanity masking", () => {
  it.each(["ANJING", "g0bl0k", "k.o.n.t.o.l", "b a n g s a t", "Jancuuuk",
    "F U C K", "sh1t", "b!tch", "fu\u200bck", "ｆｕｃｋ", "shít", "a.s.s.h.0.l.e"])(
    "masks %s without changing the surrounding text",
    (word) => expect(maskProfanity(`Hai, ${word}! 🌙`)).toBe(`Hai, ${"*".repeat(word.length)}! 🌙`),
  );

  it("leaves ordinary words and formatting intact", () => {
    const text = "Pass the classic cocktail.\nAngin malam dan anjungan 🌙.";
    expect(maskProfanity(text)).toBe(text);
  });
});
