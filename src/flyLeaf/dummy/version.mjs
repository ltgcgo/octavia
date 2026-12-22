// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** @import {} from "../loader/index.d.mts" */

{
	// Oh hey, Deno autocomplete without Deno!
	const Deno = self.Deno;
	console.debug(`--- Deno version ---`);
	console.debug(`API version: ${Deno?.version?.deno ?? "Not supplied"}`);
	console.debug(`Fly Leaf: ${Deno?.version?.flyLeaf ?? "Not loaded"}`);
	console.debug(`Backend: ${Deno?.version?.backend ?? "Not supplied"}`);
	console.debug(`Engine: ${Deno?.version?.engine ?? "Not supplied"}`);
	console.debug(`--- Build version ---`);
	console.debug(`CPU arch: ${Deno?.build?.arch ?? "Not supplied"} (${Deno?.build?.archNormal ?? "not supplied"})`);
	console.debug(`OS: ${Deno?.build?.os ?? "Not supplied"}`);
	console.debug(`Vendor: ${Deno?.build?.vendor ?? "Not supplied"}`);
	console.debug(`LLVM target: ${Deno?.build?.target ?? "Not supplied"}`);
	console.debug(`--- Execution context ---`);
	console.debug(`import.meta.main: ${typeof import.meta?.main === "boolean" ? (import.meta.main ? "Supported" : "Incorrectly supported"): "Not supported"}`);
	console.debug(`Parent process ID: ${Deno?.pid ?? "Not supplied"}`);
	console.debug(`Process ID: ${Deno?.ppid ?? "Not supplied"}`);
	console.debug(`Use colour: ${typeof Deno?.noColor === "boolean" ? (Deno.noColor ? "No" : "Yes") : "Not supplied"}`);
	console.debug(`Arguments: ${Deno?.args?.length > 0 ? "\"" + Deno?.args?.join("\" \"") + "\"" : "Not supplied"}`);
	console.debug(`Script location: ${Deno?.mainModule ?? "Not supplied"}`);
	Deno?.unrefTimer && Deno.unrefTimer(setTimeout(() => {
		console.debug("This line should NEVER be printed.");
	}, 2000));
};