// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	SymbolMixedAsyncParadigmResult
} from "../constant/system.mjs";
import {
	readonly
} from "../method/objectProp.mjs";

export const KeyBelladonnaSignal = Symbol("BelladonnaSignal");
export const LeafSettings = class LeafSettings {
	// Constants.
	BELL_ABSENT = 0;
	BELL_SIGNAL = 1;
	BELL_ACTIVE = 2;
	PROP_UNSET = 0;
	PROP_FALSE = -1;
	PROP_TRUE = 1;
	// Properties.
	[KeyBelladonnaSignal] = this.BELL_ABSENT;
	/** @type {Promise<void>} */
	[SymbolMixedAsyncParadigmResult];
	/** @returns {0|1|2} */
	get belladonna() {
		return this[KeyBelladonnaSignal];
	};
	/** @type {boolean} */
	globalDebug = false;
	/** @type {-1|0|1} */
	useNativeValidator = 0;
	/** @param {import("../../leaf.async/index.d.mts").LeafEnv} env
	* @param {import("../../leaf.async/index.d.mts").LeafPermissions?} permissions */
	constructor(env, permissions) {
		const upThis = this;
		if (!env) {
			upThis[SymbolMixedAsyncParadigmResult] = Promise.reject();
			throw(new TypeError("Environment variable objects are required."));
		};
		upThis[SymbolMixedAsyncParadigmResult] = (async () => {
			if (permissions) {
				const result = await permissions.query({
					"name": "env"
				});
				if (result.state !== "granted") return;
			};
			if (parseFloat(env.get("BELL_EXISTS")) > 0) {
				upThis[KeyBelladonnaSignal] = upThis.BELL_SIGNAL;
			};
			if (parseFloat(env.get("GLOBAL_DEBUG")) > 0) {
				readonly(upThis, "globalDebug", true);
			} else {
				readonly(upThis, "globalDebug", false);
			};
			if (env.get("LEAF_NATIVE_VALIDATOR")?.length > 0) {
				if (parseFloat(env.get("LEAF_NATIVE_VALIDATOR")) > 0) {
					readonly(upThis, "useNativeValidator", 1);
				} else {
					readonly(upThis, "useNativeValidator", -1);
				};
			} else {
				readonly(upThis, "useNativeValidator", 0);
			};
		})();
	};
};