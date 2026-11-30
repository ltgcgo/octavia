// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { LeafFsFile } from "./handle.mjs";
import {
	failureRetries,
	getTempPath
} from "../../ra.node/fs/common.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");

export {
	chmod,
	chown,
	copyFile,
	link,
	makeTempDir,
	makeTempFile,
	remove,
	rename,
	symlink,
	truncate,
	umask,
	utime
} from "../../ra.node/fs/action.mjs";

export function chmodSync(path, mode) {
	NodeFs.chmodSync(path, mode);
};

export function chownSync(path, uid, gid) {
	if (uid == null && gid == null) {
		return;
	} else if (
		uid == null ||
		gid == null
	) {
		const fileStat = NodeFs.statSync(path);
		uid = uid ?? fileStat.uid;
		gid = gid ?? fileStat.gid;
	};
	NodeFs.chownSync(path, uid, gid);
};

export function copyFileSync(sourcePath, targetPath) {
	const stat = NodeFs.statSync(sourcePath);
	NodeFs.copyFileSync(sourcePath, targetPath, NodeFs.constants.COPYFILE_FICLONE);
	NodeFs.chmodSync(targetPath, stat.mode);
};

export async function create(path) {
	return new LeafFsFile(path, {
		"write": true,
		"create": true,
		"truncate": true
	});
};
export function createSync(path) {
	return new LeafFsFile(path, {
		"write": true,
		"create": true,
		"truncate": true
	});
};

export function linkSync(sourcePath, targetPath) {
	NodeFs.linkSync(sourcePath, targetPath);
};

/** @param {import("../../leaf.full/index.d.mts").LeafMakeTempOptions} options */
export function makeTempDirSync(options) {
	for (let i = 0; i < failureRetries; i ++) {
		try {
			const path = getTempPath(options);
			NodeFs.mkdirSync(path, {
				"mode": 0o700,
				"recursive": false
			});
			return path;
		} catch (err) {
			if (err?.code === "EEXIST") continue;
			throw(err);
			break;
		};
	};
	throw(new Error(`Temporary creation failed, ${failureRetries} retries exhausted.`));
};

/** @param {import("../../leaf.full/index.d.mts").LeafMakeTempOptions} options */
export function makeTempFileSync(options) {
	for (let i = 0; i < failureRetries; i ++) {
		try {
			const path = getTempPath(options);
			const handle = NodeFs.openSync(path, "wx", 0o600);
			try {
				NodeFs.closeSync(handle);
			} catch (err) {
				NodeFs.unlinkSync(path);
				continue;
			};
			return path;
		} catch (err) {
			if (err?.code === "EEXIST") continue;
			throw(err);
			break;
		};
	};
	throw(new Error(`Temporary creation failed, ${failureRetries} retries exhausted.`));
};

/** @param {import("../../leaf.full/index.d.mts").LeafRemoveOptions} options */
export function removeSync(path, options) {
	try {
		NodeFs.rmSync(path, {
			"recursive": options?.recursive ?? false
		});
	} catch (err) {
		if (err.code !== "EISDIR" && err.code !== "ERR_FS_EISDIR") throw(err);
		NodeFs.rmdirSync(path, {
			"recursive": options?.recursive ?? false
		});
	};
};

export function renameSync(sourcePath, targetPath) {
	NodeFs.renameSync(sourcePath, targetPath);
};

/** @param {import("../../leaf.full/index.d.mts").LeafSymlinkOptions} options */
export function symlinkSync(sourcePath, targetPath, options) {
	NodeFs.symlinkSync(sourcePath, targetPath, options?.type);
};

export function truncateSync(name, size) {
	NodeFs.truncateSync(name, size);
};

export function utimeSync(path, atime, mtime) {
	NodeFs.utimesSync(path, atime, mtime);
};