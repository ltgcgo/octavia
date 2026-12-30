// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { getTranslatedDefault } from "../../common/method/process.mjs";

/** @type {Map<import("../../leaf.full/index.d.mts").LeafStdIoMode, "pipe"|"inherit"|"ignore">} */
export const stdioModeMap = new Map();
stdioModeMap.set("inherit", "inherit");
stdioModeMap.set("null", "ignore");
stdioModeMap.set("piped", "pipe");

export const stdioDefault = getTranslatedDefault(stdioModeMap);

/** @satisfies {Record<import("../../leaf.full/index.d.mts").NodeStdIoMode, import("../../leaf.full/index.d.mts").LeafStdIoMode>} */
export const LeafFromTxikiIoMode = {
	"inherit": "inherit",
	"pipe": "piped",
	"ignore": "null"
};
/** @satisfies {Record<import("../../leaf.full/index.d.mts").LeafStdIoMode, import("../../leaf.full/index.d.mts").TxikiStdIoMode>} */
export const LeafToTxikiIoMode = {
	"inherit": "inherit",
	"piped": "pipe",
	"null": "ignore"
};

export const signalFromId = await (async () => {
	try {
		//console.info(0);
		const test = tjs.spawn([
			"kill", "-l"
		], {
			"stdin": "ignore",
			"stdout": "pipe",
			"stderr": "pipe"
		});
		//console.info(1);
		const exitStatus = await test.wait();
		//console.info(2);
		if (exitStatus.exit_status !== 0) throw(exitStatus);
		//console.info(3);
		const result = [undefined];
		for (const e of (await test.stdout.text()).replaceAll("\n", " ").split(" ")) {
			if (e?.length > 0) {
				result.push(`SIG${e}`);
			} else {
				result.push(undefined);
			};
		};
		//console.info(4);
		if (false) {
			for (let i = 0; i < result.length; i ++) {
				const e = result[i];
				if (!e) continue;
				console.info(`${i} - ${e}`);
			};
		};
		return result;
	} catch (err) {};
	return [undefined, "SIGHUP", "SIGINT", "SIGQUIT", "SIGILL", "SIGTRAP", "SIGABRT", undefined, "SIGFPE", "SIGKILL", undefined, "SIGSEGV", undefined, "SIGPIPE", "SIGALRM", "SIGTERM", undefined, undefined, undefined, undefined, undefined, "SIGTTIN", "SIGTTOU", undefined, "SIGXCPU", "SIGXFSZ", "SIGVTALRM", "SIGPROF", "SIGWINCH"];
})();