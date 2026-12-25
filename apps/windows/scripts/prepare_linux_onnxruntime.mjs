import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { prepareNuGetFiles } from "./onnxruntime_nuget.mjs";

if (process.platform !== "linux" || !["x64", "arm64"].includes(process.arch)) {
  throw new Error(`Unsupported Linux ONNX Runtime host: ${process.platform}/${process.arch}`);
}

const arm64 = process.arch === "arm64";
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(projectRoot, "src-tauri", "resources", "onnxruntime");
const cache = process.env.VISUALTEX_ORT_CACHE ?? join(process.env.HOME ?? "/tmp", ".cache", "visualtex", "onnxruntime");

await prepareNuGetFiles({
  out,
  cache,
  packages: [{
    id: "microsoft.ml.onnxruntime",
    version: "1.24.4",
    size: 125_194_303,
    sha256: "4b978d5065b85e7004b6c6f60ca494bd978fbe6836cbf0a0b52d82b61ab99638",
    files: [{
      entry: `runtimes/linux-${arm64 ? "arm64" : "x64"}/native/libonnxruntime.so`,
      name: "libonnxruntime.so",
      size: arm64 ? 18_625_376 : 22_159_232,
      sha256: arm64
        ? "52b2a0e75e79468404284fec38ad5ee1a7a996232274f5e1b84f3e793fb07554"
        : "d132535d051344ff5c64c9c200004150559049a81ed330eb4422c1962fb6b7e4",
    }],
  }],
});
