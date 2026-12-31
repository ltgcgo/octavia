// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

export default class LeafVersion {
	// Native Deno, in the actual Deno order.
	/** @type {string} */
	deno = "2.9.10";
	/** @type {string} */
	v8;
	/** @type {string?} */
	typescript;
	// Direct Deno-derivatives.
	/** @type {string?} */
	ende;
	// Fly Leaf extensions.
	/** Set by runtime loaders.
	* @type {string} */
	backend;
	/** Set by runtime loaders.
	* @type {string} */
	engine;
	/** Set by runtime loaders.
	* @type {string} */
	release;
	/** @type {string} */
	flyLeaf = "0.1.0";
	/** @type {boolean} */
	asyncOnly;
	/** @type {import("../../leaf.full/leaf.full/env.d.mts").DenoVersion|import("../../leaf.full/leaf.full/env.d.mts").NodeVersion} */
	versions;
	/** @param {import("../../leaf.full/leaf.full/env.d.mts").NodeVersion|undefined} nodeVersions
	* @param {import("../../leaf.full/leaf.full/env.d.mts").DenoVersion|undefined} versions  */
	constructor(nodeVersions, versions) {
		if (nodeVersions) {
			if (nodeVersions.v8) this.v8 = nodeVersions.v8;
			this.versions = nodeVersions;
		};
		if (versions) {
			if (versions.deno) this.deno = versions.deno;
			if (versions.ende) this.ende = versions.ende;
			if (versions.typescript) this.typescript = versions.typescript;
			if (versions.v8) this.v8 = versions.v8;
			if (!this.versions) {
				this.versions = versions;
			};
		};
	};
};