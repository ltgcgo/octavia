// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { assertNonNull } from "../../common/util/typeGuard.mjs";
import {
	LeafDirEntry,
	LeafFileInfo
} from "../../ra.node/fs/translate.mjs";
import { toFs } from "../../ra.node/error/translate.mjs";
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
	assertNonNull(path, "path");
	try {
		return new LeafFileInfo(NodeFs.lstatSync(path, {
			"bigint": false,
			"throwIfNoEntry": true
		}));
	} catch (err) {
		throw(toFs("lstat", err));
	};
};

/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export function mkdirSync(path, options) {
	assertNonNull(path, "path");
	try {
		NodeFs.mkdirSync(path, options);
	} catch (err) {
		throw(toFs("mkdir", err));
	};
};

/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export async function open(path, options) {
	assertNonNull(path, "path");
	try {
		return new LeafFsFile(path, options);
	} catch (err) {
		throw(toFs("open", err));
	};
};
/** @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} options */
export function openSync(path, options) {
	assertNonNull(path, "path");
	try {
		return new LeafFsFile(path, options);
	} catch (err) {
		throw(toFs("open", err));
	};
};

export function readDirSync(path) {
	assertNonNull(path, "path");
	try {
		const handle = NodeFs.readdirSync(path, {
			"withFileTypes": true
		});
		return (function *() {
			for (const entry of handle) {
				yield new LeafDirEntry(entry);
			};
		})();
	} catch (err) {
		throw(toFs("readdir", err));
	};
};

export function readLinkSync(path) {
	assertNonNull(path, "path");
	try {
		return NodeFs.readlinkSync(path);
	} catch (err) {
		throw(toFs("readlink", err));
	};
};

export function realPathSync(path) {
	assertNonNull(path, "path");
	try {
		return NodeFs.realpathSync(path, {
			"encoding": "utf-8"
		});
	} catch (err) {
		throw(toFs("realpath", err));
	};
};

export function statSync(path) {
	assertNonNull(path, "path");
	try {
		return new LeafFileInfo(NodeFs.statSync(path, {
			"bigint": false,
			"throwIfNoEntry": true
		}));
	} catch (err) {
		throw(toFs("stat", err));
	};
};