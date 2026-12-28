// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** @template T
* @extends {T} */
const LeafCopiedView = class LeafCopiedView {};

/** Copy the properties from the source to the target in-place.
* @template T
* @param {T} target
* @param {Record<string, any>} source
* @param {any[]|Set<any>} [ignore]
* @returns {T} */
export function _leaf_copyTo_(target, source, overwrite = false, ignore = []) {
	if (!(ignore instanceof Set)) {
		ignore = new Set(ignore);
	};
	for (const key in source) {
		if (ignore.has(key)) {
			//console.debug(`Skipped "${key}".`);
			continue;
		};
		const descriptor = Object.getOwnPropertyDescriptor(source, key);
		if (descriptor != null) {
			if (
				overwrite ||
				(
					Object.getOwnPropertyDescriptor(target, key) == null &&
					target[key] == null
				)
			) {
				const {
					writable,
					value,
					get,
					set
				} = descriptor;
				const newProps = typeof (get ?? set) === "function" ? {
					configurable: true,
					enumerable: true,
					get,
					set
				}: {
					configurable: true,
					enumerable: true,
					writable,
					value
				};
				Object.defineProperty(target, key, newProps);
			};
		} else {
			const oldValue = target[key];
			if (overwrite || (!Object.hasOwn(target, key) && oldValue == null)) {
				target[key] = source[key];
			};
		};
	};
	return target;
};

/** Apply the overlays to the object in-place.
* @template T
* @param {T} ingest
* @param {PropertyDescriptorMap} overlays
* @param {any[]|Set<any>} [ignore]
* @returns {T} */
export function _leaf_apply_(ingest, overlays = {}, overwrite = false, ignore = []) {
	if (!(ignore instanceof Set)) {
		ignore = new Set(ignore);
	};
	for (const overlayKey in overlays) {
		if (ignore.has(overlayKey)) {
			//console.debug(`Skipped "${overlayKey}".`);
			continue;
		};
		const overlay = overlays[overlayKey];
		const oldValue = ingest[overlayKey];
		//console.debug(`Applied: ${overlayKey}`);
		if (overwrite || (!Object.hasOwn(ingest, overlayKey) && oldValue == null)) {
			try {
				delete ingest[overlayKey];
				Object.defineProperty(ingest, overlayKey, overlay);
			} catch (err) {
				console.error(err);
			};
		};
	};
	return ingest;
};

/** Copy the properties and apply the overlays to a new object.
* @template T
* @param {T} ingest
* @param {PropertyDescriptorMap} overlays
* @param {any[]|Set<any>} [ignore]
* @returns {T} */
export function _leaf_yield_(ingest, overlays = {}, overwrite = false, ignore = []) {
	if (!(ignore instanceof Set)) {
		ignore = new Set(ignore);
	};
	const newObject = new LeafCopiedView();
	for (const key in ingest) {
		if (ignore.has(key)) {
			//console.debug(`Skipped "${key}".`);
			continue;
		};
		//console.debug(self.process ? "yes" : "no");
		//console.debug(self.process?.nextTick);
		const descriptor = Object.getOwnPropertyDescriptor(ingest, key);
		if (descriptor != null) {
			//console.debug(`Copied (tunnel): ${key}`);
			Object.defineProperty(newObject, key, descriptor);
		} else {
			const value = ingest[key];
			//console.debug(`Copied (value): ${key}`);
			if (value === overlays) continue;
			newObject[key] = value;
		};
	};
	_leaf_apply_(newObject, overlays, overwrite, ignore);
	return newObject;
};

/** @param {PropertyDescriptorMap} overlays
* @param {Record<string, unknown>} source
* @param {string[]} [includes]
* @param {PropertyDescriptor} [options] */
export function _leaf_wrapValue_(overlays, source, includes, options) {
	if (typeof overlays !== "object") {
		throw(TypeError("Target overlay must be an object."));
	};
	if (typeof source !== "object") {
		throw(TypeError("Target overlay must be an object."));
	};
	if (typeof includes?.length !== "number") {
		includes = Object.keys(source);
	};
	for (const key of includes) {
		if (!(key in source)) continue;
		overlays[key] = {
			"configurable": options?.configurable ?? false,
			"enumerable": options?.enumerable ?? false,
			"writable": options?.writable ?? false,
			"value": source[key]
		};
	};
};