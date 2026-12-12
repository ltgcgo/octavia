// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** @typedef {{
	"node:child_process": typeof import("node:child_process"),
	"node:fs": typeof import("node:fs"),
	"node:os": typeof import("node:os"),
	"node:path": typeof import("node:path"),
	"node:process": typeof import("node:process"),
	"node:stream": typeof import("node:stream"),
	"node:timers": typeof import("node:timers"),
	"node:tty": typeof import("node:tty"),
	"node:url": typeof import("node:url"),
	"node:util": typeof import("node:util")
}} NodeModulesMap */

/** Silent asynchronous import for tree-shaking friendliness.
* @template {keyof NodeModulesMap} T
* @param {T} specifier
* @returns {Promise<NodeModulesMap[T]|undefined>} */
export async function importNodeModule(specifier) {
	//console.debug(`Import: ${specifier}`);
	if (
		typeof specifier !== "string" ||
		specifier.indexOf("node:") < 0
	) {
		throw(new TypeError(`Node modules expected.`));
	};
	try {
		const module = await import(specifier);
		if (module.default) return module.default
		else return module;
	} catch (err) {};
	try {
		if (typeof self.require === "function") {
			return require(specifier);
		};
	} catch (err) {};
	const reducedSpecifier = specifier.replace("node:", "");
	if (self[reducedSpecifier] != null) return self[reducedSpecifier];
	//throw(new RangeError(`No supported resolver has been found for the internal module "${specifier}".`));
};