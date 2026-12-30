// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { WindowsPosixTest } from "../class/matchers.mjs";
import {
	toDenoOs,
	toLtgcArch
} from "./ambient.mjs";

/** @typedef {object} ChildCommandHandle
* @property {ReadableStream<Uint8Array>|Uint8Array|string} [stdout]
 */

/** @typedef {(command: string, args?: string[]) => Promise<ChildCommandHandle>} ChildSpawner
* @typedef {(handle: ChildCommandHandle) => Promise<string>} StdOutTextReader
* @typedef {(key: string) => string|undefined} EnvVarGetter */

// The pain starts below. Fuck you Txiki and Andromeda for requiring this in the first place!

/** Because certain runtimes don't implement native platform information getter, this will have to suffice for those specific runtimes.
* - Attempt to run `cmd.exe /d /c ver` first. If succeeds and its output starts with `"Microsoft Windows "`, it is Windows.
* - Regardless of the `cmd.exe` test succeeds or not, `uname -s` shall be run next with its output read.
* - If neither succeeds, report `"unknown"`.
* - If the first and the second step both succeeds, and the text starts with `cygwin_`, `msys_` or `mingw`, it is `"cygwin"`, otherwise `"windows"`.
* - If the first succeeds but the second fails, it is `"windows"`.
* - If the first fails and the second succeeds, remap and test result with `toDenoOs()`.
* @param {ChildSpawner?} spawn
* @param {StdOutTextReader?} stdoutText
* @returns {Promise<import("../../leaf.full/index.d.mts").LeafOSID>} */
export const guessOs = async function (spawn, stdoutText) {
	if (globalThis.navigator?.userAgentData?.platform) {
		//console.debug(navigator.userAgentData.platform);
		const dataSheetQuery = toDenoOs(navigator.userAgentData.platform.toLowerCase());
		if (typeof dataSheetQuery === "string") return dataSheetQuery;
	} else if (globalThis.navigator?.platform) {
		//console.debug(navigator.platform);
		const dataSheetQuery = toDenoOs(navigator.platform.match(/^(?<os>[\w\d]+)/i)?.groups.os?.toLowerCase());
		if (typeof dataSheetQuery === "string") return dataSheetQuery;
	};
	if (
		typeof spawn !== "function" ||
		typeof stdoutText !== "function"
	) return "unknown";
	//console.debug("Fallback detection started.");
	let windowsVerdict;
	try {
		windowsVerdict = await stdoutText(await spawn("cmd", ["/d", "/c", "ver"])) || undefined;
	} catch (err) {};
	let posixVerdict;
	try {
		posixVerdict = await stdoutText(await spawn("uname", ["-s"])) || undefined;
	} catch (err) {};
	if (windowsVerdict?.toLowerCase().indexOf("microsoft windows ") === 0) {
		return typeof posixVerdict === "string" ? "cygwin" : "windows";
	} else {
		if (typeof posixVerdict === "string") {
			posixVerdict = posixVerdict.toLowerCase();
			const dataSheetQuery = toDenoOs(posixVerdict);
			if (typeof dataSheetQuery === "string") return dataSheetQuery;
			if (WindowsPosixTest.test(posixVerdict)) return "cygwin";
			return "unknown";
		} else {
			return "unknown";
		};
	};
};

/** Because certain runtimes don't implement native platform information getter, this will have to suffice for those specific runtimes.
* - Attempt to run `uname -m` first. If it succeeds, map that with `toLtgcArch()` and return.
* - If the first step failed, attempt to read the `PROCESSOR_ARCHITECTURE` environment variable. If it succeeds, map that with `toLtgcArch()` and return.
* - If the second step failed, attempt to run PowerShell with `[Console]::WriteLine([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture)`. If it succeeds, map that with `toLtgcArch()` and return.
* - If none succeeds, report `"unknown"`.
* @param {ChildSpawner} spawn
* @param {StdOutTextReader} stdoutText
* @param {EnvVarGetter} getEnv
* @returns {Promise<import("../../leaf.full/index.d.mts").LeafArchLTGC>} */
export const guessArch = async function (spawn, stdoutText, getEnv) {
	if (
		typeof spawn !== "function" ||
		typeof stdoutText !== "function"
	) return "unknown";
	try {
		const queryText = await stdoutText(
			await spawn("uname", ["-m"])
		);
		const dataSheetQuery = toLtgcArch(queryText);
		//console.debug(queryText, dataSheetQuery);
		if (typeof dataSheetQuery === "string") return dataSheetQuery;
	} catch (err) {
		console.error(err);
	};
	if (typeof getEnv === "function") {
		try {
			const dataSheetQuery = toLtgcArch(getEnv("PROCESSOR_ARCHITECTURE"));
			if (typeof dataSheetQuery === "string") return dataSheetQuery;
		} catch (err) {
			//console.error(err);
		};
	};
	const pwshArgs = ["-Command", "[Console]::WriteLine([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture)"];
	try {
		const dataSheetQuery = toLtgcArch(await stdoutText(
			await spawn("powershell.exe", pwshArgs)
		));
		if (typeof dataSheetQuery === "string") return dataSheetQuery;
	} catch (err) {
		//console.error(err);
	};
	try {
		const dataSheetQuery = toLtgcArch(await stdoutText(
			await spawn("pwsh.exe", pwshArgs)
		));
		if (typeof dataSheetQuery === "string") return dataSheetQuery;
	} catch (err) {
		//console.error(err);
	};
	return "unknown";
};