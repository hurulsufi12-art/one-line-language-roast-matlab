// One-Line Language Roast entry.
// Writes one roast line (<=160 chars, UTF-8) to /output/entry.txt.
// Stdlib only: no network, no environment reads, no external files.
import { mkdirSync, writeFileSync } from "node:fs";

const ROAST =
  "MATLAB charges you two thousand dollars to tell you your matrix is the wrong shape.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ROAST, "utf8");
