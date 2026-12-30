// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import LeafBuildInfo from "../../common/class/buildInfo.mjs";
import { guessArch, guessOs } from "../../common/util/platformDetect.mjs";

/** @type {import("../../leaf.async/index.d.mts").LeafBuildInfo} */
export const build = new LeafBuildInfo(
	await guessOs(),
	await guessArch()
);