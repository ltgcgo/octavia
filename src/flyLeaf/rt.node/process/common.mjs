// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { getTranslatedDefault } from "../../common/method/process.mjs";

/** @type {Map<import("../../leaf.full/index.d.mts").LeafStdIoMode, "pipe"|"inherit"|"ignore">} */
export const stdioModeMap = new Map();
stdioModeMap.set("inherit", "inherit");
stdioModeMap.set("null", "ignore");
stdioModeMap.set("piped", "pipe");

export const stdioDefault = getTranslatedDefault(stdioModeMap);

export const outputIsPiped = (value) => {
	if (value == null || value == "piped") return true;
	return false;
};

/** @satisfies {Record<import("../../leaf.full/index.d.mts").NodeStdIoMode, import("../../leaf.full/index.d.mts").LeafStdIoMode>} */
export const LeafFromNodeIoMode = {
	"inherit": "inherit",
	"pipe": "piped",
	"ignore": "null"
};
/** @satisfies {Record<import("../../leaf.full/index.d.mts").LeafStdIoMode, import("../../leaf.full/index.d.mts").NodeStdIoMode>} */
export const LeafToNodeIoMode = {
	"inherit": "inherit",
	"piped": "pipe",
	"null": "ignore"
};