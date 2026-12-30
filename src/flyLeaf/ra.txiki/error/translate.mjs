// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	libuvToCmd,
	libuvToEnv,
	libuvToFs
} from "../../common/method/errorLibuv.mjs";

// Honestly, translations of these should be unified for libuv.

/** @param {string} operation
* @param {unknown} err
* @param {string} source */
export function toCmd(operation, err, source) {
	return libuvToCmd(operation, err?.code, undefined, err, source);
};

/** @param {string} operation
* @param {unknown} err
* @param {string} source */
export function toEnv(operation, err, source) {
	return libuvToEnv(operation, err?.code, undefined, err, source);
};

/** @param {string} operation
* @param {unknown} err
* @param {string} source
* @param {string} target */
export function toFs(operation, err, source, target) {
	return libuvToFs(operation, err?.code, undefined, err, source, target);
};