// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** If set, this contains the actual URL of the main module. */
export let actualMain;

// All hooks below are solely used by Belladonna-compatible helpers.
/** Override the main module URL with the actual URL. */
export function _bell_setMainUrl_(url) {
	actualMain = url;
};