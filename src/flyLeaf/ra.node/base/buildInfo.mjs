// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import LeafBuildInfo from "../../common/class/buildInfo.mjs";

import { importNodeModule } from "../env/importer.mjs";
const NodeProcess = await importNodeModule("node:process");

const instanceReport = NodeProcess.report?.getReport(); // Porffor alpha 25 does not support `process.report`.

const build = new LeafBuildInfo(
	NodeProcess.platform,
	NodeProcess.arch
);
const buildEnvComponents = [];
switch (build.os) {
	case "linux": {
		if (
			typeof instanceReport?.header?.glibcVersionRuntime === "string" ||
			typeof instanceReport?.header?.glibcVersionCompiler === "string"
		) {
			buildEnvComponents.push("gnu");
		};
		break;
	};
};
if (buildEnvComponents.length > 0) {
	build.env = buildEnvComponents.join("-");
	build.target = `${build.arch}-${build.vendor}-${build.os}-${build.env}`;
};

export {
	build
};