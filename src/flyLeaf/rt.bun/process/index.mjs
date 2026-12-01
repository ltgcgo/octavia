// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { _leaf_copyTo_ } from "../../common/util/overlay.mjs";
import { allSystemSignals } from "../../common/constant/system.mjs";
import {
	LeafChildRunStatusModern,
	LeafCommandOutput
} from "../../common/class/process.mjs";
import { toExtendedReadable, toUint8Array } from "../../common/method/transform.mjs";
import { fileUrlToPath } from "../../common/method/normaliser.mjs";
import { fromDenoModern } from "../../rt.node/process/translate.mjs";
import {
	outputIsPiped,
	LeafToNodeIoMode
} from "../../rt.node/process/common.mjs";
import { toBunCmd } from "./transform.mjs";

import { env } from "../../ra.node/env/index.mjs";

export {
	kill
} from "../../rt.node/process/index.mjs";

/** @type {import("../../../libs/bun-types@oven-sh/bun.ns.d.ts").Bun} */
const Bun = self.Bun; // Because TS LS is a [redacted] moron.

/** @template {import("../../leaf.full/index.d.mts").LeafCommandOptions} T */
export const LeafChildProcess = class LeafChildProcess {
	/** @type {Bun.Subprocess<
	* LeafToNodeIoMode[T["stdin"]],
	* LeafToNodeIoMode[T["stdout"]],
	* LeafToNodeIoMode[T["stderr"]]
	>} */
	#child;
	/** @type {import("../../leaf.full/index.d.mts").LeafCommandOutput<"spawn", T>?} */
	#output;
	/** @type {import("../../leaf.full/leaf.full/conventions.d.mts").ExtendedReadableByteStream} */
	#se;
	/** @type {WritableStream<Uint8Array>?} */
	#si;
	/** @type {import("../../leaf.full/leaf.full/conventions.d.mts").ExtendedReadableByteStream} */
	#so;
	/** @type {number} */
	pid;
	/** @type {Promise<import("../../leaf.full/index.d.mts").LeafChildRunStatusModern>} */
	status;
	get stderr() {
		if (this.#se == null) {
			throw(new TypeError("Cannot get 'stderr': 'stderr' is not piped"));
		} else {
			return this.#se;
		};
	};
	get stdin() {
		if (this.#si == null) {
			throw(new TypeError("Cannot get 'stdin': 'stdin' is not piped"));
		} else {
			return this.#si;
		};
	};
	get stdout() {
		if (this.#so == null) {
			throw(new TypeError("Cannot get 'stdout': 'stdout' is not piped"));
		} else {
			return this.#so;
		};
	};
	/** @param {string|URL} command
	* @param {string[]?} args
	* @param {T} options */
	constructor(command, args, options) {
		const upThis = this;
		const translatedOptions = fromDenoModern(options, false);
		translatedOptions.cmd = toBunCmd(
			fileUrlToPath(command), args
		);
		if (!options?.clearEnv) {
			_leaf_copyTo_(translatedOptions.env, env.toObject());
		};
		let childDone;
		upThis.status = new Promise((resolve) => {
			childDone = resolve;
		});
		const child = Bun.spawn(translatedOptions);
		upThis.pid = child.pid;
		upThis.#child = child;
		child.exited.then((code) => {
			childDone(new LeafChildRunStatusModern(
				code ?? child.exitCode,
				child.signalCode
			));
		});
		if (Symbol.asyncDispose) {
			upThis[Symbol.asyncDispose] = async () => {
				if (child.exitCode != null) return;
				upThis.kill();
				await upThis.status;
			};
		};
		if (child.stdin != null && typeof child.stdin !== "number") {
			upThis.#si = new WritableStream({
				"start": (controller) => {
					child.stdin.start();
				},
				"write": async (chunk, controller) => {
					if (
						ArrayBuffer.isView(chunk) ||
						chunk?.constructor === ArrayBuffer
					) {
						await child.stdin.write(chunk);
					} else {
						const newError = new TypeError(`Expected ArrayBuffer or ArrayBufferView for write chunk`);
						await child.stdin.end(newError);
						throw(newError);
					};
				},
				"close": async () => {
					await child.stdin.end();
				},
				"abort": async (reason) => {
					await child.stdin.end(reason);
				}
			});
		};
		if (child.stdout != null && typeof child.stdout !== "number") {
			upThis.#so = toExtendedReadable(child.stdout);
		};
		if (child.stderr != null && typeof child.stderr !== "number") {
			upThis.#se = toExtendedReadable(child.stderr);
		};
	};
	/** @param {import("../../leaf.full/index.d.mts").LeafSystemSignal} signal */
	kill(signal = "SIGTERM") {
		if (allSystemSignals.has(signal) || typeof signal === "number") {
			this.#child.kill(signal);
		} else {
			throw(new TypeError(`Invalid signal: ${signal}`));
		};
	};
	async output() {
		const upThis = this;
		if (upThis.#output) return upThis.#output;
		await upThis.status;
		const result = new LeafCommandOutput(
			upThis.#child.exitCode,
			upThis.#child.signalCode,
			upThis.#so ? await upThis.#so.bytes() : undefined,
			upThis.#se ? await upThis.#se.bytes() : undefined,
		);
		upThis.#output = result;
		return result;
	};
	ref() {
		this.#child.ref();
	};
	unref() {
		this.#child.unref();
	};
};
export const ChildProcess = LeafChildProcess;

