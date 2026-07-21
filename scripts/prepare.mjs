import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

if (!existsSync(".git")) {
  console.log("Skipping Husky setup because this directory is not a Git repository.");
  process.exit(0);
}

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const result = spawnSync(npmCommand, ["exec", "--", "husky"], {
  stdio: "inherit",
});

process.exit(result.status ?? 1);
