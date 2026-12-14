// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	assertString
} from "../../common/util/typeGuard.mjs";
import {
	LeafExisted,
	LeafFileAsFolder,
	LeafFolderAsFile,
	LeafMissing,
	LeafPermDenied
} from "../../common/class/error.mjs";

const toErrorNumber = (err) => {
	return Math.abs(err?.errno || 0);
};

/** @param {string} operation
* @param {unknown} err */
export function toCmd(operation, err) {
	assertString(operation);
	if (err == null) return;
	let result;
	switch (err.code) {
		case null:
		case undefined: {
			console.error(`The thrown error does not have error code embedded. It will be passed through as-is.`);
			result = err;
			break;
		};
		case "EACCES": {
			result = new LeafPermDenied(`Failed to spawn '${err.path}': Permission denied (os error ${toErrorNumber(err)})`);
			break;
		};
		case "ENOENT": {
			result = new LeafMissing(`Failed to ${operation} '${err.path}': entity not found`);
			break;
		};
		case "ESRCH": {
			if (operation === "kill") {
				result = new LeafMissing("ESRCH: No such process");
			};
			break;
		};
		default: {
			result = err;
		};
	};
	if (result !== err && typeof err.code === "string") {
		result.code = err.code;
	};
	//console.debug(`"${err.code}" error translation for "process" failed.`);
	return result;
};

/** @param {string} operation
* @param {unknown} err
* @param {unknown} extra */
export function toEnv(operation, err) {
	assertString(operation);
	if (err == null) return;
	let pathShow;
	switch (operation) {
		case "chdir": {
			pathShow = ` '${err.dest}'`;
			break;
		};
		default: {
			pathShow = ` '${err.path}'`;
		};
	};
	let result;
	switch (err.code) {
		case null:
		case undefined: {
			console.error(`The thrown error does not have error code embedded. It will be passed through as-is.`);
			result = err;
			break;
		};
		case "EACCES": {
			result = new LeafPermDenied(`Permission denied (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "EINVAL": {
			result = new TypeError(`Invalid argument (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOENT": {
			result = new LeafMissing(`No such file or directory (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOTDIR": {
			result = new LeafFileAsFolder(`Not a directory (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		default: {
			result = err;
		};
	};
	if (result !== err && typeof err.code === "string") {
		result.code = err.code;
	};
	//console.debug(`"${err.code}" error translation for "fs" failed.`);
	return result;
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
	let result, skipCode = false;
	switch (err.code) {
		case null:
		case undefined: {
			console.error(`The thrown error does not have error code embedded. It will be passed through as-is.`);
			result = err;
			break;
		};
		case "EACCES": {
			result = new LeafPermDenied(`Permission denied (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "EEXIST": {
			result = new LeafExisted(`File exists (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "EINVAL": {
			result = new TypeError(`Invalid argument (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "EISDIR": {
			result = new LeafFolderAsFile(`Is a directory (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOENT": {
			result = new LeafMissing(`No such file or directory (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOTDIR": {
			result = new LeafFileAsFolder(`Not a directory (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOTEMPTY": {
			result = new Error(`Directory not empty (os error ${toErrorNumber(err)}): ${operation}${pathShow}`);
			break;
		};
		default: {
			switch (err.name) {
				case "AbortError": {
					skipCode = true;
					if (!err.cause) {
						result = err;
						break;
					};
					if (
						globalThis.DOMException &&
						err.cause?.name === "AbortError"
					) {
						result = new DOMException("The signal has been aborted", "AbortError");
					} else {
						result = err.cause;
					};
					break;
				};
				default: {
					result = err;
				};
			};
		};
	};
	if (skipCode === false && result !== err && typeof err.code === "string") {
		try {
			result.code = err.code;
		} catch (err) {
			console.error(`Code plant error ${err.name}: ${err.message}`);
		};
	};
	//console.debug(`"${err.code}" error translation for "fs" failed.`);
	return result;
};