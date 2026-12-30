// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { fileUrlToPath } from "../../common/method/normaliser.mjs";
import {
	LeafMemoryUsage,
	LeafSystemMemoryInfo
} from "../../common/class/systemInfo.mjs";

export * from "./env.mjs";

import { importTxikiModule } from "./importer.mjs";
import { toEnv } from "../error/translate.mjs";
import { VersionExtract } from "../../common/class/matchers.mjs";
const TxikiPath = await importTxikiModule("tjs:path");

export const addSignalListener = tjs.addSignalListener;
export const args = tjs.args.slice(3);
export const exit = tjs.exit; // Exit code writing via `Deno.exitCode` is not possible on Txiki.js.
export const mainModule = (() => {
	const provided = tjs.args[2];
	if (typeof provided !== "string") {
		return `file:///${tjs.cwd}${TxikiPath.sep}$deno$repl.mts`.replace("////", "///");
	} else {
		return `file:///${TxikiPath.join(tjs.cwd, provided)}`.replace("////", "///");
	};
})();
export const noColor = tjs.env["NO_COLOR"]?.length > 0;
export const pid = tjs.pid;
export const ppid = tjs.ppid;
export const removeSignalListener = tjs.removeSignalListener;

const releaseString = await (async () => {
	try {
		const test = tjs.spawn([
			"cmd.exe",
			"/d", "/c", "ver"
		], {
			"stdin": "ignore",
			"stdout": "pipe",
			"stderr": "pipe"
		});
		const exitStatus = await test.wait();
		if (exitStatus.exit_status !== 0) throw(exitStatus);
		const matchVersion = VersionExtract.exec(await test.stdout.text()).groups;
		if (matchVersion.version?.length > 0) return matchVersion.version;
		throw("Not Windows.");
	} catch (err) {};
	try {
		const test = tjs.spawn([
			"uname", "-r"
		], {
			"stdin": "ignore",
			"stdout": "pipe",
			"stderr": "pipe"
		});
		const exitStatus = await test.wait();
		if (exitStatus.exit_status !== 0) throw(exitStatus);
		return (await test.stdout.text()).replaceAll("\n", "");
	} catch (err) {};
	return "unknown";
})();

/** @param {string|URL} path */
export const chdir = function (path) {
	path = fileUrlToPath(path, true);
	try {
		tjs.chdir(path);
	} catch (err) {
		throw(toEnv("chdir", err, path)); // Translator later.
	};
};
export const cwd = function () {
	return tjs.cwd;
};
export const execPath = function () {
	return tjs.exePath;
};
export const gid = function () {
	return tjs.system.userInfo.groupId;
};
export const hostname = function () {
	return tjs.hostName;
};
export const loadavg = function () {
	return tjs.system.loadAvg;
};
export const memoryUsage = function () {
	// Requires native support from Txiki.js.
	// Timers block quitting with no opt-out mechanism, so periodic refreshing is not desired.
	return new LeafMemoryUsage({
		external: 0,
		heapTotal: 0,
		heapUsed: 0,
		rss: 0
	});
};
export const osRelease = function () {
	return releaseString;
};
export const osUptime = function () {
	return tjs.system.uptime;
};
export const refTimer = function () {
	// No-op. Txiki.js has no equivalent mechanism.
};
export const systemMemoryInfo = function () {
	// Requires native support from Txiki.js.
	// Timers block quitting with no opt-out mechanism, so periodic refreshing is not desired.
	return new LeafSystemMemoryInfo(0);
};
export const uid = function () {
	return tjs.system.userInfo.userId;
};
export const unrefTimer = function () {
	// No-op. Txiki.js has no equivalent mechanism.
};