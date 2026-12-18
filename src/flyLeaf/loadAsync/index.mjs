// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import Leaf from "../leaf.async/index.mjs";
import loadGlobal from "../preload/index.mjs";

await loadGlobal(Leaf);
//console.debug(Leaf._bell_life_tlaEnd_);

// Used by helpers like Belladonna. Ignored by runtime preloaders.
export default Leaf;