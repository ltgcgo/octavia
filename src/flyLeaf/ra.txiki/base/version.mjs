// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import LeafVersion from "../../common/class/version.mjs";

export const version = new LeafVersion(self.tjs?.engine?.versions);
version.backend = "Txiki";
version.engine = "QuickJS";
version.release = self.tjs?.version;