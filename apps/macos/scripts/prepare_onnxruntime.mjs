// Puts Microsoft's ONNX Runtime for the current macOS architecture into
// src-tauri/resources/onnxruntime/libonnxruntime.dylib for the local OCR engine
// (apps/shared/visualtex-ocr, loaded at run time from Contents/Frameworks).
// Source: NuGet Microsoft.ML.OnnxRuntime 1.24.4 for arm64 and 1.23.2 for Intel; 1.24 removed the Intel macOS
// runtime. api.nuget.org is used because its package and extracted library can both be pinned by SHA-256.
// HTTPS_PROXY is honoured through curl; the package is cached (VISUALTEX_ORT_CACHE, else
// ~/Library/Caches/VisualTeXBuildCache/onnxruntime, else the temp folder). tauri.macos.conf.json copies the dylib into
// Contents/Frameworks, where codesign signs it with the app.
//   node scripts/prepare_onnxruntime.mjs [--out <folder>] [--cache <folder>]
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { prepareNuGetFiles } from "./onnxruntime_nuget.mjs";

const PACKAGES = [
  ...(process.arch === "x64" ? [{
    id: "microsoft.ml.onnxruntime",
    version: "1.23.2",
    size: 123_371_574,
    sha256: "25fe172f7fcdf34f2b5b02c8b997f6b88abc282956849d4af4335af23d0c4e4a",
    files: [{
      entry: "runtimes/osx-x64/native/libonnxruntime.dylib",
      name: "libonnxruntime.dylib",
      size: 39_742_608,
      sha256: "8c9c78de65ea3786f987c0d980e9c1b13a3a5fbc6b3e2965ba05b450e6e4c054",
    }],
  }] : []),
  ...(process.arch === "arm64" ? [{
    id: "microsoft.ml.onnxruntime",
    version: "1.24.4",
    size: 125_194_303,
    sha256: "4b978d5065b85e7004b6c6f60ca494bd978fbe6836cbf0a0b52d82b61ab99638",
    files: [
      {
        entry: "runtimes/osx-arm64/native/libonnxruntime.dylib",
        name: "libonnxruntime.dylib",
        size: 35_451_632,
        sha256: "0db33e160224e480c17932799d1dfaea59853b8e722b57bf61932c87e03586f0",
      },
    ],
  }] : []),
];

function option(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(option("--out") ?? join(projectRoot, "src-tauri", "resources", "onnxruntime"));
const cache = option("--cache") ?? process.env.VISUALTEX_ORT_CACHE ??
  (process.platform === "darwin" ? join(homedir(), "Library", "Caches", "VisualTeXBuildCache", "onnxruntime") : undefined);

await prepareNuGetFiles({ packages: PACKAGES, out, cache });
