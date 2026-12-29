// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { IsAPathQDOS, IsPathAbsolute } from "../class/matchers.mjs";

/** Used for path and scope resolution.
* - `/abc/def/` + `/abc/ghi.txt` → `../ghi.txt`
* - `/abc/def` + `/abc/ghi.txt` → `./ghi.txt`
* @param {string} root
* @param {string} target */
export function toRelativePath(root, target) {
	if (
		!IsPathAbsolute.test(root) ||
		!IsPathAbsolute.test(target)
	) throw(new TypeError("Input paths are not both absolute."));
	if (
		IsAPathQDOS.test(root) !== IsAPathQDOS.test(target)
	) throw(new TypeError("Cannot mix QDOS paths with POSIX paths."));
	if (
		IsAPathQDOS.test(root) &&
		root[0].toLowerCase() !== target[0].toLowerCase()
	) throw(new TypeError("QDOS drive letter mismatch."));
	const splitRoot = root.split(/[\\/]/g);
	const splitTarget = target.split(/[\\/]/g);
	splitRoot.pop();
	const maxDepth = Math.min(splitRoot.length, splitTarget.length - 1);
	let matchedDepth = 1;
	for (let depth = 1; depth < maxDepth; depth ++) {
		//console.debug(splitRoot[depth], splitTarget[depth]);
		if (splitRoot[depth] === splitTarget[depth]) {
			matchedDepth ++;
		} else {
			break;
		};
	};
	const parentDepth = splitRoot.length - matchedDepth;
	return `${parentDepth > 0 ? "../".repeat(parentDepth) : "./"}${splitTarget.slice(matchedDepth).join("/")}`;
};

/** The input should be the pre-processed result.
* @param {import("../../leaf.async/index.d.mts").LeafImportMap} imap
* @returns {string|undefined} */
export function resolveSpecifier(imap, specifier) {};