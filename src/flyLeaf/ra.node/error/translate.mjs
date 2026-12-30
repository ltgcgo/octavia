// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	libuvToCmd,
	libuvToEnv,
	libuvToFs
} from "../../common/method/errorLibuv.mjs";

const toErrorNumber = (err) => {
	return Math.abs(err?.errno || 0);
};

/** @param {string} operation
* @param {unknown} err */
export function toCmd(operation, err) {
	return libuvToCmd(operation, err?.code, err?.errno, err, err.path);
};

/** @param {string} operation
* @param {unknown} err */
export function toEnv(operation, err) {
	switch (operation) {
		case "chdir": {
			return libuvToEnv(operation, err?.code, err?.errno, err, err.dest);
			break;
		};
		default: {
			return libuvToEnv(operation, err?.code, err?.errno, err, err.path);
		};
	};
};

/** @param {string} operation
* @param {unknown} err
* @param {unknown} extra */
export function toFs(operation, err, extra) {
	return libuvToFs(operation, err?.code, err?.errno, err, err.path, extra);
};