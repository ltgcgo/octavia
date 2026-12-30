"use strict";

let exitAt = Date.now() + 1000;
const show = () => {
	console.debug(globalThis?.Deno != null);
};
const thread = setInterval(() => {
	show();
	if (Date.now() > exitAt) {
		clearInterval(thread);
		return;
	};
}, 100);
show();