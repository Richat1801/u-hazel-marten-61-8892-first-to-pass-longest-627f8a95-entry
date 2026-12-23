// Longest palindromic substring length, one answer per input line.
//
// Input contract (from the bounty rules): printable ASCII, every line
// ends in LF (the last one too), at most 5,000 chars per line, at most
// 20,000 lines / 1,000,000 bytes per test. Characters compare exactly:
// case, spaces and punctuation all count as written, so the program
// works on raw bytes and never trims, folds or drops anything. An
// empty line answers 0; nothing after the final LF is a line.
//
// Algorithm: Manacher's algorithm, run separately for odd and even
// centres directly on the line's bytes. The classic single-pass form
// interleaves a separator character and sentinels (often ^, # and $),
// but those bytes may occur in the input itself, which corrupts the
// radii. Keeping odd and even radii in two arrays needs no markers
// at all and stays linear: every comparison either extends the
// rightmost reach or closes a centre, so a 5,000-char line of one
// repeated character costs ~5,000 steps, not ~12.5 million.
//
// The whole file is read once, lines are located by scanning for LF
// bytes, and answers are accumulated into one string written once.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Radius buffers, reused across lines and grown only when a longer
// line shows up. d1[i] = number of odd palindromes centred at i
// (radius count, so the longest is 2*d1[i]-1 chars). d2[i] = radius
// of the longest even palindrome centred between i-1 and i (length
// 2*d2[i]).
let d1 = new Int32Array(1024);
let d2 = new Int32Array(1024);

function longestPalindrome(buf: Buffer, start: number, n: number): number {
  if (n < 2) return n; // empty line -> 0, single char -> 1
  if (n > d1.length) {
    d1 = new Int32Array(n);
    d2 = new Int32Array(n);
  }
  let best = 1;

  // Odd lengths. [l, r) is the span of the palindrome reaching
  // furthest right so far; centres inside it start from the mirrored
  // radius instead of expanding from scratch.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) {
      best = len;
      if (best === n) return n; // whole line; cannot do better
    }
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // Even lengths cannot beat an odd result that already reaches the
  // longest even length this line could hold.
  if (best >= (n % 2 ? n - 1 : n)) return best;

  // Even lengths, same idea with the centre between i-1 and i.
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    const len = 2 * k;
    if (len > best) {
      best = len;
      if (best === n) return n;
    }
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }
  return best;
}

const names = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
for (const name of names) {
  const data = readFileSync(join(inputDir, name));
  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      // LF: the line is [lineStart, i). A trailing LF ends the last
      // line; the empty piece after it is never visited because the
      // scan stops at the end of the buffer.
      answers.push(String(longestPalindrome(data, lineStart, i - lineStart)));
      lineStart = i + 1;
    }
  }
  // The rules promise a final LF, but if a file ever lacked one the
  // leftover bytes are still a line and still deserve an answer.
  if (lineStart < data.length) {
    answers.push(
      String(longestPalindrome(data, lineStart, data.length - lineStart)),
    );
  }
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(
    join(outputDir, name.slice(0, -3) + ".out"),
    answers.length ? answers.join("\n") + "\n" : "",
  );
}
