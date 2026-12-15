// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

// Hardlink this file from `../common/util/globalExporter.mjs`.

"use strict";

import { _leaf_yield_ } from "../common/util/overlay.mjs";

export * from "./export.mjs";

import * as leafGlobalBase from "./export.mjs";
const defaultExports = _leaf_yield_(leafGlobalBase, leafGlobalBase._leaf_overlay_);
if (Symbol.toStringTag) {
	defaultExports[Symbol.toStringTag] = "Leaf";
};

// Place the actual validation implementations below, including native ones.

export default defaultExports;