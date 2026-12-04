// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	LeafPermStatus as LeafPermStatusI,
	LeafPermissionsBaseline
} from "../class/permission.mjs";

export const LeafPermStatus = LeafPermStatusI;
export const PermissionStatus = LeafPermStatus;

// The parent isn't directly loaded anyway.
delete LeafPermissionsBaseline.prototype.querySync;
delete LeafPermissionsBaseline.prototype.requestSync;
delete LeafPermissionsBaseline.prototype.revokeSync;
export const LeafPermissions = class LeafPermissions extends LeafPermissionsBaseline {
	constructor(hooks) {
		super(hooks);
	};
};
export const Permissions = LeafPermissions;

export const permissions = new LeafPermissions();