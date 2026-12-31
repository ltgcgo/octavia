// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import { BannedImports } from "../../common/class/matchers.mjs";
import { importNodeModule } from "../../ra.node/env/importer.mjs";

const NodeModule = await importNodeModule("node:module");
const NodeProcess = await importNodeModule("node:process");

await (async () => {
	if (!NodeModule) {
		//console.error("Custom module resolution is not available. Skipping hook registration.");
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
			if (
				NodeProcess.env["VERGILIUS_ALLOW_NON_WEB"]?.length > 0
			) {
				// No-op.
			} else {
				if (BannedImports.test(specifier)) {
					const colonPos = specifier.indexOf(":");
					if (colonPos > -1) {
						throw(new TypeError(`Unsupported scheme "${specifier.substring(0, colonPos)}" for module "${specifier}". Supported schemes:\n - "blob"\n - "data"\n - "file"\n - "http"\n - "https"\n - "jsr"`));
					} else {
						throw(new TypeError(`Import "${specifier}" not a dependency and not in import map from "${self.Deno?.mainModule ?? "<unknown>"}"`));
					};
				};
			};
			return fallback(specifier, environment);
		}
	});
})();