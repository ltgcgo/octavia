// 2022-2026 © Lightingale Community, Octavia Author(s)
// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/// <reference path="../../leaf.async/index.d.mts" />

// What's internal to Fly Leaf.

import { isBellActive } from "../util/bellBase.mjs";
import { splitArgs } from "../util/validate.mjs";
import * as messages from "./validateText.mjs";

const debugMode = true;
/** - `0`: Undecided.
* - `1`: Benchmark.
* - `2`: Check.
* @type {0|1|2} */
let validateType = 0;
const nameTypeList = [, "benchmark", "test"];

/** @param {1|2} type */
const useAndTestTypeFail = function (type) {
	switch (type) {
		case 1:
		case 2: {
			break;
		};
		default: {
			throw(new RangeError(`Unknown target session type: ${type}.`));
		};
	};
	if (validateType === 0) {
		validateType = type;
	} else if (validateType !== type) {
		debugMode && console.error(`The current session can only be used for ${nameTypeList[validateType]}s instead of ${nameTypeList[type]}s. The invocation has been ignored.`);
		return true;
	};
	return false;
};

// The internal store.
let failedAny = false;
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookEachBefore = []; // Queue.
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookEachAfter = [
	async () => {
		if (failedAny) {
			Deno.exitCode = 1;
		};
	}
]; // Stack.
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookAllBefore = []; // Queue. Only use this with Belladonna!
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookAllAfter = []; // Stack. Only use this with Belladonna!
/** @type {import("../../leaf.async/index.d.mts").LeafCheckEntry[]|import("../../leaf.full/index.d.mts").LeafBenchmarkEntry[]} */
const registered = []; // Queue. Only use this with Belladonna!
let currentCheckStart = 0; // Only use this with checks without Belladonna!
let currentCheckEnd = 0; // Only use this with checks without Belladonna!
let currentCheckStatus = 1; // 0 (pass), 1 (running), 2 (fail)
let currentCheckError = null;
/** @type {[string, Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>, Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry]?} */
let currentFull; // Only use this without Belladonna!
let currentJob = Promise.resolve(); // Only use this without Belladonna!

const normaliseDuration = (time = 0) => {
	if (time > 0) {
		const timeFactor = Math.floor(Math.log10(time) / 3);
		let timeScale = 1, timeUnit = "s";
		if (timeFactor < -1) {
			timeScale = 1000000;
			timeUnit = "µs";
		} else if (timeFactor < 0) {
			timeScale = 1000;
			timeUnit = "ms";
		};
		let scaledTime = Math.round(time * timeScale * 1000);
		let scaledText = `${Math.floor(scaledTime / 1000)}`;
		let scaledFraction = scaledTime % 1000;
		if (scaledFraction > 0) {
			scaledText += "." + `${scaledFraction}`.padStart(3, "0");
		};
		return `${scaledText}${timeUnit}`;
	} else {
		return "0ms";
	};
};
/** @param {boolean} isHook
* @param {string} name
* @param {Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>} subject
* @param {Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry} entry */
const scheduleJob = function (isHook, name, subject, entry) {
	currentJob = currentJob.then(async () => {
		if (isHook) {
			await subject();
		} else {
			currentCheckStatus = 1;
			currentCheckError = null;
			currentCheckStart = performance.now();
			await subject();
			currentCheckEnd = performance.now();
			currentCheckStatus = 0;
		};
	}).catch(async (err) => {
		currentCheckEnd = performance.now();
		currentCheckStatus = 2;
		currentCheckError = err;
	}).finally(async () => {});
};

// Exposed stuff.
const ValidatorInternals = {
	"benchExternal": null,
	"testExternal": null
};
/** @returns {void} */
ValidatorInternals.benchExternal = function (args) {
	if (useAndTestTypeFail(1)) return;
	const [name, subject, entry] = splitArgs.apply(null, args);
	if (isBellActive) {
	} else {
	};
};
/** @returns {void} */
ValidatorInternals.testExternal = function (args) {
	if (useAndTestTypeFail(2)) return;
	const [name, subject, entry] = splitArgs.apply(null, args);
	if (isBellActive) {
	} else {
		if (entry?.ignore) {
			console.info(messages.entryCheckStart
				.replace("<name>", name)
			);
			console.info(messages.entryCheckStop
				.replace("<name>", name)
				.replace("<status>", messages.statusIgnore)
				.replace("<duration>", normaliseDuration(0))
			);
			return;
		};
		scheduleJob(true, null, async () => {
			console.info(messages.entryCheckStart
				.replace("<name>", name)
			);
		}, null);
		for (const hook of hookEachBefore) {
			scheduleJob(true, null, hook, null);
		};
		scheduleJob(false, name, subject, entry);
		for (const hook of hookEachAfter) {
			scheduleJob(true, null, hook, null);
		};
		scheduleJob(true, null, async () => {
			console.info(messages.entryCheckStop
				.replace("<name>", name)
				.replace("<status>", currentCheckStatus ? messages.statusFail : messages.statusOk)
				.replace("<duration>", normaliseDuration(currentCheckEnd - currentCheckStart))
			);
		}, null);
	};
};

export {
	ValidatorInternals
};