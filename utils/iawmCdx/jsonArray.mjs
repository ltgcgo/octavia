"use strict";

// GNU LGPL v3 until further notice

export default class JSONArray {
	/** @param {[string[], ...(number|string|null)[]]} intake
	* @returns {Record<string, number|string|null>} */
	toJSON(intake) {
		if (intake.length < 1) throw(new RangeError(`Intake must have more than its own field.`));
		const result = new Array(intake.length - 1);
		/** @type {string[]} */
		let fields;
		for (let i = 0; i < intake.length; i ++) {
			const e = intake[i];
			if (i > 0) {
				if (e.length > (fields?.length ?? 0)) {
					throw(new RangeError(`The fields cannot satisfy elements at index ${i}: ${fields}`));
				};
				const target = {};
				for (let i1 = 0; i1 < e.length; i1 ++) {
					target[fields[i1]] = e[i1];
				};
				result[i - 1] = target;
			} else {
				fields = e;
			};
		};
		return result;
	};
};