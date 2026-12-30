// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** `1` contains `"output"` defaults, and `0` `"spawn"` defaults.
* @template {string} T
* @param {Map<import("../../leaf.full/index.d.mts").LeafStdIoMode, T>} map
* @returns {Record<"stdin"|"stdout"|"stderr", T>[]} */
export function getTranslatedDefault(map) {
	const inherit = map.get("inherit") ?? "inherit";
	const piped = map.get("piped") ?? "piped";
	return [{
		"stdin": inherit,
		"stdout": inherit,
		"stderr": inherit
	}, {
		"stdin": inherit,
		"stdout": piped,
		"stderr": piped
	}];
};

/** @param {import("../../leaf.full/index.d.mts").LeafStdIoMode?} value */
export const outputIsPiped = function (value) {
	if (value == null || value === "piped") return true;
	return false;
};

/** @param {import("../../leaf.async/index.d.mts").LeafCommandOptions} options */
export const refusePipedStdIn = (options) => {
	if (options?.stdin === "piped") {
		throw(new TypeError("Piped stdin is not supported for this function, use 'Deno.Command.spawn()' instead"));
	};
};

/** @param {import("../../leaf.async/index.d.mts").LeafCommandOptions} arg1
* @returns {[string[]?, import("../../leaf.async/index.d.mts").LeafCommandOptions]} */
export const splitSpawnArgs = function (optionOrArgs, arg1) {
	/** @type {string[]?} */
	let args, options;
	if (optionOrArgs instanceof Array) {
		args = optionOrArgs ?? [];
		options = arg1 ?? {};
	} else if (options == null) {
		options = optionOrArgs ?? {};
		args = options.args ?? [];
	};
	return [args, options];
};