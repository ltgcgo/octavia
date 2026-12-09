"use strict";

// Don't actually access the CDX query below, lest you make the already flaky WM CDX server crash again.
// https://web.archive.org/cdx/search/cdx?url=twitter.com/PetalPrisms/status/*&output=json&limit=2000&fl=original,timestamp,statuscode,mimetype,length,digest&collapse=original

import JSONArray from "./jsonArray.mjs";

if (!globalThis.Deno) {
	await import("../../src/flyLeaf/loadAsync/index.mjs");
};

if (!(Deno.args[0]?.length > 0)) {
	throw(new Error("Please supply the CDX export JSON file."));
};

const instance = new JSONArray();
const parsed = instance.toJSON(JSON.parse(
	await Deno.readTextFile(Deno.args[0])
));
for (const e of parsed) {
	e.length = parseInt(e.length);
	e.statusCode = parseInt(e.statuscode) || 0;
	const timeSegs = /(?<year>[012]?\d{3})(?<month>\d{2})(?<date>\d{2})(?<hour>\d{2})(?<minute>\d{2})(?<second>\d{2})/.exec(e.timestamp)?.groups;
	e.time = new Date(`${timeSegs.year}-${timeSegs.month}-${timeSegs.date} ${timeSegs.hour}:${timeSegs.minute}:${timeSegs.second}`);
	delete e.statuscode;
	//delete e.timestamp;
};
parsed.sort((a, b) => {
	return a.time.getTime() - b.time.getTime();
});
for (const e of parsed) {
	console.info(`${e.mimetype} ${e.statusCode} https://web.archive.org/web/${e.timestamp}/${e.original}`);
};