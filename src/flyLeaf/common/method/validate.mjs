// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/// <reference path="../../leaf.async/index.d.mts" />

/** Should follow Deno `Deno.test` behaviour, including argument ignorance.
* @param {Leaf.LeafBenchmarkEntry|Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>|string} arg0
* @param {Leaf.LeafBenchmarkEntry|Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>} arg1
* @param {Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession} arg2
* @returns {[string, Leaf.LeafBenchmarkEntry, Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>]} */
export function splitArgs(arg0, arg1, arg2) {
	// Name: arg > entry.name > func.name; entry.name cannot co-exist with other ones
	// Subject: arg > entry.fn; entry.fn cannot co-exist with other ones
	let name, entry, subject;
	switch (typeof arg0) {
		case "string": {
			name = arg0;
			switch (typeof arg1) {
				case "function": {
					subject = arg1;
					break;
				};
				default: {
					if (arg1?.name != null) {
						throw(new TypeError("Unexpected 'name' field in options, test name is already provided as the first argument"));
					};
					entry = arg1;
					switch (typeof arg2) {
						case "function": {
							if (arg1?.fn != null) {
								throw(new TypeError("Unexpected 'fn' field in options, test function is already provided as the third argument"));
							};
							subject = arg2;
							break;
						};
						default: {
							throw(new TypeError("Missing test function"));
						};
					};
				};
			};
			break;
		};
		case "function": {
			subject = arg0;
			break;
		};
		default: {
			entry = arg0;
			switch (typeof arg1) {
				case "function": {
					if (typeof arg0?.fn === "function") {
						throw(new TypeError("Unexpected 'fn' field in options, test function is already provided as the second argument"));
					};
					subject = arg1;
					break;
				};
				default: {
					if (typeof arg0?.fn !== "function") {
						throw(new TypeError("Expected 'fn' field in the first argument to be a test function"));
					};
				};
			};
		};
	};
	if (!subject) {
		subject = entry.fn;
	};
	if (name == null) {
		name = entry?.name ?? subject?.name;
	};
	if (!(name?.length > 0)) {
		if (subject) {
			throw(new TypeError("The test name can't be empty"));
		} else {
			throw(new TypeError("The test function must have a name"));
		}
	};
	return [name, entry, subject];
};