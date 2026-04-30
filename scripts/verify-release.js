import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const requiredFiles = [
  "docs/parity-matrix.md",
  "docs/architecture-invariants.md",
  "docs/policy-spec.md",
  "tests/policy.test.js",
  "tests/integration.test.js",
  "tests/diversity/diversity.test.js",
];

for (const file of requiredFiles) {
  if (!existsSync(file)) {
    console.error(`Missing required file: ${file}`);
    process.exit(1);
  }
}

const evidenceDir = ".sisyphus/evidence";
if (!existsSync(evidenceDir)) {
  console.error("Missing evidence directory");
  process.exit(1);
}

const requiredEvidence = [
  "task-1-parity-lock.txt",
  "task-2-policy-determinism.txt",
  "task-3-registry-ingestion.txt",
];

for (const file of requiredEvidence) {
  if (!existsSync(`${evidenceDir}/${file}`)) {
    console.error(`Missing required evidence: ${file}`);
    process.exit(1);
  }
}

const artifacts = readdirSync(evidenceDir).filter((f) => f.endsWith(".txt"));
if (artifacts.length < requiredEvidence.length) {
  console.error("Insufficient evidence artifacts");
  process.exit(1);
}

const index = {
  generatedAt: new Date().toISOString(),
  requiredFiles,
  requiredEvidence,
  evidenceArtifacts: artifacts,
};

mkdirSync(evidenceDir, { recursive: true });
writeFileSync(`${evidenceDir}/index.json`, JSON.stringify(index, null, 2));

const parsed = JSON.parse(readFileSync(`${evidenceDir}/index.json`, "utf8"));
if (!Array.isArray(parsed.requiredFiles) || !Array.isArray(parsed.evidenceArtifacts)) {
  console.error("Invalid evidence index shape");
  process.exit(1);
}

console.log("release verification passed");
