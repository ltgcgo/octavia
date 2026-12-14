// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

export function assertNonNull(value, argName) {
	if (value != null) return;
	throw(new TypeError(`Argument${typeof argName === "string" ? ` "${argName}"`: ""} must not be null or undefined.`));
};

export function assertString(value, argName) {
	if (typeof value === "string") return;
	throw(new TypeError(`Argument${typeof argName === "string" ? ` "${argName}"`: ""} must be a string.`));
};

export function testU8(value) {
	if (
		value.constructor === Uint8Array ||
		value.constructor === Uint8ClampedArray
	) return true;
	return false;
};
export function assertU8(value, argName) {
	if (testU8(value)) return;
	throw(new TypeError(`Argument${typeof argName === "string" ? ` "${argName}"`: ""} must be a valid Uint8Array.`));
};