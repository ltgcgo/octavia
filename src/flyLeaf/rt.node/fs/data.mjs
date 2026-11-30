// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { toUint8Array } from "../../common/method/transform.mjs";
import {
	linuxWriteFlags
} from "../../ra.node/fs/translate.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");

export * from "../../ra.node/fs/data.mjs";

/** @param {import("../../leaf.full/index.d.mts").LeafReadFileOptions} options */
export function readFileSync(path, options) {
	return toUint8Array(NodeFs.readFileSync(path));
};

/** @param {import("../../leaf.full/index.d.mts").LeafReadFileOptions} options */
export function readTextFileSync(path, options) {
	return NodeFs.readFileSync(path, {
		"encoding": "utf-8"
	});
};

/** @param {import("../../leaf.full/index.d.mts").LeafWriteFileOptions} options */
export function writeFileSync(path, data, options = {}) {
	if (data?.constructor !== Uint8Array) {
		throw(new TypeError(`Data must be Uint8Array.`));
	};
	NodeFs.writeFileSync(path, data, {
		"flush": true,
		"mode": options.mode,
		"flag": linuxWriteFlags(options)
	});
};
/** @param {import("../../leaf.full/index.d.mts").LeafWriteFileOptions} options */
export function writeTextFileSync(path, data, options = {}) {
	if (typeof data !== "string") {
		throw(new TypeError(`Data must be string.`));
	};
	NodeFs.writeFileSync(path, data, {
		"encoding": "utf-8",
		"flush": true,
		"mode": options.mode,
		"flag": linuxWriteFlags(options)
	});
};