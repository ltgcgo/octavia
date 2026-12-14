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
const NodeAsyncFs = NodeFs.promises;

/** @param {import("../../leaf.full/index.d.mts").LeafReadFileOptions} options */
export async function readFile(path, options) {
	assertNonNull(path, "path");
	try {
		return toUint8Array(await NodeAsyncFs.readFile(path, {
			"signal": options?.signal
		}));
	} catch (err) {
		throw(toFs("readfile", err));
	};
};

/** @param {import("../../leaf.full/index.d.mts").LeafReadFileOptions} options */
export async function readTextFile(path, options) {
	assertNonNull(path, "path");
	try {
		return await NodeAsyncFs.readFile(path, {
			"encoding": "utf-8",
			"signal": options?.signal
		});
	} catch (err) {
		throw(toFs("readfile", err));
	};
};

/** @param {Uint8Array|ReadableStream<Uint8Array>} data
* @param {import("../../leaf.full/index.d.mts").LeafWriteFileOptions} options */
export async function writeFile(path, data, options = {}) {
	assertNonNull(path, "path");
	if (data?.constructor === Uint8Array) {
		try {
			await NodeAsyncFs.writeFile(path, data, {
				"flush": true,
				"mode": options.mode,
				"flag": linuxWriteFlags(options),
				"signal": options?.signal
			});
		} catch (err) {
			throw(toFs("writefile", err));
		};
		return;
	} else if (data?.constructor === ReadableStream) {
		try {
			await NodeAsyncFs.writeFile(path, (async function *() {
				for await (const chunk of data) {
					if (chunk?.constructor === Uint8Array) {
						yield chunk;
					} else {
						throw(new TypeError(`Data in the stream must be Uint8Array.`));
					};
				};
			})(), {
				"flush": true,
				"mode": options.mode,
				"flag": linuxWriteFlags(options),
				"signal": options?.signal
			});
		} catch (err) {
			throw(toFs("writefile", err));
		};
		return;
	};
	throw(new TypeError(`Data must be Uint8Array.`));
};
/** @param {string|ReadableStream<string>} data
* @param {import("../../leaf.full/index.d.mts").LeafWriteFileOptions} options */
export async function writeTextFile(path, data, options = {}) {
	assertNonNull(path, "path");
	if (typeof data === "string") {
		try {
			await NodeAsyncFs.writeFile(path, data, {
				"encoding": "utf-8",
				"flush": true,
				"mode": options.mode,
				"flag": linuxWriteFlags(options)
			});
			return;
		} catch (err) {
			throw(toFs("writefile", err));
		};
	} else if (data?.constructor === ReadableStream) {
		try {
			await NodeAsyncFs.writeFile(path, (async function *() {
				for await (const chunk of data) {
					if (typeof chunk === "string") {
						yield chunk;
					} else {
						throw(new TypeError(`Data in the stream must be string.`));
					};
				};
			})(), {
				"encoding": "utf-8",
				"flush": true,
				"mode": options.mode,
				"flag": linuxWriteFlags(options)
			});
		} catch (err) {
			throw(toFs("writefile", err));
		};
		return;
	};
	throw(new TypeError(`Data must be string.`));
};