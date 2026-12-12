// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { _leaf_copyTo_ } from "../../common/util/overlay.mjs";
import {
	allSystemSignals,
	SymbolMixedAsyncParadigmResult
} from "../../common/constant/system.mjs";
import {
	LeafChildRunStatusModern,
	LeafCommandOutput
} from "../../common/class/process.mjs";
import { toExtendedReadable, toUint8Array } from "../../common/method/transform.mjs";
import { fileUrlToPath } from "../../common/method/normaliser.mjs";
import { fromDenoModern } from "./translate.mjs";
import { assertCommandSync, outputIsPiped } from "./common.mjs";

import { env } from "../../ra.node/env/index.mjs";
import { deepUnwrap } from "../../vergilius/restrict.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
import { toCmd } from "../../ra.node/error/translate.mjs";
const NodeChildProcess = await importNodeModule("node:child_process");
const NodeFs = await importNodeModule("node:fs");
const NodeProcess = await importNodeModule("node:process");
const NodeStream = await importNodeModule("node:stream");

let NodeStreamConsumers;
try {
	NodeStreamConsumers = await import("node:stream/consumers");
} catch (err) {
	NodeStreamConsumers = (await import("../../common/util/consumer.mjs")).default;
};

const toTranslatedOptions = (options, isOutput) => {
	const translatedOptions = fromDenoModern(options, isOutput);
	if (!options?.clearEnv) {
		_leaf_copyTo_(translatedOptions.env, env.toObject());
	};
	return translatedOptions;
};
const refusePipedStdIn = (options) => {
	if (options?.stdin === "piped") {
		throw(new TypeError("Piped stdin is not supported for this function, use 'Deno.Command.spawn()' instead"));
	};
};
const internalWaitOutputSync = (command, args, translatedOptions) => {
	const result = NodeChildProcess.spawnSync(fileUrlToPath(command), deepUnwrap(args), translatedOptions);
	if (
		result?.error &&
		typeof result.error.signal === "undefined" &&
		typeof result.error.killed === "undefined"
	) throw(toCmd("spawn", result.error));
	return new LeafCommandOutput(
		result?.status,
		result?.signal,
		result?.stdout && toUint8Array(result.stdout),
		result?.stderr && toUint8Array(result.stderr)
	);
};

