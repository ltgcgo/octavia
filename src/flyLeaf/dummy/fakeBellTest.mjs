// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import LeafInstance from "../loadAsync/index.mjs";

await (async function main() {
	if (!LeafInstance) {
		console.error("Fly Leaf is not available.");
		return;
	};
	if (!(LeafInstance.args[0]?.length > 0)) {
		console.error("No test file has been specified.");
		return;
	};
	let pathUrlObject;
	if (LeafInstance.args[0].indexOf("file://") !== 0) {
		pathUrlObject = new URL(LeafInstance.args[0], `file://${LeafInstance.cwd()}/`);
	} else {
		pathUrlObject = new URL(LeafInstance.args[0].replaceAll("/", "\\"));
	};
	console.info(LeafInstance);
	LeafInstance._bell_setActive_(LeafInstance, self.Deno ?? self.Leaf ?? LeafInstance);
	//console.debug(LeafInstance.mainModule);
	LeafInstance._bell_setMainUrl_(`file://${pathUrlObject.pathname}`);
	//console.debug(pathUrlObject.pathname);
	//console.debug(LeafInstance.mainModule);
	LeafInstance._bell_applyImportMap_?.({});
	LeafInstance._bell_setState_(true);
	await import(pathUrlObject.pathname);
	await LeafInstance._bell_life_tlaEnd_({
		"invokeScript": LeafInstance.args[0],
		"testReporter": LeafInstance.env.get("BELL_FORMAT_VALIDATOR")
	});
})();