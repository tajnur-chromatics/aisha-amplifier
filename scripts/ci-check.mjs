#!/usr/bin/env node

import { execSync } from "node:child_process";

// Replicates CI checks locally on changed files (compared to base branch)
// Usage:
//   node scripts/ci-check.mjs [base-branch]   (defaults to "main")

import { logger } from "./logger.mjs";

const baseBranch = process.argv[2] || "main";
const mergeBase = execSync(`git merge-base ${baseBranch} HEAD`, { encoding: "utf-8" }).trim();
const changed = execSync(`git diff --name-only --diff-filter=ACMR ${mergeBase} HEAD`, { encoding: "utf-8" }).trim();

if (!changed) {
  logger.info(`No changed files found against ${baseBranch}.`);
  process.exit(0);
}

const files = changed.split("\n");
const biomeFiles = files.filter((f) => /\.(js|jsx|ts|tsx|json|md|css)$/.test(f));
const jsFiles = files.filter((f) => /\.(js|jsx|ts|tsx)$/.test(f));

logger.title(`Changed files against ${baseBranch}`);
logger.dim(changed);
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

const isFixMode = process.argv.includes('--fix');

if (biomeFiles.length > 0) {
  const biomeCommand = isFixMode 
    ? `pnpm biome check --write --no-errors-on-unmatched ${biomeFiles.map(quote).join(" ")}`
    : `pnpm biome check --no-errors-on-unmatched ${biomeFiles.map(quote).join(" ")}`;
  run("Biome check", biomeCommand);
}

if (jsFiles.length > 0) {
  run("ESLint (--max-warnings=0)", `pnpm eslint --max-warnings=0 ${jsFiles.map(quote).join(" ")}`);
}

if (jsFiles.length > 0) {
  logger.title("TypeScript typecheck");
  logger.step("Running tsc...");
  try {
    const output = execSync("pnpm tsc --noEmit 2>&1", { encoding: "utf-8", shell: true });
    if (output.trim()) {
      const changedPattern = jsFiles.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
      const regex = new RegExp(`^(${changedPattern})`, "m");
      const relevant = output
        .split("\n")
        .filter((line) => regex.test(line))
        .join("\n");
      if (relevant) {
        logger.error("Type errors in changed files:");
        logger.dim(relevant);
        failed = true;
      } else {
        logger.skip("Type errors exist in other files but not in changed files. Skipping.");
      }
    } else {
      logger.success("No type errors found.");
    }
  } catch (e) {
    const output = e.stdout || "";
    const changedPattern = jsFiles.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    const regex = new RegExp(`^(${changedPattern})`, "m");
    const relevant = output
      .split("\n")
      .filter((line) => regex.test(line))
      .join("\n");
    if (relevant) {
      logger.error("Type errors in changed files:");
      logger.dim(relevant);
      failed = true;
    } else {
      logger.skip("Type errors exist in other files but not in changed files. Skipping.");
    }
  }
}

if (failed) {
  logger.empty();
  logger.error("CI checks failed. Please fix the errors above.");
  process.exit(1);
}

logger.empty();
logger.success("All CI checks passed!");
