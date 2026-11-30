// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

export {
	LeafChildProcess, ChildProcess,
	kill,
	spawn,
	spawnAndWait
} from "../../rt.node/process/index.mjs";

import {
	LeafCommand as LeafCommandFull
} from "../../rt.node/index.mjs";

export const LeafCommand = class LeafCommand extends LeafCommandFull {
	constructor(command, options) {
		super(command, options);
		delete this.outputSync();
	};
};
export const Command = LeafCommand;