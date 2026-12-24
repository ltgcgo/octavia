// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { _leaf_copyTo_ } from "../common/util/overlay.mjs";
import * as LeafPolyfills from "../vergilius/ponyfill/leaf.mjs";
import { getPrintInternal, getPrintTrace } from "../vergilius/config.mjs";

export default async function loadGlobal(LeafInstance) {
	const Leaf = _leaf_copyTo_(new (class Leaf {})(), LeafInstance);
	if (!globalThis.self) globalThis.self = globalThis;
	if (!self.window) self.window = self;

	self.Leaf = Leaf;

	if (self.Ende) {
		if (!self.Deno) {
			self.Deno = self.Ende;
		};
	};
	if (self.Deno) {
		/** @type {typeof Leaf} */
		const denoGlobals = self.Deno;
		denoGlobals.version = Leaf.version;
		denoGlobals.build = Leaf.build;
		if (Leaf.version.backend === "Deno") {
			denoGlobals.refTimer = Leaf.refTimer;
			denoGlobals.unrefTimer = Leaf.unrefTimer;
		};
		if (typeof denoGlobals.run !== "function") {
			denoGlobals.run = Leaf.run;
		};
		denoGlobals.settings = Leaf.settings;
		denoGlobals.bench = Leaf.bench ?? denoGlobals.bench;
		denoGlobals.test = Leaf.test ?? denoGlobals.test;
		try {
			Object.defineProperty(denoGlobals, "mainModule", Object.getOwnPropertyDescriptor(Leaf, "mainModule"));
		} catch (err) {};
	} else {
		self.Deno = Leaf;
	};

	const printTrace = getPrintTrace(self.Deno);
	if (printTrace > 0) {
		console.debug(`[\x1b[1;37mFly Leaf\x1b[0m] Preparing clean-up...`);
	};

	// Final clean-up.
	const {init, wrapProxies} = await import("../vergilius/restrict.mjs");
	const {executeCleanUp} = await import("../vergilius/cleanUp.mjs");
	executeCleanUp(self);

	const oldGlobal = globalThis;
	init(oldGlobal.Deno);
	const oldDeno = self.Deno;
	if (printTrace > 1 || getPrintInternal()) {
		if (printTrace > 0) {
			console.debug(`[\x1b[1;37mFly Leaf\x1b[0m] Adjusting globals...`);
		};
		// So Deno/Ende makes the global "Deno" property read-only huh... Not anymore!
		delete self.Deno;
		self.Deno = wrapProxies(oldDeno, ["Deno"], {
			sniffOnly: true
		});
		if (printTrace > 3) {
			const accessThis = wrapProxies(oldGlobal, ["self"], {
				sniffOnly: true
			});
			oldGlobal.globalThis = accessThis;
			oldGlobal.window = accessThis;
			oldGlobal.self = accessThis;
		};
	};

	// Apply web polyfills when provided.
	Leaf._leaf_web_clearInterval_ && (oldGlobal.clearInterval = Leaf._leaf_web_clearInterval_);
	Leaf._leaf_web_clearTimeout_ && (oldGlobal.clearTimeout = Leaf._leaf_web_clearTimeout_);
	Leaf._leaf_web_setInterval_ && (oldGlobal.setInterval = Leaf._leaf_web_setInterval_);
	Leaf._leaf_web_setTimeout_ && (oldGlobal.setTimeout = Leaf._leaf_web_setTimeout_);

	delete Leaf._leaf_overlay_;
	delete Leaf._leaf_web_clearInterval_;
	delete Leaf._leaf_web_clearTimeout_;
	delete Leaf._leaf_web_setInterval_;
	delete Leaf._leaf_web_setTimeout_;

	if (printTrace > 3) {
		for (const key of [
			"clearInterval",
			"clearTimeout",
			"setInterval",
			//"setTimeout"
		]) {
			if (oldGlobal[key]) {
				oldGlobal[key] = wrapProxies(oldGlobal[key], [key], {
					sniffOnly: true
				});
			};
		};
	};

	// Apply web polyfills requiring the Deno global.
	_leaf_copyTo_(oldGlobal, LeafPolyfills);

	if (printTrace > 0) {
		const leafVersion = Leaf.version;
		console.debug(`[\x1b[1;37mFly Leaf\x1b[0m] Activated v${leafVersion.flyLeaf}, backend ${leafVersion.backend} v${leafVersion.release ?? "<unknown>"}, API v${leafVersion.deno}.`);
	};

	setTimeout(async () => {
		switch (Leaf.version.backend) {
			case "Node": {
				if (oldGlobal.process) {
					executeCleanUp(oldGlobal, Leaf);
				};
				break;
			};
		};
	}, 0);
};