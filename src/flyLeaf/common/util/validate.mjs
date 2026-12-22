// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/// <reference path="../../leaf.async/index.d.mts" />

const msgNoEmpty = "The test name can't be empty";
const msgNotFunc = "Missing test function";

/** Should follow Deno `Deno.test` behaviour, including argument ignorance.
* @param {Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry|Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>|string} arg0
* @param {Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry|Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>} arg1
* @param {Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession} arg2
* @param {"test"|"bench"} source
* @returns {[string, Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>, Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry]} */
export function splitArgs(arg0, arg1, arg2, source = "test") {
	// Name: arg > entry.name > func.name; entry.name cannot co-exist with other ones
	// Subject: arg > entry.fn; entry.fn cannot co-exist with other ones
	let name, entry, subject;
	//console.debug(typeof arg0, arg0);
	switch (typeof arg0) {
		case "string": {
			if (arg0.length < 1) {
				throw(new TypeError(msgNoEmpty));
			};
			name = arg0;
			if (typeof arg1 === "function") {
				subject = arg1;
			} else if (typeof arg2 === "function") {
				if (arg1.fn) {
					throw(new TypeError("Unexpected 'fn' field in options, test function is already provided as the third argument"));
				};
				if (arg1.name) {
					throw(new TypeError("Unexpected 'name' field in options, test name is already provided as the first argument"));
				};
				entry = arg1;
				subject = arg2;
			} else {
				throw(new TypeError(msgNotFunc));
			};
			break;
		};
		case "function": {
			if (arg0.name?.length < 1) {
				throw(new TypeError("The test function must have a name"));
			};
			if (arg1 != null) {
				throw(new TypeError(`Unexpected second argument to Deno.${source}()`));
			};
			if (arg2 != null) {
				throw(new TypeError(`Unexpected third argument to Deno.${source}()`));
			};
			subject = arg0;
			name = subject.name;
			break;
		};
		default: {
			if (typeof arg1 === "function") {
				if (arg0.fn) {
					throw(new TypeError("Unexpected 'fn' field in options, test function is already provided as the second argument"));
				};
				entry = arg0;
				subject = arg1;
			} else {
				if (typeof arg0.fn !== "function") {
					throw(new TypeError("Expected 'fn' field in the first argument to be a test function"));
				};
				entry = arg0;
				subject = arg0.fn;
			};
			name = entry.name ?? subject.name;
			if (name.length < 1) {
				throw(new TypeError(msgNoEmpty));
			};
			if (typeof name !== "string") {
				name = "";
			};
		};
	};
	return [name, subject, entry];
};