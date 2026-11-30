// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	LeafDirEntry,
	LeafFileInfo
} from "../../ra.node/fs/translate.mjs";
import { LeafFsFile } from "./handle.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");

export {
	lstat,
	mkdir,
	readDir,
	readLink,
	realPath,
	stat
} from "../../ra.node/fs/meta.mjs";

export function lstatSync(path) {
	return new LeafFileInfo(NodeFs.lstatSync(path, {
		"bigint": false,
		"throwIfNoEntry": true
	}));
};

/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export function mkdirSync(path, options) {
	NodeFs.mkdirSync(path, options);
};

/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export async function open(path, options) {
	return new LeafFsFile(path, options);
};
/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export function openSync(path, options) {
	return new LeafFsFile(path, options);
};

export function *readDirSync(path) {
	for (const entry of NodeFs.readdirSync(
		path, {
			"withFileTypes": true
		}
	)) {
		yield new LeafDirEntry(entry);
	};
};

export function readLinkSync(path) {
	return NodeFs.readlinkSync(path);
};

export function realPathSync(path) {
	return NodeFs.realpathSync(path, {
		"encoding": "utf-8"
	});
};

export function statSync(path) {
	return new LeafFileInfo(NodeFs.statSync(path, {
		"bigint": false,
		"throwIfNoEntry": true
	}));
};