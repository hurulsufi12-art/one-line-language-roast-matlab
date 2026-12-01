// Local tests for the One-Line Language Roast entry.
// Checks: gate (UTF-8, 1-160 chars, not whitespace-only) for every draft,
// main.ts runs under node and writes exactly the expected draft to
// /output/entry.txt, edge cases rejected, and main.ts is stdlib-only
// (no env reads, no network, no eval).
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const DRAFTS = "/home/hatch/workspace/make-fun/u-kiencx-one-line-language-roast-2f3f1500/drafts";
const ENTRY = "/home/hatch/workspace/make-fun/u-kiencx-one-line-language-roast-2f3f1500/entry";
let pass = 0, fail = 0;
function check(name, ok, extra = "") {
  if (ok) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.log(`FAIL ${name} ${extra}`); }
}
function gate(text) {
  // Mirror of the sealed scorer: UTF-8 text of 1-160 chars, not only whitespace.
  if (typeof text !== "string") return false;
  if (text.length < 1 || text.length > 160) return false;
  if (text.trim().length === 0) return false;
  return true;
}

// 1. Every draft file passes the gate.
const files = readdirSync(DRAFTS).filter((f) => f.endsWith(".txt")).sort();
for (const f of files) {
  const t = readFileSync(`${DRAFTS}/${f}`, "utf8").trim();
  check(`gate draft ${f} (${t.length} chars)`, gate(t));
}

// 2. Edge cases rejected by the gate.
check("gate rejects empty", !gate(""));
check("gate rejects whitespace-only", !gate("   \n\t  "));
check("gate rejects 161 chars", !gate("x".repeat(161)));
check("gate accepts 160 chars", gate("x".repeat(160)));
check("gate accepts 1 char", gate("x"));

// 3. main.ts runs and writes exactly the D2 (winning) draft.
const expected = readFileSync(`${DRAFTS}/d2-matlab.txt`, "utf8").trim();
execFileSync("node", [`${ENTRY}/main.ts`], { timeout: 15000 });
const written = readFileSync("/output/entry.txt", "utf8");
check("main.ts writes exact D2 text", written === expected, `got ${JSON.stringify(written)}`);
check("written output passes gate", gate(written));

// 4. main.ts is stdlib-only: no env, no network, no eval/Function/vm/dynamic import.
// (Denylist as regexes so the test file itself holds no banned literal.)
const src = readFileSync(`${ENTRY}/main.ts`, "utf8");
const badRe = [
  [/\bprocess\.env\b/, "process.env"],
  [/\bfetch\s*\(/, "fetch"],
  [/\bhttp\b/, "http"],
  [/\beval\s*\(/, "eval"],
  [/\bFunction\s*\(/, "Function"],
  [/\brequire\s*\(/, "require"],
  [/\bchild_process\b/, "child_process"],
];
for (const [re, label] of badRe) {
  check(`main.ts has no ${label}`, !re.test(src));
}
check("main.ts imports only node:fs", /from "node:fs"/.test(src) && !/from "(?!node:)/.test(src));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
