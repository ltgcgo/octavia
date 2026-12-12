// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

export {
	LeafChildProcess, ChildProcess,
	kill,
	spawn, leafSpawn,
	spawnAndWait
} from "../../rt.node/process/index.mjs";

import {
	LeafCommand as LeafCommandFull
} from "../../rt.node/index.mjs";

// The parent isn't directly loaded anyway.
delete LeafCommandFull.prototype.outputSync;
/** @template {import("../../leaf.full/index.d.mts").LeafCommandOptions} T */
export const LeafCommand = class LeafCommand extends LeafCommandFull {
	/** @param {string|URL} command
	* @param {T} options */
	constructor(command, options) {
		super(command, options);
	};
};
export const Command = LeafCommand;