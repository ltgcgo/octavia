// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { runBellValidator } from "../constant/validate.mjs";

/** Activated Belladonna-compatible helpers are always assumed to...
* - Take care of the lifecycle of certain operations, including validation execution. */
export let isBellActive = false

// All hooks below are solely used by Belladonna-compatible helpers.

/** Signal to Fly Leaf internals about the presence of a helper. */
export function _bell_setState_(isActive = true) {
	isBellActive = isActive;
};

/** Signal to Fly Leaf internals about finishing waiting for all top level awaits and evaluation of the module graph. */
export async function _bell_life_tlaEnd_(context = {
	"invokeScript": null,
	"testReporter": null
}) {
	await runBellValidator(context);
};