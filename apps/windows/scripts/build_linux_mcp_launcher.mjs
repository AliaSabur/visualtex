import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

if (process.platform !== "linux" || !["x64", "arm64"].includes(process.arch)) {
  throw new Error(`Unsupported Linux MCP launcher host: ${process.platform}/${process.arch}`);
}

const manifest = resolve("mcp-launcher", "Cargo.toml");
const result = spawnSync("cargo", ["build", "--release", "--locked", "--manifest-path", manifest], {
  stdio: "inherit",
  shell: false,
});
if (result.error) throw result.error;
if (result.status !== 0) throw new Error(`visualtex-mcp build failed with ${result.status}`);

const targetDir = process.env.CARGO_TARGET_DIR ? resolve(process.env.CARGO_TARGET_DIR) : resolve("mcp-launcher", "target");
const built = resolve(targetDir, "release", "visualtex-mcp");
const triple = process.arch === "arm64" ? "aarch64-unknown-linux-gnu" : "x86_64-unknown-linux-gnu";
const binaries = resolve("src-tauri", "binaries");
mkdirSync(binaries, { recursive: true });
const staged = resolve(binaries, `visualtex-mcp-${triple}`);
copyFileSync(built, staged);
console.log(`visualtex-mcp sidecar: ${staged} (${statSync(staged).size} bytes)`);
