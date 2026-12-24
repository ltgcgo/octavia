// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/// <reference path="../../leaf.async/index.d.mts" />

// What's visible via Fly Leaf.
import { ValidatorInternals } from "../constant/validate.mjs";

const debugMode = true;

/*export function bench(...args) {
	ValidatorInternals.benchExternal(args);
};*/

export function test(...args) {
	ValidatorInternals.testExternal(args);
};
test.ignore = null;
test.only = null;
test.beforeAll = ValidatorInternals.testBeforeAllExternal;
test.beforeEach = ValidatorInternals.testBeforeEachExternal;
test.afterEach = ValidatorInternals.testAfterEachExternal;
test.afterAll = ValidatorInternals.testAfterAllExternal;
test.sanitizer = null;
test.each = null;