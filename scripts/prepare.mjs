import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

if (!existsSync(".git")) {
  console.log("Skipping Husky setup because this directory is not a Git repository.");
  process.exit(0);
}

const result = spawnSync("npm", ["exec", "--", "husky"], {
  stdio: "inherit",
  shell: true,
});

if (result.error) {
  console.error("Husky setup failed:", result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 0);
