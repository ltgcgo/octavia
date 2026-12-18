// 2022-2026 © Lightingale Community, Octavia Author(s)
// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/// <reference path="../../leaf.async/index.d.mts" />

export const KeyStartAt = Symbol("StartsAt");
export const KeyDuration = Symbol("Duration");
export const KeyEmbedError = Symbol("EmbedError");
export const KeyEntryState = Symbol("EntryState");
export const KeyRunCount = Symbol("RunCount");

/** @template T */
export class ValidatorInternalText {
	/** @type {T} */
	text;
	/** @param {T} e */
	constructor(e) {
		this.text = e;
	};
};

/** @implements {Leaf.LeafBaseSession} */
export class LeafBaseSession {
	/** @type {number} */
	[KeyStartAt];
	/** @type {number} */
	[KeyDuration] = 0;
	/** @type {Error?} */
	[KeyEmbedError];
	/** - `0`: Passed.
	* - `1`: Running.
	* - `2`: Failed.
	* - `3`: Unrun.
	* @type {0|1|2|3} */
	[KeyEntryState] = 3;
	[KeyRunCount] = 1;
	/** @type {string} */
	name;
	/** @type {string} */
	origin;
	constructor(name, origin) {
		this.name = name;
		this.origin = origin;
	};
};

/** @implements {Leaf.LeafBenchmarkSession} */
export class LeafBenchmarkSession extends LeafBaseSession {
	start() {
		this[KeyStartAt] = performance.now();
	};
	end() {
		this[KeyDuration] = performance.now();
	};
	constructor(name, origin) {
		super(name, origin);
	};
};

/** @implements {Leaf.LeafBenchmarkSession} */
export class LeafCheckSession extends LeafBaseSession {
	parent;
	constructor(name, origin, parent) {
		super(name, origin);
		if (parent) this.parent = parent;
	};
};