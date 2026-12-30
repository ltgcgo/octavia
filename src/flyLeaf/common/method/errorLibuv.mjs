// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	assertString
} from "../util/typeGuard.mjs";
import {
	LeafExisted,
	LeafFileAsFolder,
	LeafFolderAsFile,
	LeafMissing,
	LeafPermDenied
} from "../class/error.mjs";

const toErrorNumber = (codeNumber, fallback) => {
	return codeNumber ? Math.abs(codeNumber) : fallback;
};

/** @param {string} operation
* @param {string} code
* @param {string} codeNumber
* @param {unknown} err
* @param {string} source
* @param {string} target */
export function libuvToCmd(operation, code, codeNumber, err, source) {
	assertString(operation);
	if (code == null) return;
	if (err == null) return;
	let result;
	switch (code) {
		case null:
		case undefined: {
			console.error(`The thrown error does not have error code embedded. It will be passed through as-is.`);
			result = err;
			break;
		};
		case "EACCES": {
			result = new LeafPermDenied(`Failed to spawn '${source}': Permission denied (os error ${toErrorNumber(codeNumber)})`);
			break;
		};
		case "ENOENT": {
			result = new LeafMissing(`Failed to ${operation} '${source}': entity not found`);
			break;
		};
		case "ESRCH": {
			if (operation === "kill") {
				result = new LeafMissing("ESRCH: No such process");
			};
			break;
		};
	};
	if (result == null) result = err;
	if (result !== err && typeof code === "string") {
		result.code = code;
	};
	//console.debug(`"${code}" error translation for "process" failed.`);
	return result;
};

/** @param {string} operation
* @param {string} code
* @param {string} codeNumber
* @param {unknown} err
* @param {string} source
* @param {string} target */
export function libuvToEnv(operation, code, codeNumber, err, source) {
	assertString(operation);
	if (err == null) return;
	let pathShow;
	switch (operation) {
		default: {
			pathShow = ` '${source}'`;
		};
	};
	let result;
	switch (code) {
		case null:
		case undefined: {
			console.error(`The thrown error does not have error code embedded. It will be passed through as-is.`);
			result = err;
			break;
		};
		case "EACCES": {
			result = new LeafPermDenied(`Permission denied (os error ${toErrorNumber(codeNumber, 13)}): ${operation}${pathShow}`);
			break;
		};
		case "EINVAL": {
			result = new TypeError(`Invalid argument (os error ${toErrorNumber(codeNumber, NaN)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOENT": {
			result = new LeafMissing(`No such file or directory (os error ${toErrorNumber(codeNumber, 2)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOTDIR": {
			result = new LeafFileAsFolder(`Not a directory (os error ${toErrorNumber(codeNumber, 20)}): ${operation}${pathShow}`);
			break;
		};
	};
	if (result == null) result = err;
	if (result !== err && typeof code === "string") {
		result.code = code;
	};
	//console.debug(`"${code}" error translation for "fs" failed.`);
	return result;
};

/** @param {string} operation
* @param {string} code
* @param {string} codeNumber
* @param {unknown} err
* @param {string} source
* @param {string} target */
export function libuvToFs(operation, code, codeNumber, err, source, target) {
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
			pathShow = ` '${source}' -> '${target ?? "(not provided)"}'`;
			break;
		};
		default: {
			pathShow = ` '${source}'`;
		};
	};
	let result, skipCode = false;
	switch (code) {
		case null:
		case undefined: {
			console.error(`The thrown error does not have error code embedded. It will be passed through as-is.`);
			result = err;
			break;
		};
		case "EACCES": {
			result = new LeafPermDenied(`Permission denied (os error ${toErrorNumber(codeNumber)}): ${operation}${pathShow}`);
			break;
		};
		case "EEXIST": {
			result = new LeafExisted(`File exists (os error ${toErrorNumber(codeNumber)}): ${operation}${pathShow}`);
			break;
		};
		case "EINVAL": {
			result = new TypeError(`Invalid argument (os error ${toErrorNumber(codeNumber)}): ${operation}${pathShow}`);
			break;
		};
		case "EISDIR": {
			result = new LeafFolderAsFile(`Is a directory (os error ${toErrorNumber(codeNumber)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOENT": {
			result = new LeafMissing(`No such file or directory (os error ${toErrorNumber(codeNumber)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOTDIR": {
			result = new LeafFileAsFolder(`Not a directory (os error ${toErrorNumber(codeNumber)}): ${operation}${pathShow}`);
			break;
		};
		case "ENOTEMPTY": {
			result = new Error(`Directory not empty (os error ${toErrorNumber(codeNumber)}): ${operation}${pathShow}`);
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
			};
		};
	};
	if (result == null) result = err;
	if (skipCode === false && result !== err && typeof code === "string") {
		try {
			result.code = code;
		} catch (err) {
			console.error(`Code plant error ${err.name}: ${err.message}`);
		};
	};
	//console.debug(`"${code}" error translation for "fs" failed.`);
	return result;
};
