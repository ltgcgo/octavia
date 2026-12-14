// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { toUint8Array } from "../../common/method/transform.mjs";
import { assertNonNull } from "../../common/util/typeGuard.mjs";
import { toFs } from "../../ra.node/error/translate.mjs";
import {
	linuxWriteFlags
} from "../../ra.node/fs/translate.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");

export * from "../../ra.node/fs/data.mjs";

/** @param {import("../../leaf.full/index.d.mts").LeafReadFileOptions} options */
export function readFileSync(path, options) {
	assertNonNull(path, "path");
	try {
		return toUint8Array(NodeFs.readFileSync(path));
	} catch (err) {
		throw(toFs("readfile", err));
	};
};

/** @param {import("../../leaf.full/index.d.mts").LeafReadFileOptions} options */
export function readTextFileSync(path, options) {
	assertNonNull(path, "path");
	try {
		return NodeFs.readFileSync(path, {
			"encoding": "utf-8"
		});
	} catch (err) {
		throw(toFs("readfile", err));
	};
};

/** @param {import("../../leaf.full/index.d.mts").LeafWriteFileOptions} options */
export function writeFileSync(path, data, options = {}) {
	assertNonNull(path, "path");
	if (data?.constructor !== Uint8Array) {
		throw(new TypeError(`Data must be Uint8Array.`));
	};
	try {
		NodeFs.writeFileSync(path, data, {
			"flush": true,
			"mode": options.mode,
			"flag": linuxWriteFlags(options)
		});
	} catch (err) {
		throw(toFs("writefile", err));
	};
};
/** @param {import("../../leaf.full/index.d.mts").LeafWriteFileOptions} options */
export function writeTextFileSync(path, data, options = {}) {
	assertNonNull(path, "path");
	if (typeof data !== "string") {
		throw(new TypeError(`Data must be string.`));
	};
	try {
		NodeFs.writeFileSync(path, data, {
			"encoding": "utf-8",
			"flush": true,
			"mode": options.mode,
			"flag": linuxWriteFlags(options)
		});
	} catch (err) {
		throw(toFs("writefile", err));
	};
};