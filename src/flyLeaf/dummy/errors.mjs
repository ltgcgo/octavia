// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** @param {Function} func */
const displayError = function (func) {
	try {
		func();
	} catch (err) {
		console.error(`${err.name}: ${err.message}`);
	};
};

displayError(function () {
	console.debug(Deno.consoleSize()); // How the hell can I detach TTY?
});
displayError(function () {
	console.debug(Deno.kill(11451419, "SIGHORNYDEER"));
});