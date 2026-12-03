// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	LeafResourceInvalid
} from "../../common/class/error.mjs";

import {
	linuxOpenFlags,
	LeafFileInfo
} from "../../ra.node/fs/translate.mjs";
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
	/** @type {boolean} */
	#closed = false;
	/** @type {boolean} */
	#closedFd = true;
	/** @type {number} */
	#fileDescriptor;
	/** @type {import("../../leaf.full/index.d.mts").LeafOpenOptions} */
	#flags;
	/** @type {string} */
	#path;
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
	#getFd() {
		const upThis = this;
		if (upThis.#closed) return false;
		if (!upThis.#closedFd) {
			if (Number.isInteger(upThis.#fileDescriptor)) return true;
		};
		upThis.#fileDescriptor = NodeFs.openSync(upThis.#path, linuxOpenFlags(upThis.#flags), upThis.#flags?.mode);
		upThis.#closedFd = false;
		return true;
	};
	#closeFd() {
		const upThis = this;
		if (upThis.#closedFd) return;
		upThis.#closedFd = true;
		if (Number.isInteger(upThis.#fileDescriptor)) {
			try {
				NodeFs.closeSync(upThis.#fileDescriptor);
			} catch (err) {};
			upThis.#fileDescriptor = undefined;
		};
	};
	/** @param {string|URL} path
	* @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} flags */
	constructor(path, flags = {}) {
		this.#path = path;
		this.#flags = flags;
		this.#getFd();
	};
	/** @returns {ReadableStream<Uint8Array>} */
	get readable() {
		const upThis = this;
		if (upThis.#rsWHATWG) return upThis.#rsWHATWG;
		if (!upThis.#getFd()) {
			// Deno only throws that upon reading though, which just feels like a bad design decision.
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		const stream = (upThis.#rsNodeFile = NodeFs.createReadStream(upThis.#path, {
			"fd": upThis.#fileDescriptor
		}));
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
		if (!upThis.#getFd()) {
			// Deno only throws that upon reading though, which just feels like a bad design decision.
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		const stream = (upThis.#wsNodeFile = NodeFs.createWriteStream(upThis.#path, {
			"fd": upThis.#fileDescriptor
		}));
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
			upThis.#closedFd ||
			upThis.#rsNodeFile?.destroyed ||
			upThis.#rsNodeFile?.closed ||
			ClosedReadable.has(upThis.#rsNodeFile)
		) {
			if (internalToken === internalProof) return;
			throw(new LeafResourceInvalid("Bad resource ID"));
		} else {
			upThis.#closeFd();
			upThis.#closed = true;
		};
	};
	isTerminal() {
		if (!this.#getFd()) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		return NodeTTY.isatty(this.#fileDescriptor);
	};
	/** @param {import("../../leaf.full/index.d.mts").LeafSetRawOptions} options */
	setRaw(isRaw, options) {
		const upThis = this;
		if (!upThis.#getFd()) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		if (!NodeTTY.isatty(upThis.#fileDescriptor)) {
			throw(new LeafResourceInvalid(`ENOTTY: Not a typewriter`));
		};
		(upThis.#rsNodeTTY ? upThis.#rsNodeTTY : (upThis.#rsNodeTTY = NodeTTY.ReadStream(upThis.#fileDescriptor))).setRawMode(isRaw);
	};
	async stat() {
		if (!this.#getFd()) {
			throw(new LeafResourceInvalid("Bad resource ID"));
		};
		return new LeafFileInfo(await NodeAsyncFs.stat(this.#path, {
			"bigint": false,
			"throwIfNoEntry": true
		}));
	};
	statSync() {
		if (!this.#getFd()) {
			throw(new LeafResourceInvalid("Bad resource ID"));
		};
		return new LeafFileInfo(NodeFs.statSync(this.#path, {
			"bigint": false,
			"throwIfNoEntry": true
		}));
	};
	/** @returns {Promise<void>} */
	sync() {
		if (!this.#getFd()) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		return new Promise((resolve, reject) => {
			NodeFs.fsync(this.#fileDescriptor, (err) => {
				if (err) reject(err);
				resolve();
			});
		});
	};
	syncSync() {
		if (!this.#getFd()) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		NodeFs.fsyncSync(this.#fileDescriptor);
	};
	/** @returns {Promise<void>} */
	syncData() {
		if (!this.#getFd()) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		return new Promise((resolve, reject) => {
			NodeFs.fdatasync(this.#fileDescriptor, (err) => {
				if (err) reject(err);
				resolve();
			});
		});
	};
	syncDataSync() {
		if (!this.#getFd()) {
			throw(new LeafResourceInvalid(`The stream's underlying resource was closed or consumed`));
		};
		NodeFs.fdatasyncSync(this.#fileDescriptor);
	};
};
export const FsFile = LeafFsFile;