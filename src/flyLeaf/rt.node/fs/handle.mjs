// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	linuxOpenFlags
} from "../../ra.node/fs/translate.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeFs = await importNodeModule("node:fs");
const NodeStream = await importNodeModule("node:stream");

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
	#getFd() {
		if (this.#closed) return false;
		if (!this.#closedFd) {
			if (Number.isInteger(this.#fileDescriptor)) return true;
		};
		this.#fileDescriptor = NodeFs.openSync(this.#path, linuxOpenFlags(this.#flags), this.#flags?.mode);
		this.#closedFd = false;
		return true;
	};
	#closeFd() {
		if (this.#closedFd) return;
		this.#closedFd = true;
		if (Number.isInteger(this.#fileDescriptor)) {
			try {
				NodeFs.closeSync(this.#fileDescriptor);
			} catch (err) {};
			this.#fileDescriptor = undefined;
		};
	};
	/** @param {string|URL} path
	* @param {import("../../leaf.full/index.d.mts").LeafOpenOptions} flags */
	constructor(path, flags = {}) {
		this.#path = path;
		this.#flags = flags;
		this.#getFd();
	};
	close() {
		this.#closeFd();
		this.#closed = true;
	};
	get readable() {
		if (!this.#getFd()) {
			// BadResource: The stream's underlying resource was closed or consumed
			// Deno only throws that upon reading though, which just feels like a bad design decision.
			throw(new Error(`The stream's underlying resource was closed or consumed`));
		};
		const stream = NodeFs.createReadStream(this.#path, {
			"fd": this.#fileDescriptor
		});
		stream.once("close", () => {
			this.close();
		});
		return NodeStream.Readable.toWeb(stream);
	};
};
export const FsFile = LeafFsFile;