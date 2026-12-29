// 2021-2022 © Lightingale Community, Minuette Author(s)
// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import {
	getIsReplSession,
	getPrintInternal,
	getPrintProxy,
	getPrintTrace,
	getPrisonWarden,
	getSkipCheck
} from "./config.mjs";

import {
	StackLineMatcher as lineLocationMatcher
} from "../common/class/matchers.mjs";
import {
	_leaf_copyTo_
} from "../common/util/overlay.mjs";

const maxStringLength = 96;
let skipCheck = getSkipCheck();
let isRepl = getIsReplSession();
let inspectTrace = getPrintTrace();
let inspectInternal = getPrintInternal();
let inspectProxy = getPrintProxy();
//let preventObtainThenAccessAtBoundary = getPrisonWarden();
const hasStackTraceLimit = Error.stackTraceLimit;
const oldCaptureStackTrace = Error.captureStackTrace;
const oldPrepareStackTrace = Error.prepareStackTrace;
const useNuclear = false; // Nuclear option.
const internalPathTester = /^(internal|node):[ _\-+.,/\\@$#~%?&=;!\w\d]*$/m;
const npmAllowlist = /\/node_modules\/ws\/lib\/[\w\-_]+\.[cm]?js$/m;
const scriptInternalSourceTester = /\/\/(?<prefix>[#@]\s*)sourceURL=(?<url>(:|[ _\-+.,/\\@$#~%?&=;!\[\]\w\d])*)(?<suffix>[ \t]*)$/gm;
const externalPathPostponed = /^(node:(async_hooks|buffer|vm|internal\/(abort_controller|blob|console\/constructor|event_target|modules\/(cjs\/loader|esm\/(module_job|loader|translators)|helpers)|perf\/observe|process\/task_queues|timers|url|util\/inspect|webstreams\/(readablestream|transformstream|util|writablestream))))$|^node:internal\/per_context\//m;
const externalNamePostponed = /new "(Request|Response)"|"(_FormData\.append|Object\.RequestInit|webidl\.converters\.(BodyInit|ByteString|DOMString|HeadersInit|XMLHttpRequestBodyInit))"|("Object\.toUSVString" as USVString)/m; // Thinking of using whitelists instead...
const externalPathImmediate = /^(REPL\d+|\[repl\]|(node:(repl|internal\/(modules\/run_main))))/m;
const externalStrictImmediate = /^(npm):/m; // Why are you using NPM if on Fly Leaf?
// /^((npm|file|https?|[A-Z]):|\/)/m The real nuclear option also includes local file path matching, which I'm not sure about whether it needs to be enabled. Likely lots of false negatives.

const blacklistedProperties = new Set([
	"prototype",
	Symbol.species // Fixes zlib panics.
]);
const silentProperties = new Set([
	Symbol.iterator // Node.js `internal:undici` SPAMS this!
]);
const blacklistedConstructors = new Set([
	// Node.js buffers will get proxied
	DataView,
	SharedArrayBuffer,
	ArrayBuffer,
	Uint8ClampedArray,
	Uint8Array,
	Int8Array,
	Uint16Array,
	Int16Array,
	Uint32Array,
	Int32Array,
	Float32Array,
	BigUint64Array,
	BigInt64Array,
	Float64Array
]);
const blacklistedExact = new Set();
if (globalThis.Buffer) {
	// Hot loop calls from Node.js (`internal:undici`).
	blacklistedExact.add(Buffer.alloc);
	blacklistedExact.add(Buffer.allocUnsafe);
	blacklistedExact.add(Buffer.allocUnsafeSlow);
	blacklistedExact.add(Buffer.concat);
	blacklistedExact.add(Buffer.from);
	blacklistedExact.add(Buffer.isBuffer);
};
if (globalThis.process) {
	process.binding && blacklistedExact.add(process.binding);
	blacklistedExact.add(process.nextTick); // Hot loop calls from Bun internals.
};
const blacklistedReturns = new Set();
globalThis.setImmediate && blacklistedReturns.add(setImmediate);

const b64Alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-";
const dummyU8 = new Uint8Array(8);
const dummyU8B64 = dummyU8.subarray(0, (dummyU8.length * 3) >>> 2);
const getRandomID = function () {
	crypto.getRandomValues(dummyU8);
	if (typeof dummyU8B64.toBase64 === "function") {
		return dummyU8B64.toBase64({"alphabet": "base64url"});
	} else {
		let result = "";
		for (const e of dummyU8) {
			result += b64Alphabet[e & 63];
		};
		return result;
	};
};

const RestrictedView = class RestrictedView {};
/** @type {WeakMap<object|Function, object|Function>} */
const unwrappedObjects = new WeakMap();
/** @type {WeakMap<object|Function, object|Function} */
const wrappedObjectCache = new WeakMap();

export function init(leaf) {
	skipCheck = getSkipCheck(leaf);
	isRepl = getIsReplSession(leaf);
	inspectTrace = getPrintTrace(leaf);
	inspectInternal = getPrintInternal(leaf);
	inspectProxy = getPrintProxy(leaf);
	//preventObtainThenAccessAtBoundary = getPrisonWarden();
};

/** @type {Error} */
const errorStackReceiver = {};
/** @type {(startAfter?: Function) => string|undefined} */
let getStackTrace = function (startAfter) {
	oldCaptureStackTrace(errorStackReceiver, startAfter);
	return errorStackReceiver.stack;
}, stackTraceStart = 0, stackTraceSplit = 0;
if (globalThis.Bun) {
	/*stackTraceStart = 2;
	getStackTrace = function () {
		oldCaptureStackTrace(errorStackReceiver);
		return errorStackReceiver.stack;
	};*/
	stackTraceSplit = 1; // Bun requires 1 stack beneath the origin, anything beyond is external.
} else if (globalThis.Ant) {
	getStackTrace = function () {
		oldCaptureStackTrace(errorStackReceiver);
		return errorStackReceiver.stack;
	};
	stackTraceStart = 2;
	stackTraceSplit = 2;
};
/** @param {Function} root */
const isInternal = function (root) {
	// Error.prepareStackTrace is non-standard and shouldn't be used. SpiderMonkey and JavaScriptCore don't have it.
	// Function.prototype.caller is banned for strict mode parsing, and Fly Leaf has strict mode enabled for the entire project. Ouch.
	// I'm stealing kneecaps if anything is said about call site capturing in Node.js, it is non-standard.
	// Porffor doesn't need to, and shouldn't use this function.
	// External methods all seem to not match internal tests at depth 3, but this isn't a guarantee.
	if (skipCheck) return true;
	let restoreStackTraceLimit;
	if (
		typeof hasStackTraceLimit === "number" &&
		Error.stackTraceLimit < 10
	) {
		restoreStackTraceLimit = Error.stackTraceLimit;
		Error.stackTraceLimit = 10; // Browsers are on 128. 10 is the default in Deno, Ende, Bun, Node, Ant.
	};
	let restorePrepareStackTrace;
	if (
		typeof oldPrepareStackTrace === "function" &&
		Error.prepareStackTrace !== oldPrepareStackTrace
	) {
		restorePrepareStackTrace = Error.prepareStackTrace;
		Error.prepareStackTrace = oldPrepareStackTrace;
	};
	let stackMsg = getStackTrace(root);
	//console.debug(stackMsg);
	let depth = 0;
	let verdict = undefined;
	for (const line of stackMsg.matchAll(lineLocationMatcher)) {
		depth ++;
		if (depth <= stackTraceStart) continue;
		const report = line?.groups;
		if (
			report == null ||
			typeof report.location !== "string"
		) continue;
		const {location} = report;
		const signature = `${report?.async ? "async " : ""}${report?.new ? "new " : ""}"${report?.method ?? "<empty>"}"${report?.alias ? ` ${report.alias}` : ""}`;
		inspectInternal && console.debug(`Inspect (${depth}): ${location} ${signature}`);
		if (useNuclear && externalStrictImmediate.test(location)) {
			inspectInternal && console.debug(`Verdict (${depth}): type spotted nuclear external.`);
			verdict = false;
			break;
		};
		if (externalPathImmediate.test(location)) {
			inspectInternal && console.debug(`Verdict (${depth}): spotted, type external.`);
			verdict = false;
			break;
		};
		if (externalPathPostponed.test(location)) continue;
		if (internalPathTester.test(location)) {
			if (externalNamePostponed.test(signature)) continue;
			inspectInternal && console.debug(`Verdict (${depth}): spotted, type internal.`);
			verdict = true;
			break;
		};
		if (npmAllowlist.test(location)) {
			verdict = true;
			break;
		};
	};
	if (verdict == null) {
		if (depth <= stackTraceSplit) {
			inspectInternal && console.debug(`Verdict (${depth}): inferred, type internal.`);
			verdict = true;
		} else {
			inspectInternal && console.debug(`Verdict (${depth}): inferred, type external.`);
			verdict = false;
		};
	};
	if (typeof restorePrepareStackTrace === "function") {
		Error.prepareStackTrace = restorePrepareStackTrace;
	};
	if (typeof restoreStackTraceLimit === "number") {
		Error.stackTraceLimit = restoreStackTraceLimit;
	};
	return verdict;
};
export function isCallSiteInternal() {
	return isInternal(isCallSiteInternal);
};

/** @template T
* @param {T} wrapped
* @returns {T} */
export function deepUnwrap(wrapped) {
	let unwrapped;
	while ((unwrapped = unwrappedObjects.get(wrapped)) != null) {
		wrapped = unwrapped;
	};
	return wrapped;
};

const visualiseValue = function (value) {
	if (value === null) {
		return "null";
	};
	switch (typeof value) {
		case "undefined": {
			return "undefined";
			break;
		};
		case "bigint": {
			return `${value}n`;
			break;
		};
		case "function": {
			const unwrapped = deepUnwrap(value);
			return unwrapped?.name ? `${unwrapped?.name}() {}` : "() => {}";
			break;
		};
		case "symbol":  {
			return value.toString();
			break;
		};
		case "boolean":
		case "number": {
			return JSON.stringify(value);
			break;
		};
		case "string": {
			if (value.length <= maxStringLength) return JSON.stringify(value);
			return JSON.stringify(`${value.substring(0, maxStringLength - (maxStringLength >> 2))} ... ${value.substring(value.length - (maxStringLength >> 2))}`);
			break;
		};
		case "object": {
			const unwrapped = deepUnwrap(value);
			switch (unwrapped.constructor) {
				case Promise: {
					return `Promise<unknown>`;
					break;
				};
				default: {
					if (unwrapped instanceof Array) {
						return value.length < 2 ? `[(${unwrapped.length} element)]` : `[(${unwrapped.length} elements)]`;
					} else if (unwrapped instanceof Error) {
						return `${unwrapped.name ?? "<unknownError>"}${unwrapped.message.length > 0 ? ": " : ""}${unwrapped.message}`;
					};
					return unwrapped.constructor?.name ? `${unwrapped.constructor?.name} {}` : "{}";
				};
			};
			break;
		};
		default: {
			throw(new RangeError(`Something shouldn't happen has happened.`));
		};
	};
};
const visualiseArguments = function (args) {
	if (args.length > 1) {
		let result = visualiseValue(args[0]);
		for (let i = 1; i < args.length; i ++) {
			result += `, ${visualiseValue(args[i])}`;
		};
		return result;
	} else if (args.length > 0) {
		return args[0] === undefined ? "" : visualiseValue(args[0]);
	} else {
		return "";
	};
};
/** @param {PropertyDescriptor} descriptor */
const visualiseDescriptor = function (descriptor) {
	let result = "";
	if ("value" in descriptor) {
		result = `${visualiseValue(descriptor.value)}: `;
	};
	const verdicts = [];
	if (typeof descriptor.get === "function") {
		verdicts.push("getter");
	};
	if (typeof descriptor.set === "function") {
		verdicts.push("setter");
	};
	verdicts.push(descriptor.writable ? "writable" : "readonly");
	verdicts.push(descriptor.enumerable ? "listed" : "hidden");
	verdicts.push(descriptor.configurable ? "changeable" : "finalised");
	result += verdicts.join(", ");
	return result;
};

/** @param {string} script */
export function stripScriptSourceUrl(script) {
	const matches = [];
	for (const e of script.matchAll(scriptInternalSourceTester)) {
		const groups = e?.groups;
		if (!groups) continue;
		matches.push(`//${groups.prefix ?? ""}sourceURL=file:///isolated/${encodeURIComponent(groups.url ?? "").replaceAll(/%(2[Ff]|5[Cc])/g, "/")}${groups.suffix ?? ""}`);
	};
	const tmpSeparator = `_SEP:${getRandomID()}:SEP_`;
	const surround = script.replaceAll(scriptInternalSourceTester, tmpSeparator).split(tmpSeparator);
	let constructed = "";
	for (let i = 0; i < surround.length; i ++) {
		constructed += surround[i];
		const matchEntry = matches[i];
		if (matchEntry) {
			constructed += matchEntry;
		};
	};
	return constructed;
};

/** @template T
* @param {T} victim
* @param {string[]} tree
* @returns {T} */
export function wrapProxies(victim, tree, options = {
	sniffOnly: false,
	disablePrint: false
}) {
	let unwrappedVictim = deepUnwrap(victim);
	if (unwrappedVictim == null) {
		return victim;
	};
	switch (typeof unwrappedVictim) {
		case "bigint":
		case "boolean":
		case "number":
		case "symbol":
		case "string": {
			return victim;
			break;
		};
	};
	if (blacklistedConstructors.has(deepUnwrap(unwrappedVictim?.constructor))) {
		return victim;
	};
	let wrapCacheHit = wrappedObjectCache.get(unwrappedVictim);
	if (wrapCacheHit != null) {
		if (inspectProxy) {
			console.info(`[\x1b[1;35mPR =\x1b[0m] ${tree.join(".")}: ${visualiseValue(victim)}`);
		};
		return wrapCacheHit;
	};
	if (inspectProxy) {
		console.info(`[\x1b[1;33mPR +\x1b[0m] ${tree.join(".")}: ${visualiseValue(victim)}`);
	};
	const {
		sniffOnly,
		disablePrint
	} = options ?? {};
	if (!tree) {
		switch (typeof unwrappedVictim) {
			case "function": {
				tree = [victim.name ?? "<anonymous>"];
				break;
			};
			default: {
				tree = [victim[Symbol.toStringTag] ?? (victim.constructor && victim.constructor[Symbol.toStringTag])];
			};
		};
	};
	if (unwrappedVictim.constructor === Promise) {
		unwrappedVictim.catch((err) => {
			inspectTrace > 1 && console.info(`[\x1b[1;31mA NO\x1b[0m] ${tree.join(".")} <= ${visualiseValue(err)}`);
		});
		unwrappedVictim.then((result) => {
			inspectTrace > 1 && console.info(`[\x1b[1;32mA OK\x1b[0m] ${tree.join(".")} => ${visualiseValue(result)}`);
		}, (reason) => {
			inspectTrace > 1 && console.info(`[\x1b[1;31mA RJ\x1b[0m] ${tree.join(".")} <= ${visualiseValue(reason)}`);
		});
	};
	let lastGetValueTime = 0;
	const handlerGet = (target, key) => {
		const invokeTime = Date.now();
		const newKeyTree = tree.slice();
		if (typeof key === "symbol") {
			newKeyTree.push(key.toString());
		} else if (typeof key === "number" || Number.isSafeInteger(parseInt(key))) {
			newKeyTree.push(`${newKeyTree.pop()}[${key}]`);
		} else {
			newKeyTree.push(key);
		};
		if (sniffOnly || isInternal(handlerGet)) {
			if (disablePrint || (isRepl && invokeTime - lastGetValueTime < 1000)) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;34mGET \x1b[0m] ${newKeyTree.join(".")} = ${visualiseValue(target[key])}`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;34mGET \x1b[0m] ${newKeyTree.join(".")}`);
			};
			lastGetValueTime = invokeTime;
			const value = Reflect.get(unwrappedVictim, key);
			const unwrappedKey = deepUnwrap(key);
			const unwrappedValue = deepUnwrap(value);
			const valueDesc = Object.getOwnPropertyDescriptor(unwrappedVictim, key);
			if (
				blacklistedProperties.has(key) ||
				blacklistedProperties.has(unwrappedKey) ||
				blacklistedConstructors.has(value?.constructor) ||
				blacklistedConstructors.has(deepUnwrap(unwrappedValue?.constructor)) ||
				blacklistedExact.has(value) ||
				blacklistedExact.has(unwrappedValue) ||
				(
					valueDesc?.configurable === false &&
					valueDesc?.writable === false
				)
			) return unwrappedValue;
			if (unwrappedValue !== value) {
				// Do not wrap the same value again and again.
				return value;
			};
			const mutedChild = silentProperties.has(key) || disablePrint;
			return wrapProxies(value, newKeyTree, {sniffOnly, mutedChild});
		} else {
			if (disablePrint) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;34mGET \x1b[0m] ${newKeyTree.join(".")} = (\x1b[1;31mbanned\x1b[0m) ${visualiseValue(target[key])}`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;34mGET \x1b[0m] ${newKeyTree.join(".")} = (\x1b[1;31mbanned\x1b[0m)`);
			};
			lastGetValueTime = invokeTime;
			return undefined;
		};
	};
	const handlerSet = (target, key, value) => {
		let returnValue = true;
		const newKeyTree = tree.slice();
		if (typeof key === "symbol") {
			newKeyTree.push(key.toString());
		} else if (typeof key === "number" || Number.isSafeInteger(parseInt(key))) {
			newKeyTree.push(`${newKeyTree.pop()}[${key}]`);
		} else {
			newKeyTree.push(key);
		};
		if (sniffOnly || isInternal(handlerSet)) {
			const invokeId = getRandomID();
			const unwrappedKey = deepUnwrap(key);
			const unwrappedValue = deepUnwrap(value);
			let writeFailed = true, sourceReadOnly, caughtError;
			try {
				if (
					blacklistedProperties.has(key) ||
					blacklistedProperties.has(unwrappedKey) ||
					blacklistedConstructors.has(target?.constructor) ||
					blacklistedConstructors.has(deepUnwrap(unwrappedVictim?.constructor)) ||
					blacklistedExact.has(value) ||
					blacklistedExact.has(unwrappedValue)
				) {
					const oldValue = unwrappedVictim[key];
					Reflect.set(unwrappedVictim, key, unwrappedValue);
					writeFailed = unwrappedVictim[key] !== unwrappedValue;
					sourceReadOnly = unwrappedVictim[key] === oldValue;
				} else {
					const oldValue = unwrappedVictim[key];
					const wrappedValue = unwrappedValue === value ? wrapProxies(unwrappedValue, newKeyTree, options) : value;
					Reflect.set(unwrappedVictim, key, wrappedValue);
					writeFailed = unwrappedVictim[key] !== wrappedValue;
					sourceReadOnly = unwrappedVictim[key] === oldValue;
				};
			} catch (err) {
				writeFailed = true;
				caughtError = err;
				returnValue = false;
			};
			let trailingText = "";
			if (writeFailed) {
				trailingText = `(\x1b[1;31m${
					caughtError ? "thrown" : (
						sourceReadOnly ? "readonly" : "failure"
					)
				}\x1b[0m) `;
			};
			if (disablePrint) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;37mSET \x1b[0m] ${newKeyTree.join(".")} <${invokeId}> = ${trailingText}${visualiseValue(value)}`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;37mSET \x1b[0m] ${newKeyTree.join(".")} <${invokeId}>${trailingText}`);
			};
		} else {
			if (disablePrint) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;37mSET \x1b[0m] ${newKeyTree.join(".")} = (\x1b[1;31mbanned\x1b[0m) ${visualiseValue(value)}`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;37mSET \x1b[0m] ${newKeyTree.join(".")} = (\x1b[1;31mbanned\x1b[0m)`);
			};
			returnValue = false;
		};
		return returnValue;
	};
	const handlerCall = (target, thisArg, args) => {
		const invokeId = getRandomID();
		if (sniffOnly || inspectTrace > 1) {
			const copiedArgs = [];
			for (let i = 0; i < args.length; i ++) {
				const arg = deepUnwrap(args[i]);
				if (
					(
						typeof arg === "function" ||
						typeof arg?.apply === "function"
					) && !(
						blacklistedConstructors.has(arg) ||
						blacklistedReturns.has(deepUnwrap(target))
					)
				) {
					const newKeyTree = tree.slice();
					newKeyTree.push(`${newKeyTree.pop()}<${invokeId}>{${i}}`);
					copiedArgs.push(wrapProxies(arg, newKeyTree, options));
				} else {
					copiedArgs.push(arg);
				};
			};
			args = copiedArgs;
		};
		if (sniffOnly || isInternal(handlerCall)) {
			if (disablePrint) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;33mCALL\x1b[0m] ${tree.join(".")}(${visualiseArguments(args)}): <${invokeId}>`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;33mCALL\x1b[0m] ${tree.join(".")}(): <${invokeId}>`);
			};
			try {
				const response = deepUnwrap(target.apply(deepUnwrap(thisArg), args));
				if (disablePrint) {
				} else if (inspectTrace > 1) {
					console.info(`[\x1b[1;32mDONE\x1b[0m] ${tree.join(".")}<${invokeId}>() => ${visualiseValue(response)}`);
				};
				if (
					!(
						blacklistedConstructors.has(response?.constructor) ||
						blacklistedReturns.has(deepUnwrap(target))
					) &&
					(sniffOnly || inspectTrace > 1)
				) {
					const newKeyTree = tree.slice();
					newKeyTree.push(`${newKeyTree.pop()}<${invokeId}>()`);
					return wrapProxies(response, newKeyTree, options);
				} else {
					return response;
				};
			} catch (err) {
				inspectTrace > 1 && console.info(`[\x1b[1;31mFAIL\x1b[0m] ${tree.join(".")}<${invokeId}>() <= ${visualiseValue(err)}`);
				throw(err);
			};
		} else {
			if (disablePrint) {
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;33mCALL\x1b[0m] ${tree.join(".")}(): (\x1b[1;31mbanned\x1b[0m)`);
			};
			throw(new Error(`Invalid non-internal invocation.`));
			return undefined;
		};
	};
	const handlerNew = (target, args) => {
		const invokeId = getRandomID();
		if (!blacklistedConstructors.has(target) && (sniffOnly || isInternal(handlerNew))) {
			if (disablePrint) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;35mNEW \x1b[0m] new ${tree.join(".")}<${invokeId}>(${visualiseArguments(args)})`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;35mNEW \x1b[0m] new ${tree.join(".")}<${invokeId}>()`);
			};
			if (sniffOnly || inspectTrace > 0) {
				const newKeyTree = tree.slice();
				newKeyTree.push(`${newKeyTree.pop()}<${invokeId}>())`);
				newKeyTree.unshift(`(new ${newKeyTree.shift()}`);
				return wrapProxies(
					Reflect.construct(target, args),
					newKeyTree, options
				);
			} else {
				return Reflect.construct(target, args);
			};
		} else {
			if (disablePrint) {
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;35mNEW \x1b[0m] new ${tree.join(".")}<${invokeId}>(): (\x1b[1;31mbanned\x1b[0m)`);
			};
			throw(new Error(`Invalid non-internal construction.`));
			return undefined;
		};
	};
	const handlerGetPD = (target, key) => {
		const result = Reflect.getOwnPropertyDescriptor(unwrappedVictim, key)
		const unwrappedKey = deepUnwrap(key);
		const newKeyTree = tree.slice();
		if (typeof key === "symbol") {
			newKeyTree.push(`{PD}${key.toString()}`);
		} else {
			newKeyTree.push(`{PD}${key}`);
		};
		if (
			result?.configurable === false
		) {
			return result;
		} else if (sniffOnly || isInternal(handlerGetPD)) {
			if (disablePrint) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;34m GPD\x1b[0m] ${newKeyTree.join(".")} = ${visualiseDescriptor(result)}`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;34m GPD\x1b[0m] ${newKeyTree.join(".")}`);
			};
			if (
				blacklistedProperties.has(key) ||
				blacklistedProperties.has(unwrappedKey) ||
				(
					result?.configurable === false &&
					result?.writable === false
				)
			) return result;
			if (result && "value" in result) {
				const value = result.value;
				const unwrappedValue = deepUnwrap(value);
				if (
					blacklistedConstructors.has(value?.constructor) ||
					blacklistedConstructors.has(deepUnwrap(unwrappedValue?.constructor)) ||
					blacklistedExact.has(value) ||
					blacklistedExact.has(unwrappedValue)
				) return result;
			};
			const newReply = {};
			_leaf_copyTo_(newReply, result);
			if (result && "value" in result) {
				newReply.value = wrapProxies(result.value, tree, options);
			};
			return newReply;
		} else {
			if (disablePrint) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;34m GPD\x1b[0m] ${newKeyTree.join(".")} = (\x1b[1;31mbanned\x1b[0m) ${visualiseDescriptor(result)}`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;34m GPD\x1b[0m] ${newKeyTree.join(".")} = (\x1b[1;31mbanned\x1b[0m)`);
			};
			return undefined;
		};
	};
	const handlerSPD = (target, key, descriptor) => {};
	const handlerDelete = (target, key) => {
		if (sniffOnly || isInternal(handlerDelete)) {
			const result = Reflect.deleteProperty(unwrappedVictim, key);
			if (disablePrint) {
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;33m DEL\x1b[0m] ${tree.join(".")}: ${result ? "passed" : "failed"}`);
			};
			return result;
		} else {
			if (disablePrint) {
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;33m DEL\x1b[0m] ${tree.join(".")}: (\x1b[1;31mbanned\x1b[0m)`);
			};
			return false;
		};
	};
	const handlerHas = (target, key) => {
		const result = Reflect.has(unwrappedVictim, key);
		const unwrappedKey = deepUnwrap(key);
		if (
			sniffOnly || isInternal(handlerHas) ||
			blacklistedProperties.has(key) ||
			blacklistedProperties.has(unwrappedKey)
		) {
			if (disablePrint) {
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;36mHAS \x1b[0m] ${tree.join(".")}: ${result ? "exists" : "doesn't exist"}`);
			};
			return result;
		} else {
			if (disablePrint) {
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;36mHAS \x1b[0m] ${tree.join(".")}: (\x1b[1;31mbanned\x1b[0m) ${result ? "exists" : "doesn't exist"}`);
			};
			return false;
		};
	};
	let lastGetKeyTime = 0;
	const handlerKeys = (target) => {
		const invokeTime = Date.now();
		const result = Reflect.ownKeys(unwrappedVictim);
		if (sniffOnly || isInternal(handlerKeys)) {
			if (disablePrint || (isRepl && invokeTime - lastGetKeyTime < 1000)) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;36m KEY\x1b[0m] ${tree.join(".")}: ${visualiseValue(result)}`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;36m KEY\x1b[0m] ${tree.join(".")}`);
			};
			lastGetKeyTime = invokeTime;
			return result;
		} else {
			if (disablePrint) {
			} else if (inspectTrace > 2) {
				console.info(`[\x1b[1;36m KEY\x1b[0m] ${tree.join(".")}: (\x1b[1;31mbanned\x1b[0m) ${visualiseValue(result)}`);
			} else if (inspectTrace > 1) {
				console.info(`[\x1b[1;36m KEY\x1b[0m] ${tree.join(".")}: (\x1b[1;31mbanned\x1b[0m)`);
			};
			const constructed = [];
			for (const key of result) {
				const unwrappedKey = deepUnwrap(key);
				if (
					blacklistedProperties.has(key) ||
					blacklistedProperties.has(unwrappedKey)
				) {
					constructed.push(key);
					continue;
				};
				const valueDesc = Object.getOwnPropertyDescriptor(unwrappedVictim, key);
				if (
					valueDesc?.configurable === false
				) {
					constructed.push(key);
					continue;
				};
			};
			lastGetKeyTime = invokeTime;
			return constructed;
		};
	};
	const newProxy = new Proxy(victim, {
		"get": handlerGet,
		"set": handlerSet,
		"apply": handlerCall,
		"construct": handlerNew,
		"deleteProperty": handlerDelete,
		"getOwnPropertyDescriptor": handlerGetPD,
		"has": handlerHas,
		"ownKeys": handlerKeys
	});
	unwrappedObjects.set(newProxy, victim);
	wrappedObjectCache.set(victim, newProxy);
	return newProxy;
};

