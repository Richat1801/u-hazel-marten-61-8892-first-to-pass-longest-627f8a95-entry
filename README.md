# Longest Palindromic Substring — Manacher on raw bytes, no markers

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/Richat1801/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95-entry/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/Richat1801/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95-entry/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

Entry for the [First to Pass: Longest Palindromic Substring](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
bounty on make.fun: for each input line, print the length of its longest
palindromic substring. First entry to pass every hidden test wins.

## Approach

- **Manacher's algorithm, split by parity.** Odd-centre and even-centre
  radii live in two `Int32Array`s computed directly on the line's bytes.
  The classic interleaved form needs separator/sentinel characters
  (often `^`, `#`, `$`) — but printable ASCII input may contain those
  exact bytes, which corrupts the radii. Two passes need no markers
  and stay linear: a 5,000-char line of one repeated character costs
  ~5,000 steps instead of ~12.5 million centre expansions.
- **Bytes, not characters.** Input is printable ASCII and comparison
  is exact — case, spaces and punctuation all count (`Abba` → 2,
  ` aba ` → 5). Working on the raw buffer means nothing is trimmed,
  folded or dropped, and there is no per-line string allocation.
- **Line handling.** The file is read once and scanned for LF bytes.
  Empty lines answer 0; the empty piece after the final LF is not a
  line and gets no answer. Radius buffers are reused across lines and
  grown only when a longer line appears. A whole-line palindrome
  short-circuits the second pass.
- **One write.** Answers accumulate into a single string written once
  to `/output/<id>.out` (via `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`
  when the local grader sets them).

## Verification

- Both public examples (`ex-brief`, `p1-practice`) byte-identical to
  the kit reference outputs.
- 3,500 fuzz lines (small alphabets, spaces, `^#$` symbols, mixed
  case, planted palindromes with mutations) checked against a
  brute-force substring reference: 0 mismatches.
- Worst-case shape (15 lines of 5,000 chars incl. all-same-char and
  alternating, plus 20,000 short lines) runs in ~0.2 s locally,
  Node startup included — well inside the 3–5 s per-test caps.

## Run

Node 22, no dependencies: `node main.ts` with the test file in
`/input/` (or `MAKEFUN_INPUT_DIR` set).