/** @template {import("../../leaf.full/index.d.mts").LeafCommandOptions} T */
export const LeafChildProcess = class LeafChildProcess {
	/** @type {NodeChildProcess.ChildProcess} */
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
	[SymbolMixedAsyncParadigmResult];
	/** @param {string|URL} command
	* @param {string[]?} args
	* @param {T} options */
	constructor(command, args, options) {
		const upThis = this;
		let childDone;
		upThis.status = new Promise((resolve) => {
			childDone = resolve;
		});
		let mixedResolve, mixedReject;
		upThis[SymbolMixedAsyncParadigmResult] = new Promise((resolve, reject) => {
			mixedResolve = resolve;
			mixedReject = reject;
		});
		//console.debug(command, args, translatedOptions);
		/** @type {NodeChildProcess.ChildProcess} */
		const child = NodeChildProcess.spawn(
			fileUrlToPath(command), deepUnwrap(args),
			toTranslatedOptions(options, false)
		);
		upThis.pid = child.pid;
		upThis.#child = child;
		child.once("error", (err) => {
			if (
				err &&
				typeof err.signal === "undefined" &&
				typeof err.killed === "undefined"
			) {
				try {
					child.kill("SIGKILL");
				} catch (err) {};
				mixedReject(toCmd("spawn", err));
			};
		});
		child.once("spawn", () => {
			mixedResolve();
		});
		child.once("close", (code, signal) => {
			childDone(new LeafChildRunStatusModern(
				code ?? child.exitCode,
				signal ?? child.signalCode
			));
		});
		if (Symbol.asyncDispose) {
			upThis[Symbol.asyncDispose] = async () => {
				if (typeof child.exitCode === "number") return;
				upThis.kill();
				await upThis.status;
			};
		};
		if (child.stdin != null) {
			upThis.#si = NodeStream.Writable.toWeb(child.stdin);
		};
		if (child.stdout != null) {
			upThis.#so = toExtendedReadable(NodeStream.Readable.toWeb(child.stdout));
		};
		if (child.stderr != null) {
			upThis.#se = toExtendedReadable(NodeStream.Readable.toWeb(child.stderr));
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
		const upThis = this;
		upThis.#assertCmd();
		assertCommandSync(upThis.#command, upThis.#options?.cwd);
		return new LeafChildProcess(
			upThis.#command,
			upThis.#options?.args,
			upThis.#options
		);
	};
	async leafSpawn() {
		const upThis = this;
		upThis.#assertCmd();
		const child = new LeafChildProcess(
			upThis.#command,
			upThis.#options?.args,
			upThis.#options
		);
		await child[SymbolMixedAsyncParadigmResult];
		return child;
	};
	output() {
		const upThis = this;
		upThis.#assertCmd();
		const options = upThis.#options;
		refusePipedStdIn(options);
		const args = deepUnwrap(upThis.#options?.args) ?? [];
		/** @type {NodeChildProcess.ChildProcess} */
		const result = NodeChildProcess.spawn(
			fileUrlToPath(upThis.#command), args,
			toTranslatedOptions(options, true)
		);
		return new Promise((resolve, reject) => {
			let stdoutBuffer = (async () => {
				// Race condition might exist, but this should plug that problem.
				if (outputIsPiped(options.stdout) && result.stdout?.readable) {
					return toUint8Array(await NodeStreamConsumers.buffer(result.stdout));
				};
			})(),
			stderrBuffer = (async () => {
				// Race condition might exist, but this should plug that problem.
				if (outputIsPiped(options.stderr) && result.stderr?.readable) {
					return toUint8Array(await NodeStreamConsumers.buffer(result.stderr));
				};
			})();
			const answer = async (code, signal) => {
				result.off("close", answer);
				resolve(new LeafCommandOutput(
					code ?? result.exitCode,
					signal ?? result.signalCode,
					outputIsPiped(options.stdout) && result.stdout ? await stdoutBuffer : undefined,
					outputIsPiped(options.stderr) && result.stderr ? await stderrBuffer : undefined
				));
			};
			result.once("error", (err) => {
				if (
					err &&
					typeof err.signal === "undefined" &&
					typeof err.killed === "undefined"
				) {
					try {
						result.kill("SIGKILL");
					} catch (err) {};
					result.off("close", answer);
					reject(toCmd("spawn", err));
				};
			});
			result.on("close", answer);
		});
	};
	outputSync() {
		const upThis = this;
		upThis.#assertCmd();
		const options = upThis.#options;
		refusePipedStdIn(options);
		const args = deepUnwrap(upThis.#options?.args) ?? [];
		try {
			return internalWaitOutputSync(
				upThis.#command, args,
				toTranslatedOptions(options, true)
			);
		} catch (err) {
			throw(toCmd("spawn", err));
		};
	};
};
export const Command = LeafCommand;

/** @param {number} pid
* @param {import("../../leaf.full/index.d.mts").LeafSystemSignal} signal */
export function kill(pid, signal = "SIGTERM") {
	if (allSystemSignals.has(signal) || typeof signal === "number") {
		switch (NodeProcess.platform) {
			case "cygwin":
			case "win32": {
				if (pid < 0) throw(new TypeError("Invalid pid"));
				// Fallthrough
			};
			default: {
				try {
					NodeProcess.kill(pid, signal);
				} catch (err) {
					throw(toCmd("spawn", err));
				};
			};
		};
	} else {
		throw(new TypeError(`Invalid signal: ${signal}`));
	};
};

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
	assertCommandSync(fileUrlToPath(command), options?.cwd);
	return new LeafChildProcess(command, args, options);
};
/** @param {string|URL} command
* @param {import("../../leaf.full/index.d.mts").LeafCommandOptions} options */
export async function leafSpawn(command, optionOrArgs, options) {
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
	const child = new LeafChildProcess(command, args, options);
	await child[SymbolMixedAsyncParadigmResult];
	return child;
};

/** @param {string|URL} command
* @param {import("../../leaf.full/index.d.mts").LeafCommandOptions} options
* @returns {Promise<import("../../leaf.full/index.d.mts").LeafCommandOutput>} */
export function spawnAndWait(command, optionOrArgs, options) {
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
	refusePipedStdIn(options);
	return new Promise((resolve, reject) => {
		const child = NodeChildProcess.execFile(fileUrlToPath(command), deepUnwrap(args), toTranslatedOptions(options, true), (err, stdout, stderr) => {
			if (
				err &&
				typeof err.signal === "undefined" &&
				typeof err.killed === "undefined"
			) {
				try {
					child.kill("SIGKILL");
				} catch (err) {};
				reject(toCmd("spawn", err));
			};
			resolve(new LeafCommandOutput(
				child.exitCode,
				child.signalCode,
				outputIsPiped(options.stdout) ? toUint8Array(stdout) : undefined,
				outputIsPiped(options.stderr) ? toUint8Array(stderr) : undefined
			));
		});
		(async () => {
			if (options.stdout !== "inherit") return;
			if (NodeProcess.stdout.closed) return;
			for await (const buffer of child.stdout) {
				if (NodeProcess.stdout.closed) break;
				NodeFs.writeSync(NodeProcess.stdout.fd, buffer);
			};
		})();
		(async () => {
			if (options.stderr !== "inherit") return;
			if (NodeProcess.stderr.closed) return;
			for await (const buffer of child.stderr) {
				if (NodeProcess.stderr.closed) break;
				NodeFs.writeSync(NodeProcess.stderr.fd, buffer);
			};
		})();
	});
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
	refusePipedStdIn(options);
	try {
		return internalWaitOutputSync(
			command, args,
			toTranslatedOptions(options, true)
		);
	} catch (err) {
		throw(toCmd("spawn", err));
	};
};