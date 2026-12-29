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
		console.error("Custom module resolution is not available.");
		return;
	};
	if (typeof NodeModule.registerHooks !== "function") {
		console.error("Resolution hooks are not available.");
		return;
	};
	// https://nodejs.org/docs/latest-v24.x/api/module.html#synchronous-resolvespecifier-context-nextresolve
	NodeModule.registerHooks({
		"resolve": (specifier, environment, fallback) => {
			//console.info(specifier);
			const result = resolveSpecifier(importMapObj, specifier);
			// The rejection mechanism needs to work without Belladonna as well.
			switch (specifier) {
				case "node:buffer":
				case "buffer":
				case "node:child_process":
				case "child_process":
				case "node:crypto":
				case "crypto":
				case "node:events":
				case "events":
				case "node:fs":
				case "fs":
				case "node:http":
				case "http":
				case "node:http2":
				case "http2":
				case "node:https":
				case "https":
				case "node:module":
				case "module":
				case "node:net":
				case "net":
				case "node:os":
				case "os":
				case "node:path":
				case "path":
				case "node:process":
				case "process":
				case "node:querystring":
				case "querystring":
				case "node:stream":
				case "stream":
				case "node:timers":
				case "timers":
				case "node:tls":
				case "tls":
				case "node:tty":
				case "tty":
				case "node:url":
				case "url":
				case "node:util":
				case "util":
				case "node:zlib":
				case "zlib": {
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
						!(NodeProcess.env["VERGILIUS_ALLOW_NON_WEB"]?.length > 0) &&
						BannedImports.test(specifier) &&
						!result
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