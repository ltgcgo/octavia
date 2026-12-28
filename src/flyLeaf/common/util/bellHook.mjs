// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { _leaf_wrapValue_ } from "./overlay.mjs";
import * as BellAidedHooks from "./bellAid.mjs";
import * as BellBasicHooks from "./bellBase.mjs";

const debugMode = false; // Also dictates if the overlay will be visible to the final global object.

/** @type {PropertyDescriptorMap} */
const overlays = {};
_leaf_wrapValue_(overlays, BellAidedHooks, [
	"_bell_setActive_",
	"_bell_setMainUrl_"
], {
	"enumerable": debugMode
});
_leaf_wrapValue_(overlays, BellBasicHooks, [
	"_bell_setState_",
	"_bell_life_tlaEnd_"
], {
	"enumerable": debugMode
});

export {
	overlays
};