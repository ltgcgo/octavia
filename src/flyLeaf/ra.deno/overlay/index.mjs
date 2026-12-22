// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { mainModule as trueMainModule } from "../env/index.mjs";
import { actualMain as overriddenMainModule } from "../../common/util/bellAid.mjs";

/** @type {PropertyDescriptor} */
export const exitCode = {
	"enumerable": true,
	"configurable": false,
	"get": () => {
		return Deno.exitCode;
	},
	/** @param {number} exitCode */
	"set": (exitCode) => {
		Deno.exitCode = exitCode;
	}
};

/** @type {PropertyDescriptor} */
export const mainModule = {
	"enumerable": true,
	"configurable": false,
	"get": () => {
		return overriddenMainModule ?? trueMainModule;
	},
	/** @param {number} exitCode */
	"set": (_) => {
	}
};