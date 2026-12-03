// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	linuxOpenFlags,
	LeafFileInfo
} from "./translate.mjs";
import { SymbolAsyncReady } from "../../common/constant/system.mjs";
import {
	LeafResourceInvalid
} from "../../common/class/error.mjs";
import {
	ClosedReadable,
	toByteReadableStreamWHATWG,
	toByteWritableStreamWHATWG
} from "../../ra.node/io/stream.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");
const NodeAsyncFs = NodeFs.promises;
const NodeTTY = await importNodeModule("node:tty");

const internalProof = Symbol("InternalProof");

export const LeafFsFile = class LeafFsFile {
	#closed = false;
	/** @type {import("node:fs/promises").FileHandle|undefined} */
	#fileHandle;
	/** @type {Promise<void>} */
	[SymbolAsyncReady];
	/** @type {import("node:fs").ReadStream} */
	#rsNodeFile;
	/** @type {import("node:tty").ReadStream} */
	#rsNodeTTY;
	/** @type {ReadableStream<Uint8Array>} */
	#rsWHATWG;
	/** @type {import("node:fs").WriteStream} */
	#wsNodeFile;
	/** @type {WritableStream<Uint8Array>} */
	#wsWHATWG;
	/** @param {string|URL} path
	* @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} flags */
	async #getFh(path, flags) {
		const upThis = this;
		if (upThis.#closed) return;
		try {
			upThis.#fileHandle = await NodeAsyncFs.open(
				path,
				linuxOpenFlags(flags),
				flags?.mode
			);
		} catch (err) {
			upThis.#closed = true;
			throw(err);
		};
	};
	/** @param {string|URL} path
	* @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} flags */
	constructor(path, flags = {}) {
		this[SymbolAsyncReady] = this.#getFh(path, flags);
	};
	/** @returns {ReadableStream<Uint8Array>} */
	get readable() {
		const upThis = this;
		if (upThis.#rsWHATWG) return upThis.#rsWHATWG;
		if (upThis.#closed) {
			// Deno only throws that upon reading though, which just feels like a bad design decision.
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		const stream = (upThis.#rsNodeFile = upThis.#fileHandle.createReadStream());
		stream.once("close", () => {
			upThis.close(internalProof);
		});
		const [source, status] = toByteReadableStreamWHATWG(stream);
		upThis.#rsWHATWG = source;
		status.finally(() => {
			upThis.close(internalProof);
		});
		return source;
	};
	/** @returns {WritableStream<Uint8Array>} */
	get writable() {
		const upThis = this;
		if (upThis.#wsWHATWG) return upThis.#wsWHATWG;
		if (upThis.#closed) {
			// Deno only throws that upon reading though, which just feels like a bad design decision.
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		const stream = (upThis.#wsNodeFile = upThis.#fileHandle.createWriteStream());
		stream.once("close", () => {
			upThis.close(internalProof);
		});
		const [sink, status] = toByteWritableStreamWHATWG(stream);
		upThis.#wsWHATWG = sink;
		status.catch(() => {}).finally(() => {
			upThis.close(internalProof);
		});
		return sink;
	};
	close(internalToken) {
		const upThis = this;
		if (
			upThis.#closed ||
			upThis.#rsNodeFile?.destroyed ||
			upThis.#rsNodeFile?.closed ||
			ClosedReadable.has(upThis.#rsNodeFile)
		) {
			if (internalToken === internalProof) return;
			throw(new LeafResourceInvalid("Bad resource ID"));
		} else {
			upThis.#closed = true;
			const fd = upThis.#fileHandle?.fd;
			if (Number.isInteger(fd)) {
				try {
					NodeFs.closeSync(fd);
				} catch (err) {};
				upThis.#fileHandle = undefined;
			};
		};
	};
	isTerminal() {
		if (this.#closed) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		return NodeTTY.isatty(this.#fileHandle.fd);
	};
	/** @param {import("../../leaf.full/index.d.mts").LeafSetRawOptions} options */
	setRaw(isRaw, options) {
		const upThis = this;
		if (upThis.#closed) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		if (!NodeTTY.isatty(upThis.#fileHandle.fd)) {
			throw(new LeafResourceInvalid(`ENOTTY: Not a typewriter`));
		};
		(upThis.#rsNodeTTY ? upThis.#rsNodeTTY : (upThis.#rsNodeTTY = NodeTTY.ReadStream(upThis.#fileHandle.fd))).setRawMode(isRaw);
	};
	async stat() {
		if (this.#closed) {
			throw(new LeafResourceInvalid("Bad resource ID"));
		};
		return new LeafFileInfo(await this.#fileHandle.stat({
			"bigint": false,
			"throwIfNoEntry": true
		}));
	};
	async sync() {
		if (this.#closed) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		await this.#fileHandle.sync();
	};
	async syncData() {
		if (this.#closed) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		await this.#fileHandle.datasync();
	};
};
export const FsFile = LeafFsFile;