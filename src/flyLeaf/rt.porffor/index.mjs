// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

// Hardlink this file from `../common/util/globalExporter.mjs`.

"use strict";

import { _leaf_apply_, _leaf_copyTo_, _leaf_yield_ } from "../common/util/overlay.mjs";
import { overlays as bellOverlays } from "../common/util/bellHook.mjs"; // Move this to dedicated ones.
import * as BaseValidatorOverlay from "../common/method/validate.mjs"; // Move this to dedicated ones.

export * from "./export.mjs";

import * as leafGlobalBase from "./export.mjs";
let defaultExports = _leaf_yield_(leafGlobalBase, {}, false, [
	"mainModule",
	"_leaf_overlay_"
]);
defaultExports = _leaf_apply_(defaultExports, leafGlobalBase._leaf_overlay_);
if (Symbol.toStringTag) {
	defaultExports[Symbol.toStringTag] = "Leaf";
};

// Place the actual validation implementations below, including native ones.
// The implementation below forces the fallback to activate.
defaultExports = _leaf_apply_(defaultExports, bellOverlays);
defaultExports = _leaf_copyTo_(defaultExports, BaseValidatorOverlay);

if (!parseFloat(defaultExports.env.get("LEAF_BASIC_VALIDATOR"))) {
	try {
		const {test, bench} = await import("./validate/index.mjs");
		if (test) defaultExports.test = test;
		if (bench) defaultExports.bench = bench;
	} catch (err) {};
};

const finalExports = defaultExports;
export default finalExports;