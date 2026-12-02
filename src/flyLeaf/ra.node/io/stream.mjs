// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { toUint8Array } from "../../common/method/transform.mjs";
import { testU8 } from "../../common/util/typeGuard.mjs";

const blanketReason = new Error(`The stream's underlying resource was closed or consumed`);

/** @param {import("node:fs").ReadStream} source
* @returns {ReadableStream<Uint8Array>} */
export function toByteReadableStreamWHATWG(source) {
	/** @type {AsyncIterator<Buffer, any, void>} */
	const iterator = source[Symbol.asyncIterator]();
	let consumedBytes = 0;
	/** @type {Uint8Array?} */
	let workView;
	return new ReadableStream({
		"type": "bytes",
		"cancel": (reason) => {
			return new Promise((resolve, reject) => {
				source.close((err) => {
					if (err == null) {
						resolve();
					} else {
						reject(err);
					};
				});
			});
		},
		"pull": async (controller) => {
			if (source.closed) {
				controller.close();
				controller.error(blanketReason);
				return;
			};
			if (
				!workView ||
				consumedBytes >= workView.length
			) {
				let closed = false;
				while (true) {
					const {value, done} = await iterator.next();
					if (done) {
						controller.close();
						controller.error(blanketReason);
						closed = true;
						break;
					};
					if (!value) continue;
					consumedBytes = 0;
					workView = toUint8Array(value);
					break;
				};
				if (closed) return;
			};
			if (controller.byobRequest) {
				let byobView = toUint8Array(controller.byobRequest.view);
				let targetByte = Math.min(
					byobView.length,
					workView.length - consumedBytes
				);
				byobView.set(workView.subarray(
					consumedBytes, consumedBytes + targetByte
				));
				controller.byobRequest.respond(targetByte);
				consumedBytes += targetByte;
			} else {
				controller.enqueue(workView);
				consumedBytes += workView.length;
			};
		}
	}, {
		"highWaterMark": 0
	});
};

/** @param {import("node:fs").WriteStream} sink */
const enqueueWrite = (sink, chunk) => {
	return new Promise((resolve, reject) => {
		sink.write(chunk, (err) => {
			if (err) {
				reject(err);
			} else {
				resolve();
			};
		});
	});
};
/** @param {import("node:fs").WriteStream} sink
* @returns {WritableStream<Uint8Array>} */
export function toByteWritableStreamWHATWG(sink) {
	/** @type {WritableStreamDefaultController?} */
	let controller;
	const stream = new WritableStream({
		"abort": () => {
			if (sink.closed) return;
			sink.close();
		},
		"close": () => {
			if (sink.closed) return;
			sink.close();
		},
		"start": (e) => {
			controller = e;
		},
		"write": async (chunk, controller) => {
			if (testU8(value)) {
				await enqueueWrite(sink, chunk);
			} else {
				const err = new TypeError(`I don't know the exact error string here, but shouldn't you supply Uint8Array?`);
				controller.error(err);
				throw(err);
			};
		}
	});
	sink.once("error", (err) => {
		controller?.error(err);
	})
	sink.once("close", () => {
		stream.close();
		controller?.error(blanketReason);
	});
	return stream;
};