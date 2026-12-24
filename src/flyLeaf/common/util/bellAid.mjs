// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { _leaf_copyTo_ } from "./overlay.mjs";
import { KeyBelladonnaSignal } from "../class/settings.mjs";
import * as BaseValidatorOverlay from "../method/validate.mjs";

/** If set, this contains the actual URL of the main module. */
export let actualMain;

// All hooks below are solely used by Belladonna-compatible helpers.
/** Override the main module URL with the actual URL. */
export function _bell_setMainUrl_(url) {
	actualMain = url;
};
/** Signal that Belladonna is fully active.
* @param {import("../../leaf.async/index.d.mts").default} leafOuter
* @param {import("../../leaf.async/index.d.mts").default} leafInner */
export function _bell_setActive_(leafInner, leafOuter) {
	if (!leafOuter?.settings) return;
	const settings = leafOuter.settings;
	settings[KeyBelladonnaSignal] = settings.BELL_ACTIVE;
	if (leafOuter.settings.useNativeValidator <= 0) {
		leafOuter.settings.globalDebug && console.debug("Bell active, used fallback.");
		_leaf_copyTo_(leafOuter, BaseValidatorOverlay, true);
	};
};