const internalWaitOutput = async (translatedOptions) => {
	let result;
	try {
		result = Bun.spawn(translatedOptions);
		const code = await result.exited;
		return new LeafCommandOutput(
			code ?? result.exitCode,
			result.signalCode,
			outputIsPiped(options.stdout) && result.stdout ? await result.stdout.blob() : undefined,
			outputIsPiped(options.stderr) && result.stderr ? await result.stderr.blob() : undefined
		);
	} catch (err) {
		if (result) {
			try {
				result.kill("SIGKILL");
			} catch (err) {};
		};
		throw(err);
	};
};
const internalWaitOutputSync = (translatedOptions) => {
	let result;
	try {
		result = Bun.spawnSync(translatedOptions);
		return new LeafCommandOutput(
			result.exitCode,
			result.signalCode,
			result.stdout && toUint8Array(result.stdout),
			result.stderr && toUint8Array(result.stderr)
		);
	} catch (err) {
		if (result) {
			try {
				result.kill("SIGKILL");
			} catch (err) {};
		};
		throw(err);
	};
};

/** @template {import("../../leaf.full/index.d.mts").LeafCommandOptions} T */
export const LeafCommand = class LeafCommand {
	/** @type {string|URL} */
	#command;
	/** @type {T} */
	#options;
	#assertCmd() {
		if (
			typeof this.#command !== "string" &&
			!(this.#command instanceof URL)
		) throw(new TypeError("missing field `cmd`"));
	};
	/** @param {string|URL} command
	* @param {T} options */
	constructor(command, options) {
		this.#command = command;
		this.#options = options ?? {};
	};
	spawn() {
		this.#assertCmd();
		return new LeafChildProcess(
			this.#command,
			this.#options?.args,
			this.#options
		);
	};
	async output() {
		const upThis = this;
		upThis.#assertCmd();
		const options = upThis.#options;
		if (options?.stdin === "piped") {
			throw(new TypeError("Piped stdin is not supported for this function, use 'Deno.Command.spawn()' instead"));
		};
		const translatedOptions = fromDenoModern(options, true);
		translatedOptions.cmd = toBunCmd(
			fileUrlToPath(upThis.#command),
			deepUnwrap(upThis.#options?.args)
		);
		if (!options?.clearEnv) {
			_leaf_copyTo_(translatedOptions.env, env.toObject());
		};
		return await internalWaitOutput(translatedOptions);
	};
	outputSync() {
		const upThis = this;
		upThis.#assertCmd();
		const options = upThis.#options;
		if (options?.stdin === "piped") {
			throw(new TypeError("Piped stdin is not supported for this function, use 'Deno.Command.spawn()' instead"));
		};
		const translatedOptions = fromDenoModern(options, true);
		translatedOptions.cmd = toBunCmd(
			fileUrlToPath(upThis.#command),
			deepUnwrap(upThis.#options?.args)
		);
		if (!options?.clearEnv) {
			_leaf_copyTo_(translatedOptions.env, env.toObject());
		};
		return internalWaitOutputSync(translatedOptions);
	};
};
export const Command = LeafCommand;

/** @param {string|URL} command
* @param {import("../../leaf.full/index.d.mts").LeafCommandOptions} options */
export function spawn(command, optionOrArgs, options) {
	/** @type {string[]?} */
	let args;
	if (optionOrArgs instanceof Array) {
		args = optionOrArgs;
		options = options ?? {};
	} else if (options == null) {
		options = optionOrArgs ?? {};
		optionOrArgs = undefined;
		args = options.args;
	};
	return new LeafChildProcess(command, args, options);
};

/** @param {string|URL} command
* @param {import("../../leaf.full/index.d.mts").LeafCommandOptions} options
* @returns {Promise<import("../../leaf.full/index.d.mts").LeafCommandOutput>} */
export async function spawnAndWait(command, optionOrArgs, options) {
	/** @type {string[]?} */
	let args;
	if (optionOrArgs instanceof Array) {
		args = optionOrArgs ?? [];
		options = options ?? {};
	} else if (options == null) {
		options = optionOrArgs ?? {};
		optionOrArgs = undefined;
		args = options.args ?? [];
	};
	if (options?.stdin === "piped") {
		throw(new TypeError("Piped stdin is not supported for this function, use 'Deno.Command.spawn()' instead"));
	};
	const translatedOptions = fromDenoModern(options, true);
	translatedOptions.cmd = toBunCmd(
		fileUrlToPath(command), args
	);
	if (!options?.clearEnv) {
		_leaf_copyTo_(translatedOptions.env, env.toObject());
	};
	return await internalWaitOutput(translatedOptions);
};

/** @param {string|URL} command
* @param {import("../../leaf.full/index.d.mts").LeafCommandOptions} options */
export function spawnAndWaitSync(command, optionOrArgs, options) {
	/** @type {string[]?} */
	let args;
	if (optionOrArgs instanceof Array) {
		args = optionOrArgs ?? [];
		options = options ?? {};
	} else if (options == null) {
		options = optionOrArgs ?? {};
		optionOrArgs = undefined;
		args = options.args ?? [];
	};
	if (options?.stdin === "piped") {
		throw(new TypeError("Piped stdin is not supported for this function, use 'Deno.Command.spawn()' instead"));
	};
	const translatedOptions = fromDenoModern(options, true);
	translatedOptions.cmd = toBunCmd(
		fileUrlToPath(command), args
	);
	if (!options?.clearEnv) {
		_leaf_copyTo_(translatedOptions.env, env.toObject());
	};
	return internalWaitOutputSync(translatedOptions);
};