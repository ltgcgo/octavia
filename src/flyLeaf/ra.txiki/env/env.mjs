// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	LeafEnvSnapshot
} from "../../common/class/systemInfo.mjs";
import { assertString } from "../../common/util/typeGuard.mjs";

const LeafEnv = class LeafEnv {
	delete(key) {
		assertString(key, "key");
		delete tjs.env[key];
	};
	get(key) {
		assertString(key, "key");
		const value = tjs.env[key];
		return typeof value === "string" ? value : undefined;
	};
	has(key) {
		assertString(key, "key");
		return key in tjs.env ? typeof tjs.env[key] === "string" : false;
	};
	set(key, value) {
		assertString(key, "key");
		assertString(value, "value");
		tjs.env[key] = value;
	};
	toObject() {
		let shouldCapitalise = false;
		switch (tjs.platform) {
			case "win32": {
				shouldCapitalise = true;
				break;
			};
		};
		return new LeafEnvSnapshot(
			tjs.env,
			shouldCapitalise
		);
	};
};

export const env = new LeafEnv();