// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	LeafStandardSink,
	LeafStandardTeleTypeInput
} from "./stdio.mjs";

import { importNodeModule } from "../../ra.node/env/importer.mjs";
const NodeProcess = await importNodeModule("node:process");

export {
	consoleSize,
	inspect
} from "../../ra.node/io/index.mjs";

export const stderr = new LeafStandardSink(NodeProcess.stderr);
export const stdin = new LeafStandardTeleTypeInput(NodeProcess.stdin);
export const stdout = new LeafStandardSink(NodeProcess.stdout);