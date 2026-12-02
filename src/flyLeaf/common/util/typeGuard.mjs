// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

export function assertString(value) {
	if (typeof value === "string") return;
	throw(new TypeError(`Argument must be a string.`));
};

export function testU8(value) {
	if (
		value.constructor === Uint8Array ||
		value.constructor === Uint8ClampedArray
	) return true;
	return false;
};
export function assertU8(value) {
	if (testU8(value)) return;
	throw(new TypeError(`Argument must be a valid Uint8Array.`));
};