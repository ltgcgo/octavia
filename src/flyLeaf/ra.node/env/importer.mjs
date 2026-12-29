// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** @typedef {{
	"node:child_process": typeof import("node:child_process"),
	"node:fs": typeof import("node:fs"),
	"node:module": typeof import("node:module"),
	"node:os": typeof import("node:os"),
	"node:path": typeof import("node:path"),
	"node:process": typeof import("node:process"),
	"node:stream": typeof import("node:stream"),
	"node:timers": typeof import("node:timers"),
	"node:tty": typeof import("node:tty"),
	"node:url": typeof import("node:url"),
	"node:util": typeof import("node:util")
}} NodeModulesMap */

/** Make Porffor happy.
* @template {keyof NodeModulesMap} T
* @param {T} specifier
* @returns {Promise<NodeModulesMap[T]|undefined>} */
const importStatic = async function (specifier) {
	switch (specifier) {
		case "node:child_process": {
			return await import("node:child_process");
		};
		case "node:fs": {
			return await import("node:fs");
		};
		case "node:module": {
			return await import("node:module");
		};
		case "node:os": {
			return await import("node:os");
		};
		case "node:path": {
			return await import("node:path");
		};
		case "node:process": {
			return await import("node:process");
		};
		case "node:stream": {
			return await import("node:stream");
		};
		case "node:timers": {
			return await import("node:timers");
		};
		case "node:tty": {
			return await import("node:tty");
		};
		case "node:url": {
			return await import("node:url");
		};
		case "node:util": {
			return await import("node:util");
		};
		default: {
			return await import(specifier);
		};
	};
};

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
		const module = await importStatic(specifier);
		if (module.default) return module.default
		else return module;
	} catch (err) {
		//console.error(`Error in importing module: "${specifier}"`);
		//console.error(err);
	};
	try {
		if (typeof self.require === "function") {
			return require(specifier);
		};
	} catch (err) {};
	const reducedSpecifier = specifier.replace("node:", "");
	if (self[reducedSpecifier] != null) return self[reducedSpecifier];
	//throw(new RangeError(`No supported resolver has been found for the internal module "${specifier}".`));
};