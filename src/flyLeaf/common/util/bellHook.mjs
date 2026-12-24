// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import * as BellAidedHooks from "./bellAid.mjs";
import * as BellBasicHooks from "./bellBase.mjs";

const debugMode = false; // Also dictates if the overlay will be visible to the final global object.

/** @type {PropertyDescriptorMap} */
const overlays = {};
for (const e of [
	"_bell_setActive_",
	"_bell_setMainUrl_"
]) {
	if (!(e in BellAidedHooks)) continue;
	overlays[e] = {
		"enumerable": debugMode,
		"configurable": false,
		"writable": false,
		"value": BellAidedHooks[e]
	};
};
for (const e of [
	"_bell_setState_",
	"_bell_life_tlaEnd_"
]) {
	if (!(e in BellBasicHooks)) continue;
	overlays[e] = {
		"enumerable": debugMode,
		"configurable": false,
		"writable": false,
		"value": BellBasicHooks[e]
	};
};

export {
	overlays
};