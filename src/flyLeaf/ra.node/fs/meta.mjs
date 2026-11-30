// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { SymbolAsyncReady } from "../../common/constant/system.mjs";
import {
	LeafDirEntry,
	LeafFileInfo
} from "./translate.mjs";
import { LeafFsFile } from "./handle.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");
const NodeAsyncFs = NodeFs.promises;

export async function lstat(path) {
	return new LeafFileInfo(await NodeAsyncFs.lstat(path, {
		"bigint": false,
		"throwIfNoEntry": true
	}));
};

/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export async function mkdir(path, options) {
	await NodeAsyncFs.mkdir(path, options);
};

/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export async function open(path, options) {
	const handle = new LeafFsFile(path, options);
	await handle[SymbolAsyncReady];
	return handle;
};

export async function *readDir(path) {
	for (const entry of await NodeAsyncFs.readdir(
		path, {
			"withFileTypes": true
		}
	)) {
		yield new LeafDirEntry(entry);
	};
};

export async function readLink(path) {
	return await NodeAsyncFs.readlink(path);
};

export async function realPath(path) {
	return await NodeAsyncFs.realpath(path, {
		"encoding": "utf-8"
	});
};

export async function stat(path) {
	return new LeafFileInfo(await NodeAsyncFs.stat(path, {
		"bigint": false,
		"throwIfNoEntry": true
	}));
};