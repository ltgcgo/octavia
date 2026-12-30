// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { allSystemSignals } from "../../common/constant/system.mjs";
import { build } from "../base/buildInfo.mjs";
import { toCmd } from "../error/translate.mjs";
import {
	signalFromId
} from "./common.mjs";

export * from "./spawn.mjs";

export const kill = function (pid, signal) {
	if (typeof signal === "number") {
		const query = signalFromId[signal];
		if (query == null) throw(new TypeError(`Invalid numeric signal: ${signal}`));
		signal = query;
	};
	if (allSystemSignals.has(signal)) {
		switch (build.os) {
			case "cygwin":
			case "windows": {
				if (pid < 0) throw(new TypeError("Invalid pid"));
				// Fallthrough.
			};
			default: {
				try {
					tjs.kill(pid, signal);
				} catch (err) {
					throw(toCmd("kill", err));
				};
			};
		};
	} else {
		throw(new TypeError(`Invalid signal: ${signal}`));
	};
};