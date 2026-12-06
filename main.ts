// One Emoji for the Market Today — make.fun entry (program/v1).
// Bounty: u-jackxyz72-one-emoji-for-the-market-today-e2dadcd7
// Gate: /output/entry.txt is UTF-8 text of 1-280 characters, not only
// white space. Judge: exactly one emoji and nothing else — the funniest,
// sharpest read on the market today (BTC $43,221 -4.1%, ETH $1,335.93
// -5.5% at 2026-12-06T00:18Z, CoinGecko): a grinding red bleed, not a
// crash.
//
// Three angles considered:
//  A) 🪦 tombstone — "RIP portfolio". Legible, but stock: fits any red
//     day and overstates a -4% grind as death.
//  B) 🫠 melting face — the portfolio, and the holder, slowly melting
//     through a red grind. Deadpan, meme-current, true today: prices
//     are melting, not crashing. PICKED.
//  C) 🩸 blood drop — bleeding. True, but literal gore reads less funny
//     than the melt and says nothing about the slow drip.
// Shrink pass: one glyph only, no words, no caption, no trailing
// newline — 4 bytes, the smallest a full-colour emoji gets.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = "🫠";

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

function graphemes(text: string): string[] {
  return [...segmenter.segment(text)].map((part) => part.segment);
}

// Gate + judge format: 1-280 characters, not only white space, and
// exactly one emoji grapheme with nothing else around it.
function validate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 280) {
    throw new Error(`entry must be 1-280 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  const parts = graphemes(text);
  if (parts.length !== 1) {
    throw new Error(
      `entry must be exactly one emoji grapheme, got ${parts.length}`,
    );
  }
  if (!/\p{Extended_Pictographic}/u.test(text)) {
    throw new Error("entry must be an emoji");
  }
  // One clean glyph: a single code point, so no ZWJ sequences, skin-tone
  // modifiers or variation selectors can smuggle a second picture in.
  if ([...text].length !== 1) {
    throw new Error("entry must be a single emoji code point");
  }
  if (/[\p{L}\p{N}\p{P}\p{S}\s]/u.test(text.replace(/\p{Extended_Pictographic}/gu, ""))) {
    throw new Error("entry must hold the emoji and nothing else");
  }
}

function selfTest(): void {
  const invalid = ["", "   ", "🫠🫠", "🫠 dip", "x", "🫠 ", "📉📉", "🫠!", "👨‍💻"];
  for (const bad of invalid) {
    let threw = false;
    try {
      validate(bad);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`selfTest: ${JSON.stringify(bad)} should fail`);
  }
  for (const good of ["📉", "🪦"]) validate(good);
}

selfTest();
validate(ENTRY);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const target = join(outputDir, "entry.txt");
writeFileSync(target, ENTRY, "utf8");

// Read it back: what lands on disk must be exactly the entry we wrote.
const written = readFileSync(target, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt does not match ENTRY");
}

console.log(ENTRY);
console.log(
  `chars=${[...ENTRY].length} graphemes=${graphemes(ENTRY).length} bytes=${Buffer.byteLength(ENTRY, "utf8")}`,
);
