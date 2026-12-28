// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import { _leaf_wrapValue_ } from "../../common/util/overlay.mjs";
import * as BellModuleHooks from "./module.mjs";

const debugMode = true; // Also dictates if the overlay will be visible to the final global object.

/** @type {PropertyDescriptorMap} */
const overlays = {};
_leaf_wrapValue_(overlays, BellModuleHooks, [
	"_bell_applyImportMap_"
], {
	"enumerable": debugMode
});

export {
	overlays
};