// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { fileUrlToPath } from "../../common/method/normaliser.mjs";

import { deepUnwrap } from "../../vergilius/restrict.mjs";

/** @param {string|URL} command
* @param {string[]?} args */
export const toBunCmd = (command, args) => {
	const trueArgs = deepUnwrap(args);
	const newCommand = new Array((trueArgs?.length ?? 0) + 1);
	newCommand[0] = fileUrlToPath(command);
	if (args?.length > 0) {
		for (let i = 0; i < trueArgs.length; i ++) {
			const e = trueArgs[i];
			switch (typeof e) {
				case "string": {
					newCommand[i + 1] = e;
					break;
				};
				default: {
					if (typeof e?.toString !== "function") {
						throw(new TypeError(`Argument #${i} cannot be turned into a string.`));
					};
					newCommand[i + 1] = e.toString();
				};
			};
		};
	};
	return newCommand;
};