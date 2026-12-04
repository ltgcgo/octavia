// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import LeafDefaultExports from "../leaf.full/index.d.mts";

declare global {
	/** Only use it as a namespace, do not import this directly as this does not exist.
	*
	* The Deno global object. Reuses the existing one if the runtime provides it natively. */
	var Deno: typeof LeafDefaultExports;
	/** Only use it as a namespace, do not import this directly as this does not exist.
	*
	* The Deno global object. Direct Fly Leaf usage regardless of runtime. */
	var Leaf: typeof LeafDefaultExports;
}