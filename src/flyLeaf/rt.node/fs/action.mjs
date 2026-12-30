// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { assertNonNull } from "../../common/util/typeGuard.mjs";
import { toFs } from "../../ra.node/error/translate.mjs";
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
	assertNonNull(path, "path");
	try {
		NodeFs.chmodSync(path, mode);
	} catch (err) {
		throw(toFs("chmod", err));
	};
};

export function chownSync(path, uid, gid) {
	assertNonNull(path, "path");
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
	try {
		NodeFs.chownSync(path, uid, gid);
	} catch (err) {
		throw(toFs("chown", err));
	};
};

export function copyFileSync(sourcePath, targetPath) {
	assertNonNull(sourcePath, "sourcePath");
	assertNonNull(targetPath, "targetPath");
	try {
		const stat = NodeFs.statSync(sourcePath);
		NodeFs.copyFileSync(sourcePath, targetPath, NodeFs.constants.COPYFILE_FICLONE);
		NodeFs.chmodSync(targetPath, stat.mode);
	} catch (err) {
		throw(toFs("copy", err, targetPath));
	};
};

export async function create(path) {
	assertNonNull(path, "path");
	try {
		return new LeafFsFile(path, {
			"write": true,
			"create": true,
			"truncate": true
		});
	} catch (err) {
		throw(toFs("open", err));
	};
};
export function createSync(path) {
	assertNonNull(path, "path");
	try {
		return new LeafFsFile(path, {
			"write": true,
			"create": true,
			"truncate": true
		});
	} catch (err) {
		throw(toFs("open", err));
	};
};

export function linkSync(sourcePath, targetPath) {
	assertNonNull(sourcePath, "sourcePath");
	assertNonNull(targetPath, "targetPath");
	try {
		NodeFs.linkSync(sourcePath, targetPath);
	} catch (err) {
		throw(toFs("link", err, targetPath));
	};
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
			throw(toFs("tmpdir", err));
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
			throw(toFs("tmpfile", err));
			break;
		};
	};
	throw(new Error(`Temporary creation failed, ${failureRetries} retries exhausted.`));
};

/** @param {import("../../leaf.full/index.d.mts").LeafRemoveOptions} options */
export function removeSync(path, options) {
	assertNonNull(path, "path");
	try {
		NodeFs.rmSync(path, {
			"recursive": options?.recursive ?? false
		});
	} catch (err) {
		if (err.code !== "EISDIR" && err.code !== "ERR_FS_EISDIR") throw(toFs("remove", err));
		try {
			NodeFs.rmdirSync(path, {
				"recursive": options?.recursive ?? false
			});
		} catch (err) {
			throw(toFs("remove", err));
		};
	};
};

export function renameSync(sourcePath, targetPath) {
	assertNonNull(sourcePath, "sourcePath");
	assertNonNull(targetPath, "targetPath");
	try {
		NodeFs.renameSync(sourcePath, targetPath);
	} catch (err) {
		throw(toFs("rename", err, targetPath));
	};
};

/** @param {import("../../leaf.full/index.d.mts").LeafSymlinkOptions} options */
export function symlinkSync(sourcePath, targetPath, options) {
	assertNonNull(sourcePath, "sourcePath");
	assertNonNull(targetPath, "targetPath");
	try {
		NodeFs.symlinkSync(sourcePath, targetPath, options?.type);
	} catch (err) {
		throw(toFs("symlink", err, targetPath));
	};
};

export function truncateSync(path, size) {
	assertNonNull(path, "path");
	try {
		NodeFs.truncateSync(path, size);
	} catch (err) {
		throw(toFs("truncate", err));
	};
};

export function utimeSync(path, atime, mtime) {
	assertNonNull(path, "path");
	try {
		NodeFs.utimesSync(path, atime, mtime);
	} catch (err) {
		throw(toFs("utime", err));
	};
};