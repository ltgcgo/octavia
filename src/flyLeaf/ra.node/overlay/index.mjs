// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { mainModule as trueMainModule } from "../env/index.mjs";
import { actualMain as overriddenMainModule } from "../../common/util/bellAid.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeProcess = await importNodeModule("node:process")

let cachedExitCode = 0;
/** @type {PropertyDescriptor} */
export const exitCode = {
	"enumerable": true,
	"configurable": false,
	"get": () => {
		return NodeProcess.exitCode ?? cachedExitCode;
	},
	/** @param {number} exitCode */
	"set": (exitCode) => {
		NodeProcess.exitCode = exitCode;
		cachedExitCode = exitCode;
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