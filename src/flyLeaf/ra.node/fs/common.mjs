// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { getRandom16 } from "../../common/method/random.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeOs = await importNodeModule("node:os");
const NodePath = await importNodeModule("node:path");
const NodeProcess = await importNodeModule("node:process");

export const failureRetries = 3;

/** @param {import("../../leaf.full/index.d.mts").LeafMakeTempOptions} options */
export const getTempPath = function (options) {
	return NodePath.join(options?.dir ?? NodeProcess.env["TMPDIR"] ?? NodeOs.tmpdir(), `${options?.prefix ?? ""}${getRandom16()}${options?.suffix ?? ""}`);
};