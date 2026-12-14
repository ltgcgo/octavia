// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { SymbolAsyncReady } from "../../common/constant/system.mjs";
import { assertNonNull } from "../../common/util/typeGuard.mjs";
import { toFs } from "../error/translate.mjs";
import {
	LeafDirEntry,
	LeafFileInfo
} from "./translate.mjs";
import { LeafFsFile } from "./handle.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");
const NodeAsyncFs = NodeFs.promises;

export async function lstat(path) {
	assertNonNull(path, "path");
	try {
		return new LeafFileInfo(await NodeAsyncFs.lstat(path, {
			"bigint": false,
			"throwIfNoEntry": true
		}));
	} catch (err) {
		throw(toFs("lstat", err));
	};
};

/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export async function mkdir(path, options) {
	assertNonNull(path, "path");
	try {
		await NodeAsyncFs.mkdir(path, options);
	} catch (err) {
		throw(toFs("mkdir", err));
	};
};

/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export async function open(path, options) {
	assertNonNull(path, "path");
	try {
		const handle = new LeafFsFile(path, options);
		await handle[SymbolAsyncReady];
		return handle;
	} catch (err) {
		throw(toFs("open", err));
	};
};

// Node.js only throws on iteration?
// Deno as well. The behaviour's already handled in the sync variant, this variant is already fine.
export async function *readDir(path) {
	assertNonNull(path, "path");
	try {
		const handle = await NodeAsyncFs.readdir(path, {
			"withFileTypes": true
		});
		for (const entry of handle) {
			yield new LeafDirEntry(entry);
		};
	} catch (err) {
		throw(toFs("readdir", err));
	};
};

export async function readLink(path) {
	assertNonNull(path, "path");
	try {
		return await NodeAsyncFs.readlink(path);
	} catch (err) {
		throw(toFs("readlink", err));
	};
};

export async function realPath(path) {
	assertNonNull(path, "path");
	try {
		return await NodeAsyncFs.realpath(path, {
			"encoding": "utf-8"
		});
	} catch (err) {
		throw(toFs("realpath", err));
	};
};

export async function stat(path) {
	assertNonNull(path, "path");
	try {
		return new LeafFileInfo(await NodeAsyncFs.stat(path, {
			"bigint": false,
			"throwIfNoEntry": true
		}));
	} catch (err) {
		throw(toFs("stat", err));
	};
};