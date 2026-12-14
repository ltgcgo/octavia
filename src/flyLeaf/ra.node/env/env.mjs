// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	LeafEnvSnapshot
} from "../../common/class/systemInfo.mjs";
import { assertString } from "../../common/util/typeGuard.mjs";

import { importNodeModule } from "./importer.mjs";
const NodeProcess = await importNodeModule("node:process");

const LeafEnv = class LeafEnv {
	delete(key) {
		assertString(key, "key");
		delete NodeProcess.env[key];
	};
	get(key) {
		assertString(key, "key");
		const value = NodeProcess.env[key];
		return typeof value === "string" ? value : undefined;
	};
	has(key) {
		assertString(key, "key");
		return key in NodeProcess.env ? typeof NodeProcess.env[key] === "string" : false;
	};
	set(key, value) {
		assertString(key, "key");
		assertString(value, "value");
		NodeProcess.env[key] = value;
	};
	toObject() {
		let shouldCapitalise = false;
		switch (NodeProcess.platform) {
			case "win32": {
				shouldCapitalise = true;
				break;
			};
		};
		return new LeafEnvSnapshot(
			NodeProcess.env,
			shouldCapitalise
		);
	};
};

export const env = new LeafEnv();