/** @template T
* @param {T} target
* @param {string} key
* @param {object|Function} value
* @returns {T} */
export function setInternalOnlyProperty(target, key, value) {
	//console.debug(target, key);
	target[key] = wrapProxies(value, [key]);
	return target;
};

/** @template T
* @param {T} source
* @param {Set<string>|Iterable<string>} reservedFeatures
* @returns {T} */
export function getRestrictedView(source, reservedFeatures, rootName = "<anonymous>", passThrough = false) {
	if (passThrough) {
		return wrapProxies(source, [rootName]);
	};
	const publicView = new RestrictedView();
	if (!reservedFeatures) return publicView;
	/*if (reservedFeatures.constructor !== Set) {
		reservedFeatures = new Set(reservedFeatures);
	};*/
	for (const key of reservedFeatures) {
		const descriptor = Object.getOwnPropertyDescriptor(source, key);
		if (descriptor == null) {
			if (source[key] != null) {
				//console.debug(key);
				let assigned = source[key];
				/*if (preventObtainThenAccessAtBoundary) {
					assigned = wrapProxies(assigned, tree);
				};*/
				// Mimics actual Node.js `process` properties.
				Object.defineProperty(
					publicView,
					key, {
						"value": assigned,
						"configurable": true,
						"enumerable": true,
						"writable": false,
					}
				);
			};
		} else {
			Object.defineProperty(publicView, key, descriptor);
		};
	};
	return wrapProxies(publicView, [rootName]);
};
