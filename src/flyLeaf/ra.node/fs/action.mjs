// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { SymbolAsyncReady } from "../../common/constant/system.mjs";
import { LeafFsFile } from "./handle.mjs";
import {
	failureRetries,
	getTempPath
} from "./common.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");
const NodeAsyncFs = NodeFs.promises;
const NodeProcess = await importNodeModule("node:process");

let umaskCache = NodeProcess.umask(0o000);
NodeProcess.umask(umaskCache);

export async function chmod(path, mode) {
	await NodeAsyncFs.chmod(path, mode);
};

export async function chown(path, uid, gid) {
	if (
		uid == null ||
		gid == null
	) {
		const fileStat = await NodeAsyncFs.stat(path);
		uid = uid ?? fileStat.uid;
		gid = gid ?? fileStat.gid;
	};
	await NodeAsyncFs.chown(path, uid, gid);
};

export async function copyFile(sourcePath, targetPath) {
	const stat = await NodeAsyncFs.stat(sourcePath);
	await NodeAsyncFs.copyFile(sourcePath, targetPath, NodeFs.constants.COPYFILE_FICLONE);
	await NodeAsyncFs.chmod(targetPath, stat.mode);
};

export async function create(path) {
	const handle = new LeafFsFile(path, {
		"write": true,
		"create": true,
		"truncate": true
	});
	await handle[SymbolAsyncReady];
	return handle;
};

export async function link(sourcePath, targetPath) {
	await NodeAsyncFs.link(sourcePath, targetPath);
};

/** @param {import("../../leaf.full/index.d.mts").LeafMakeTempOptions} options */
export async function makeTempDir(options) {
	for (let i = 0; i < failureRetries; i ++) {
		try {
			const path = getTempPath(options);
			await NodeAsyncFs.mkdir(path, {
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
export async function makeTempFile(options) {
	for (let i = 0; i < failureRetries; i ++) {
		try {
			const path = getTempPath(options);
			const handle = await NodeAsyncFs.open(path, "wx", 0o600);
			try {
				await handle.close();
			} catch (err) {
				await NodeAsyncFs.unlink(path);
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
export async function remove(path, options) {
	try {
		await NodeAsyncFs.rm(path, {
			"recursive": options?.recursive ?? false
		});
	} catch (err) {
		if (err.code !== "EISDIR" && err.code !== "ERR_FS_EISDIR") throw(err);
		await NodeAsyncFs.rmdir(path, {
			"recursive": options?.recursive ?? false
		});
	};
};

export async function rename(sourcePath, targetPath) {
	await NodeAsyncFs.rename(sourcePath, targetPath);
};

/** @param {import("../../leaf.full/index.d.mts").LeafSymlinkOptions} options */
export async function symlink(sourcePath, targetPath, options) {
	await NodeAsyncFs.symlink(sourcePath, targetPath, options?.type);
};

export async function truncate(name, size) {
	await NodeAsyncFs.truncate(name, size);
};

export function umask(mask) {
	if (typeof mask === "number") {
		const result = NodeProcess.umask(mask);
		umaskCache = mask;
		return result;
	} else if (mask == null) {
		return umaskCache;
	} else {
		throw(new TypeError(`Invalid umask type.`));
	};
};

export async function utime(path, atime, mtime) {
	await NodeAsyncFs.utimes(path, atime, mtime);
};