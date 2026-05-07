import path from "path";

/**
 * Normalize an absolute path for biome:
 * - Convert backslashes (Windows) to forward slashes
 * - Escape [ ] which biome's glob parser treats as character-class syntax,
 *   causing "file not found" errors for paths like [brandId]
 */
function toBiomePath(filePath) {
  return filePath.split(path.sep).join("/").replace(/\[/g, "\\[").replace(/\]/g, "\\]");
}

export default {
  "*.{js,jsx,ts,tsx}": (filenames) => {
    const biomeArgs = filenames.map(toBiomePath).map((f) => `"${f}"`).join(" ");
    const eslintArgs = filenames.map((f) => `"${f}"`).join(" ");
    return [
      `biome check --write --no-errors-on-unmatched ${biomeArgs}`,
      `pnpm exec eslint --no-warn-ignored --max-warnings=0 ${eslintArgs}`,
    ];
  },
  "*.{json,md,css}": (filenames) => {
    const biomeArgs = filenames.map(toBiomePath).map((f) => `"${f}"`).join(" ");
    return [`biome check --write --no-errors-on-unmatched ${biomeArgs}`];
  },
};