// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** @typedef {object} ChildCommandHandle
* @property {ReadableStream<Uint8Array>|Uint8Array} [stdout]
 */

/** @typedef {(command: string, args?: string[]) => Promise<ChildCommandHandle>} ChildSpawner
* @typedef {(handle: ChildCommandHandle) => Promise<string>} StdOutTextReader
* @typedef {(key: string) => string|undefined} EnvVarGetter */

// The pain starts below. Fuck you Txiki and Andromeda.

/** Because certain runtimes don't implement native platform information getter, this will have to suffice for those specific runtimes.
* - Attempt to run `cmd.exe /d /c ver` first. If succeeds and its output starts with `"Microsoft Windows "`, it is Windows.
* - Regardless of the `cmd.exe` test succeeds or not, `uname -s` shall be run next with its output read.
* - If neither succeeds, report `"unknown"`.
* - If the first and the second step both succeeds, and the text starts with `cygwin_`, `msys_` or `mingw`, it is `"cygwin"`, otherwise `"windows"`.
* - If the first succeeds but the second fails, it is `"windows"`.
* - If the first fails and the second succeeds, remap and test result with `toDenoOs()`.
* @param {ChildSpawner} spawn
* @param {StdOutTextReader} stdoutText
* @returns {string} */
export const guessOs = async function (spawn, stdoutText) {};

/** Because certain runtimes don't implement native platform information getter, this will have to suffice for those specific runtimes.
* - Attempt to run `uname -m` first. If it succeeds, map that with `toLtgcArch()` and return.
* - If the first step failed, attempt to read the `PROCESSOR_ARCHITECTURE` environment variable. If it succeeds, map that with `toLtgcArch()` and return.
* - If the second step failed, attempt to run PowerShell with `[Console]::WriteLine([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture)`. If it succeeds, map that with `toLtgcArch()` and return.
* - If none succeeds, report `"unknown"`.
* @param {ChildSpawner} spawn
* @param {StdOutTextReader} stdoutText
* @param {EnvVarGetter} getEnv
* @returns {string} */
export const guessArch = async function (spawn, stdoutText, getEnv) {};