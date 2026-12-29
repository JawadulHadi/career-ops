#!/usr/bin/env node
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const candidates = process.platform === "win32" ? ["python", "py"] : ["python3", "python"];
let last = null;

for (const cmd of candidates) {
  const r = spawnSync(cmd, ["-m", "tools.cli", ...args], { stdio: "inherit" });
  if (!r.error) process.exit(r.status ?? 0);
  last = r;
}

console.error("Python 3.10+ is required to run career-ops tools.");
if (last?.error) console.error(String(last.error));
process.exit(1);
