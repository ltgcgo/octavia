// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

export async function importTxikiModule(specifier) {
	//console.debug(`Import: ${specifier}`);
	if (
		typeof specifier !== "string" ||
		specifier.indexOf("tjs:") < 0
	) {
		throw(new TypeError(`Txiki modules expected.`));
	};
	try {
		const module = await import(specifier);
		if (module.default) return module.default
		else return module;
	} catch (err) {};
	//throw(new RangeError(`No supported resolver has been found for the internal module "${specifier}".`));
};