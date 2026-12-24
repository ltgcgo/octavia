// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

export function readonly(object, key, value) {
	Object.defineProperty(object, key, {
		"configurable": false,
		"enumerable": true,
		"writable": false,
		value
	});
	return object;
};