// Crooked Six in the terminal. Same puzzle as the website on the same date.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const P = JSON.parse(readFileSync(new URL("./puzzles.json", import.meta.url)));
const SITE = "https://crooked-six.reedfeather.workers.dev/", START = Date.UTC(2026, 11, 21), N = 6;
const now = process.env.CROOKED_SIX_DATE ? new Date(process.env.CROOKED_SIX_DATE + "T12:00:00") : new Date();
const day = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - START) / 864e5), no = day + 1;
const [REG, GIV] = P[((day % P.length) + P.length) % P.length]; // ten years of puzzles, in the same order as the website
const dir = process.env.CROOKED_SIX_HOME || join(homedir(), ".crooked-six"), file = join(dir, "game.json");

let s;
try { s = JSON.parse(readFileSync(file)); } catch {}
if (s?.no !== no) s = { no, v: [...GIV].map(Number), f: Array(36).fill(0), checks: 0 };

const sees = (i, j) => i !== j && ((i / N | 0) === (j / N | 0) || i % N === j % N || REG[i] === REG[j]);
const clashes = () => s.v.flatMap((d, i) => d && s.v.some((e, j) => e === d && sees(i, j)) ? [i] : []);
const name = i => "ABCDEF"[i % N] + ((i / N | 0) + 1);
const solved = () => s.v.every(Boolean) && !clashes().length;
const say = [];

for (const a of process.argv.slice(2)) {
  if (a.toLowerCase() === "check") {
    if (!solved()) s.checks++;
    const c = clashes();
    say.push(c.length ? "These squares clash: " + c.map(name).join(", ") : "No clashes so far.");
    continue;
  }
  const m = /^([a-f])([1-6])=([0-6])$/i.exec(a);
  if (!m) { say.push(`I can't read "${a}". Try B3=5.`); continue; }
  const i = "abcdef".indexOf(m[1].toLowerCase()) + (m[2] - 1) * N, d = +m[3];
  if (solved()) say.push("Today's puzzle is already solved.");
  else if (GIV[i] !== "0") say.push(`${name(i)} was given at the start, so it can't change.`);
  else { s.v[i] = d; s.f[i] ||= d; }
}
try { mkdirSync(dir, { recursive: true }); writeFileSync(file, JSON.stringify(s)); }
catch (e) { say.push("Could not save progress: " + e.message); }

// Lines are drawn only where one shape ends and another begins.
const reg = (r, c) => r < 0 || c < 0 || r >= N || c >= N ? "x" : REG[r * N + c];
const JOIN = " ╵╷│╴┘┐┤╶└┌├─┴┬┼"; // bit 1 up, 2 down, 4 left, 8 right
const out = [`Crooked Six No. ${no}`, "", "     " + [..."ABCDEF"].join("   ")];
for (let r = 0; r <= N; r++) {
  let line = "   ";
  for (let c = 0; c <= N; c++) {
    const up = reg(r - 1, c - 1) !== reg(r - 1, c), down = reg(r, c - 1) !== reg(r, c);
    const left = reg(r - 1, c - 1) !== reg(r, c - 1), right = reg(r - 1, c) !== reg(r, c);
    line += JOIN[up + 2 * down + 4 * left + 8 * right];
    if (c < N) line += right ? "───" : "   ";
  }
  out.push(line.trimEnd());
  if (r === N) break;
  line = ` ${r + 1} `;
  for (let c = 0; c <= N; c++) {
    line += reg(r, c - 1) !== reg(r, c) ? "│" : " ";
    if (c < N) line += ` ${s.v[r * N + c] || "·"} `;
  }
  out.push(line);
}
out.push("", ...say);
if (solved()) {
  const fix = s.v.filter((d, i) => GIV[i] === "0" && s.f[i] !== d).length;
  const sq = s.v.map((d, i) => GIV[i] !== "0" ? "⬜" : s.f[i] === d ? "🟩" : "🟨");
  out.push("Solved! Your result to share:", "", `Crooked Six No. ${no}`,
    [fix ? fix + (fix > 1 ? " fixes" : " fix") : "no mistakes", s.checks && s.checks + (s.checks > 1 ? " checks" : " check")].filter(Boolean).join(", "));
  for (let r = 0; r < N; r++) out.push(sq.slice(r * N, r * N + N).join(""));
  out.push(SITE);
} else if (s.v.every(Boolean)) out.push("Full, but some numbers clash.");
else out.push("Every row, column and outlined shape holds 1 to 6. Make a move like B3=5.");
console.log(out.join("\n"));
