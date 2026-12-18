// 2022-2026 © Lightingale Community, Octavia Author(s)
// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/// <reference path="../../leaf.async/index.d.mts" />

// What's internal to Fly Leaf.

import {
	KeyDuration,
	KeyEmbedError,
	KeyEntryState,
	KeyRunCount,
	KeyStartAt,
	LeafBenchmarkSession,
	LeafCheckSession,
	ValidatorInternalText
} from "../class/validate.mjs";
import { isBellActive } from "../util/bellBase.mjs";
import { splitArgs } from "../util/validate.mjs";
import * as messages from "./validateBase.mjs";

const debugMode = true;
const deepDebug = false;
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
const hookEachAfter = []; // Stack.
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookAllBefore = []; // Queue. Only use this with Belladonna!
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookAllAfter = []; // Stack. Only use this with Belladonna!
const registered = []; // Queue. Only use this with Belladonna!
let currentContext;
/** @type {[string, Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>, Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry]?} */
let currentFull;
let currentJob = Promise.resolve(); // Only use this without Belladonna!

const normaliseDuration = (time = 0) => {
	if (time > 0) {
		const timeFactor = Math.floor(Math.log10(time) / 3);
		let timeScale = 0.001, timeUnit = "s";
		if (timeFactor < -1) {
			timeScale = 1000000;
			timeUnit = "ns";
		} else if (timeFactor < 0) {
			timeScale = 1000;
			timeUnit = "µs";
		} else if (timeFactor < 1) {
			timeScale = 1;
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
/** @template {LeafBenchmarkSession|LeafCheckSession} T
* @param {typeof T} rootClass
* @returns {T} */
const getRootContext = function (rootClass, name) {
	return new rootClass(name, self.Deno?.mainModule ?? "<internal>");
};
/** @param {0|1|2|3|4} isHook // subject, beforeAll, beforeEach, afterEach, afterAll
* @param {string} name
* @param {Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>} subject
* @param {Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry} entry
* @param {LeafBenchmarkSession|LeafCheckSession} context */
const scheduleJob = function (isHook, name, subject, entry, context) {
	currentJob = currentJob.then(async () => {
		deepDebug && console.debug([
			"subject",
			"beforeAll",
			"beforeEach",
			"afterEach",
			"afterAll"
		][isHook]);
		messages.validatorState([3, 1, 2, 4, 5][isHook]);
		if (isHook > 0) {
			await subject();
		} else {
			currentContext = context;
			context[KeyEntryState] = 1;
			for (let i = 0; i < context[KeyRunCount]; i ++) {
				try {
					context[KeyStartAt] = performance.now();
					await subject(currentContext);
					context[KeyDuration] += performance.now() - context[KeyStartAt];
					if (entry?.timeout > 0 && currentContext[KeyDuration] > entry.timeout) break;
					context[KeyEntryState] = 0;
				} catch (err) {
					let errUnion = err;
					// Test failure.
					context[KeyDuration] += performance.now() - context[KeyStartAt];
					if (entry?.retry > 0) {
						let timedOut = false;
						for (let j = 1; j <= entry.retry; j ++) {
							console.info(messages.entryCheckStop
								.replace("<name>", name)
								.replace("<status>",
									messages.statusRetry.replace("<attemptNo>", j)
								).replace("<duration>", typeof errUnion === "object" ? `Uncaught ${err.name}: ${err.message}` : `Uncaught ${JSON.stringify(errUnion) ?? errUnion?.toString() ?? "<nullish>"}`)
							);
							try {
								context[KeyStartAt] = performance.now();
								await subject(currentContext);
								context[KeyDuration] += performance.now() - context[KeyStartAt];
								if (entry?.timeout > 0 && currentContext[KeyDuration] > entry.timeout) {
									timedOut = true;
									throw(new ValidatorInternalText(`Test timed out after ${entry.timeout}ms.`));
									break;
								};
								context[KeyEntryState] = 0;
								break;
							} catch (errRetry) {
								context[KeyDuration] += performance.now() - context[KeyStartAt];
								errUnion = errRetry;
								// Retry failure.
								if (timedOut || j >= entry.retry) {
									// Failure after all retries.
									throw(errRetry);
								};
							};
						};
					} else {
						// Failure without retry.
						throw(err);
					};
				};
			};
			if (entry?.timeout > 0 && currentContext[KeyDuration] > entry.timeout) {
				// Timeout failure.
				throw(new ValidatorInternalText(`Test timed out after ${entry.timeout}ms.`));
			};
		};
		messages.validatorState(0);
	}).catch(async (err) => {
		// Collection of the actual final failure.
		context[KeyEmbedError] = err;
		failedAny = true;
		context[KeyEntryState] = 2;
		messages.validatorState(0);
	})/*.finally(async () => {
		if (isHook === 0 && context[KeyRunCount] > 0) {
			scheduleJob(isHook, name, subject, entry, context);
		};
	})*/;
};

export const runBellValidator = async () => {
	switch (validateType) {
		case 1: {
			// Benchmarks.
			break;
		};
		case 2: {
			// Checks.
			break;
		};
	};
};

// Exposed stuff.
const ValidatorInternals = {};
/** @returns {void} */
ValidatorInternals.benchExternal = function (args) {
	if (useAndTestTypeFail(1)) return;
	if (isBellActive) {
		registered.push(args);
	} else {
		const [name, subject, entry] = splitArgs.apply(null, args);
	};
};
/** @returns {void} */
ValidatorInternals.testExternal = function (args) {
	if (useAndTestTypeFail(2)) return;
	if (isBellActive) {
		registered.push(args);
	} else {
		const [name, subject, entry] = splitArgs.apply(null, args);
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
		scheduleJob(2, null, async () => {
			console.info(messages.entryCheckStart
				.replace("<name>", name)
			);
		}, null);
		if (deepDebug && hookEachBefore.length > 0) {
			console.debug(`Hooked "beforeEach", size ${hookEachBefore.length}.`);
		};
		for (const hook of hookEachBefore) {
			scheduleJob(2, null, hook, null);
		};
		const checkContext = getRootContext(LeafCheckSession, name);
		if (entry?.repeats >= 1) {
			checkContext[KeyRunCount] += Math.floor(entry.repeats);
		};
		scheduleJob(0, name, subject, entry, checkContext);
		if (deepDebug && hookEachBefore.length > 0) {
			console.debug(`Hooked "afterEach", size ${hookEachBefore.length}.`);
		};
		for (const hook of hookEachAfter) {
			scheduleJob(3, null, hook, null);
		};
		scheduleJob(3, null, async () => {
			console.info(messages.entryCheckStop
				.replace("<name>", name)
				.replace("<status>", currentContext?.[KeyEntryState] ? messages.statusFail : messages.statusOk)
				.replace("<duration>", normaliseDuration(
					currentContext ?
					currentContext[KeyDuration] : 0
				))
			);
			if (currentContext?.[KeyEmbedError]) {
				const err = currentContext[KeyEmbedError];
				const errorSharedLine = messages.entryCheckError
					.replace("<name>", name);
				let errorShown = typeof err === "object" ? (typeof err.text === "string" ? err.text : `${err.name ?? "<empty name>"}: ${err.message ?? "<empty message>"}`) : JSON.stringify(err) ?? err?.toString() ?? "<nullish>";
				console.info(messages.titleError);
				console.info(errorSharedLine);
				console.info(messages.entryCheckErrorDesc
					.replace("<error>", errorShown)
				);
				if (err.stack) {
					console.info(err.stack.replace(`${err.name}: ${err.message}\n`, ""));
				};
				console.info(messages.titleFailure);
				console.info(errorSharedLine);
				console.info("");
			};
			if (failedAny) Deno.exitCode = 1;
		}, null);
	};
};
ValidatorInternals.testBeforeAllExternal = (subject) => {
	if (isBellActive) {
		hookAllBefore.push(subject);
	} else {
		scheduleJob(1, null, subject, null);
	};
};
ValidatorInternals.testAfterAllExternal = (subject) => {
	if (isBellActive) {
		hookAllAfter.unshift(subject);
	} else {
		scheduleJob(4, null, subject, null);
	};
};
ValidatorInternals.testBeforeEachExternal = (subject) => {
	hookEachBefore.push(subject);
};
ValidatorInternals.testAfterEachExternal = (subject) => {
	hookEachAfter.unshift(subject);
};

export {
	ValidatorInternals
};