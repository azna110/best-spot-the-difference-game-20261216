// Twin Harbors hand-in program: copies the static game and its screenshots
// into the output directory and writes the dossier the judge reads, using
// the kit library in vendor/ exactly as the rules describe.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoDir, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);

// The hand-in is deterministic: the same repository always writes the same
// bytes, so the grader's two runs agree.
console.log(
  "Twin Harbors handed in: game/, screenshots/ and dossier.json (" +
    dossier.length + " bytes) written to " + outputDir,
);
