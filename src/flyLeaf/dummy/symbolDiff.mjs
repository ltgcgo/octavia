// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import * as LeafGlob from "../leaf.full/index.mjs";
import LeafDeno from "../leaf.full/index.mjs";

const allSymbols = new Set();
for (const symbol in LeafGlob) {
	switch (symbol) {
		case "_leaf_apply_":
		case "_leaf_overlay_":
		case "_leaf_yield_":
		case "default": {
			break;
		};
		default: {
			allSymbols.add(symbol);
		};
	};
};
for (const symbol in LeafDeno) {
	allSymbols.add(symbol);
};

console.debug(`Symbol                      Glob  Default Expected`);
console.debug(`----------------------------------------------`);
for (const symbol of (Array.from(allSymbols.keys())).sort()) {
	console.debug(
		`${
			(symbol ?? "").padEnd(27, " ")
		} ${
			Object.hasOwn(LeafGlob, symbol) ? "true " : "false"
		} ${
			Object.hasOwn(LeafDeno, symbol) ? "true " : "false"
		}   ${
			(
				Object.hasOwn(LeafGlob, symbol) !==
				symbol in LeafGlob._leaf_overlay_
			) ? "true " : "false"
		}`
	);
};