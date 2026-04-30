import { readFileSync, existsSync } from "node:fs";

const required = [
  "docs/parity-matrix.md",
  "docs/architecture-invariants.md",
  "docs/policy-spec.md",
];

for (const file of required) {
  if (!existsSync(file)) {
    console.error(`Missing required doc: ${file}`);
    process.exit(1);
  }
}

const parity = readFileSync("docs/parity-matrix.md", "utf8");
for (const marker of ["| Area | Item | Status | Notes |", "## Out of Scope (V1)"]) {
  if (!parity.includes(marker)) {
    console.error(`Parity matrix missing marker: ${marker}`);
    process.exit(1);
  }
}

console.log("docs lint passed");
