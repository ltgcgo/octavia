// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import { BannedImports, BannedImportsMore } from "../../common/class/matchers.mjs";
import { resolveSpecifier } from "../../common/method/module.mjs";
import { importNodeModule } from "../../ra.node/env/importer.mjs";

const NodeModule = await importNodeModule("node:module");
const NodeProcess = await importNodeModule("node:process");

const exemptPaths = /\/node_modules\/ws\/lib\/[\w\d_\-]+\.[cm]?js$/m;

/** @type {import("../../leaf.async/index.d.mts").LeafImportMap|undefined} */
let importMapObj = {};

await (async () => {
	if (!NodeModule) {
		console.error("Custom module resolution is not available. Skipping hook registration.");
		return;
	};
	if (typeof NodeModule.registerHooks !== "function") {
		console.error("Resolution hooks are not available. Skipping hook registration.");
		return;
	};
	// https://nodejs.org/docs/latest-v24.x/api/module.html#synchronous-resolvespecifier-context-nextresolve
	NodeModule.registerHooks({
		"resolve": (specifier, environment, fallback) => {
			//console.info(specifier);
			const result = resolveSpecifier(importMapObj, specifier);
			// The rejection mechanism needs to work without Belladonna as well. Fly Leaf should always use the `node:*` import scheme instead of bare imports.
			switch (specifier) {
				//case "node:buffer":
				case "node:child_process":
				//case "node:crypto":
				//case "node:events":
				case "node:fs":
				case "node:http":
				case "node:http2":
				case "node:https":
				case "node:module":
				case "node:net":
				case "node:os":
				case "node:path":
				case "node:process":
				case "node:querystring":
				case "node:stream":
				case "node:timers":
				case "node:tls":
				case "node:tty":
				case "node:url":
				case "node:util":
				//case "node:zlib":
				{
					break;
				};
				case "npm:ws":
				case "ws": {
					if (specifier.indexOf("npm:") === 0) {
						specifier = specifier.substring(4);
					};
					break;
				};
				default: {
					if (
						NodeProcess.env["VERGILIUS_ALLOW_NON_WEB"]?.length > 0 ||
						exemptPaths.test(environment?.parentURL?.replaceAll("\\", "/"))
					) {
						if (specifier.indexOf("npm:") === 0) {
							specifier = specifier.substring(4);
						};
					} else {
						if (
							(
								BannedImports.test(specifier) ||
								BannedImportsMore.test(specifier)
							) && !result
						) {
							const colonPos = specifier.indexOf(":");
							if (colonPos > -1) {
								throw(new TypeError(`Unsupported scheme "${specifier.substring(0, colonPos)}" for module "${specifier}". Supported schemes:\n - "data"\n - "file"\n - "jsr"`));
							} else {
								throw(new TypeError(`Import "${specifier}" not a dependency and not in import map from "${self.Deno?.mainModule ?? "<unknown>"}"`));
							};
						};
					};
				};
			};
			return fallback(specifier, environment);
		}
	});
})();

/** The input should be the pre-processed result.
* @param {import("../../leaf.async/index.d.mts").LeafImportMap} imap */
export async function _bell_applyImportMap_(imap) {
	if (typeof imap !== "object") {
		console.error("Import maps should not be blank.");
		return;
	};
	importMapObj = imap;
};