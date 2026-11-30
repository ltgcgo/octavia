// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	LeafStandardSink as LeafStandardSinkFull,
	LeafStandardTeleTypeInput as LeafStandardTeleTypeInputFull
} from "../../rt.node/io/stdio.mjs";

export class LeafStandardSink extends LeafStandardSinkFull {
	constructor(resourceDescriptor) {
		super(resourceDescriptor);
		delete this.writeSync;
	};
};

export class LeafStandardTeleTypeInput extends LeafStandardTeleTypeInputFull {
	constructor(resourceDescriptor) {
		super(resourceDescriptor);
		delete this.readSync;
	};
};