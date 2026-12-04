// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

const Deno = self.Deno ?? self.Ende;

export * from "../../ra.deno/process/index.mjs";

export const spawnAndAwaitSync = Deno.spawnAndAwaitSync;

// Polyfill not yet implemented.
export const run = Deno.run ?? function run() {
	throw(new Error(`Not yet implemented.`));
};