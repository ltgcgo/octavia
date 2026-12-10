// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

export {}

/** The fake web APIs used only to make Deno stop complaining. */
declare global {
	/** [MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebSocketStream) */
	interface WebSocketStream {}
}