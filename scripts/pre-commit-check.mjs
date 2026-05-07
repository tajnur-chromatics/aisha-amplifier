#!/usr/bin/env node

import { execSync } from "node:child_process";

// Replicates the pre-commit checks on staged files with clean output
// Usage:
//   node scripts/pre-commit-check.mjs          # check only
//   node scripts/pre-commit-check.mjs --fix    # auto-fix and re-stage

import { logger } from "./logger.mjs";

const fix = process.argv.includes("--fix");

const staged = execSync("git diff --cached --name-only --diff-filter=ACMR", { encoding: "utf-8" }).trim();

if (!staged) {
  logger.info("No staged files found.");
  process.exit(0);
}

const files = staged.split("\n");
const biomeFiles = files.filter((f) => /\.(js|jsx|ts|tsx|json|md|css)$/.test(f));
const jsFiles = files.filter((f) => /\.(js|jsx|ts|tsx)$/.test(f));

logger.title("Staged files");
logger.dim(staged);
logger.empty();

let failed = false;

function run(label, command) {
  logger.step(`Running ${label}...`);
  try {
    execSync(command, { stdio: "inherit" });
    logger.success(`${label} passed.`);
  } catch {
    logger.error(`${label} failed.`);
    failed = true;
  }
}

function quote(f) {
  return `"${f}"`;
}

if (biomeFiles.length > 0) {
  const args = biomeFiles.map(quote).join(" ");
  if (fix) {
    run("Biome fix", `pnpm biome check --write --no-errors-on-unmatched ${args}`);
  } else {
    run("Biome check", `pnpm biome check --no-errors-on-unmatched ${args}`);
  }
}

if (jsFiles.length > 0) {
  const args = jsFiles.map(quote).join(" ");
  if (fix) {
    run("ESLint fix (--max-warnings=0)", `pnpm eslint --no-warn-ignored --max-warnings=0 --fix ${args}`);
  } else {
    run("ESLint (--max-warnings=0)", `pnpm eslint --no-warn-ignored --max-warnings=0 ${args}`);
  }
}

if (fix && files.length > 0) {
  logger.title("Re-staging fixed files");
  execSync(`git add ${files.map(quote).join(" ")}`, { stdio: "inherit" });
  logger.success("Files re-staged.");
}

if (failed) {
  logger.empty();
  logger.error("Pre-commit checks failed. Please fix the errors above.");
  process.exit(1);
}

logger.empty();
logger.success("All pre-commit checks passed!");
