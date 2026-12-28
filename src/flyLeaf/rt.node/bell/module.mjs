// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import { resolveSpecifier } from "../../common/method/module.mjs";
import { importNodeModule } from "../../ra.node/env/importer.mjs";

const NodeModule = await importNodeModule("node:module");

/** The input should be the pre-processed result.
* @param {import("../../leaf.async/index.d.mts").LeafImportMap} imap */
export async function _bell_applyImportMap_(imap) {
	if (!NodeModule) {
		console.error("Custom module resolution is not available.");
		return;
	};
	if (typeof imap !== "object") {
		console.error("Import maps should not be blank.");
		return;
	};
	if (typeof NodeModule.registerHooks !== "function") {
		console.error("Resolution hooks are not available.");
		return;
	};
	// https://nodejs.org/docs/latest-v24.x/api/module.html#synchronous-resolvespecifier-context-nextresolve
	NodeModule.registerHooks({
		"resolve": (specifier, environment, fallback) => {
			const result = resolveSpecifier(imap, specifier);
			return fallback(specifier, environment);
		}
	});
};