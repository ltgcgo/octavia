"use strict";

// Barebones verification on runtimes without `--preload` or `--import`.

await import("../loadAsync/index.mjs");
await import("./version.mjs");