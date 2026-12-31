// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import { BannedImports } from "../../common/class/matchers.mjs";
import { resolveSpecifier } from "../../common/method/module.mjs";
import { importNodeModule } from "../../ra.node/env/importer.mjs";

const NodeModule = await importNodeModule("node:module");
const NodeProcess = await importNodeModule("node:process");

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
			// The rejection mechanism needs to work without Belladonna as well.
			switch (specifier) {
				//case "buffer":
				//case "node:buffer":
				//case "child_process":
				case "node:child_process":
				//case "crypto":
				//case "node:crypto":
				//case "events":
				//case "node:events":
				//case "fs":
				case "node:fs":
				//case "http":
				case "node:http":
				//case "http2":
				case "node:http2":
				//case "https":
				case "node:https":
				//case "module":
				case "node:module":
				//case "net":
				case "node:net":
				//case "os":
				case "node:os":
				//case "path":
				case "node:path":
				//case "process":
				case "node:process":
				//case "querystring":
				case "node:querystring":
				//case "stream":
				case "node:stream":
				//case "timers":
				case "node:timers":
				//case "tls":
				case "node:tls":
				//case "tty":
				case "node:tty":
				//case "url":
				case "node:url":
				//case "util":
				case "node:util":
				//case "zlib":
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
					if (NodeProcess.env["VERGILIUS_ALLOW_NON_WEB"]?.length > 0) {
						if (specifier.indexOf("npm:") === 0) {
							specifier = specifier.substring(4);
						};
					} else {
						if (BannedImports.test(specifier) && !result) {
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