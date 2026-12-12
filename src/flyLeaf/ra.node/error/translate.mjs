// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	assertString
} from "../../common/util/typeGuard.mjs";
import {
	LeafFileAsFolder,
	LeafFolderAsFile,
	LeafMissing,
	LeafPermDenied
} from "../../common/class/error.mjs";

const toErrorNumber = (err) => {
	return Math.abs(err?.errno || 0);
};

/** @param {string} operation
* @param {unknown} err
* @param {unknown} extra */
export function toFs(operation, err, extra) {
	assertString(operation);
	if (err == null) return;
	// No path: tmpdir, tmpfile
	// Two paths: copy, link, rename, symlink
	let pathShow;
	switch (operation) {
		case "tmpdir":
		case "tmpfile": {
			pathShow = "";
			break;
		};
		case "copy":
		case "link":
		case "rename":
		case "symlink": {
			pathShow = ` '${err.path}' -> '${extra ?? "(not provided)"}'`;
			break;
		};
		default: {
			pathShow = ` '${err.path}'`;
		};
	};
	switch (err.code) {
		case "EACCES": {
			return new LeafPermDenied(`Permission denied (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
		};
		case "EISDIR": {
			return new LeafFolderAsFile(`Is a directory (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
		};
		case "ENOENT": {
			return new LeafMissing(`No such file or directory (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
		};
		case "ENOTDIR": {
			return new LeafFileAsFolder(`Not a directory (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
		};
	};
	//console.debug(`"${err.code}" error translation for "fs" failed.`);
	return err;
};

/** @param {string} operation
* @param {unknown} err */
export function toCmd(operation, err) {
	assertString(operation);
	if (err == null) return;
	switch (err.code) {
		case "EACCES": {
			return new LeafPermDenied(`Failed to spawn '${err.path}': Permission denied (os error ${toErrorNumber(err)})`);
		};
		case "ENOENT": {
			return new LeafMissing(`Failed to ${operation} '${err.path}': entity not found`);
		};
		case "ESRCH": {
			if (operation === "kill") {
				return new LeafMissing("ESRCH: No such process");
			};
		};
	};
	//console.debug(`"${err.code}" error translation for "process" failed.`);
	return err;
};