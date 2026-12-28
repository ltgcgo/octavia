// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

// Hardlink this file from `../common/util/globalExporter.mjs`.

"use strict";

import { SymbolMixedAsyncParadigmResult } from "../common/constant/system.mjs";
import { LeafSettings } from "../common/class/settings.mjs";
import { _leaf_apply_, _leaf_copyTo_, _leaf_yield_ } from "../common/util/overlay.mjs";
import { overlays as bellOverlays } from "../common/util/bellHook.mjs"; // Move this to dedicated ones.
import * as BaseValidatorOverlay from "../common/method/validate.mjs"; // Move this to dedicated ones.

export * from "./export.mjs";

import * as leafGlobalBase from "./export.mjs";
let defaultExports = _leaf_yield_(leafGlobalBase, {}, false, [
	"mainModule",
	"_leaf_overlay_",
	"_bell_overlay_"
]);
defaultExports = _leaf_apply_(defaultExports, leafGlobalBase._leaf_overlay_);
if (Symbol.toStringTag) {
	defaultExports[Symbol.toStringTag] = "Leaf";
};
const settings = new LeafSettings(defaultExports.env, defaultExports.permissions);
await settings[SymbolMixedAsyncParadigmResult];
defaultExports.settings = settings;

// Place the actual validation implementations below, including native ones.
// The implementation below forces the fallback to activate.
defaultExports = _leaf_apply_(defaultExports, bellOverlays);
defaultExports = _leaf_copyTo_(defaultExports, BaseValidatorOverlay);

if (leafGlobalBase._bell_overlay_) {
	defaultExports = _leaf_apply_(defaultExports, leafGlobalBase._bell_overlay_);
};

//console.info(defaultExports.settings);
if (settings.useNativeValidator >= 0) {
	if (settings.globalDebug && settings.useNativeValidator < 1) {
		console.debug("Bell not yet found, used native.");
	};
	try {
		const {test, bench} = await import("./validate/index.mjs");
		if (test) {
			defaultExports.test = test;
		} else if (settings.globalDebug) {
			console.error("Native checks are not available. The global fallback check will be used instead.")
		};
		if (bench) {
			defaultExports.bench = bench;
		} else if (settings.globalDebug) {
			console.error("Native benchmarks are not available. The global fallback benchmark will be used instead.")
		};
	} catch (err) {
		settings.globalDebug && console.error("None of the native validators is available. The global fallback validators will be used instead.");
	};
};

const finalExports = defaultExports;
export default finalExports;