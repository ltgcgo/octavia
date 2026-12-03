// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { LeafResourceInvalid } from "../../common/class/error.mjs";
import { toUint8Array } from "../../common/method/transform.mjs";

const blanketReason = new Error(`The stream's underlying resource was closed or consumed`);

/** @type {WeakMap<import("node:fs").ReadStream, true>} */
export const ClosedReadable = new WeakMap();

/** @param {import("node:fs").ReadStream} source
* @returns {[ReadableStream<Uint8Array>, Promise<void>]} */
export function toByteReadableStreamWHATWG(source) {
	let cancelled = false;
	let resolve, reject, promise = new Promise((p, r) => {
		resolve = p;
		reject = r;
	});
	/** @type {AsyncIterator<Buffer, any, void>?} */
	const iterator = typeof source.iterator === "function" ? source.iterator({
		"destroyOnReturn": true
	}) : source[Symbol.asyncIterator]();
	let consumedBytes = 0;
	/** @type {Uint8Array?} */
	let workView;
	/** @type {ReadableByteStreamController?} */
	//let controller;
	return [new ReadableStream({
		"type": "bytes",
		/* "start": (e) => {
			controller = e;
		}, */
		"cancel": (reason) => {
			cancelled = true;
			return new Promise(async (aye) => {
				// The runtime doesn't register this at all.
				//controller.error(new TypeError("ReadableStream is locked or disturbed"));
				ClosedReadable.set(source, true);
				source.destroy();
				await iterator.return();
				source.close((err) => {
					if (
						err == null ||
						err.code === "ERR_STREAM_PREMATURE_CLOSE" ||
						err.code === "EBADF"
					) {
						resolve();
					} else {
						reject(err);
					};
					aye();
				});
			});
		},
		"pull": async (controller) => {
			if (cancelled) {
				throw(new LeafResourceInvalid("Cannot read body as underlying resource unavailable"));
			};
			if (source.closed) {
				controller.close();
				await iterator.return();
				resolve();
				controller.error(blanketReason);
				return;
			};
			if (
				!workView ||
				consumedBytes >= workView.length
			) {
				let closed = false;
				while (true) {
					try {
						const {value, done} = await iterator.next();
						if (done || cancelled) {
							controller.close();
							resolve();
							controller.error(blanketReason);
							closed = true;
							break;
						};
						if (!value) continue;
						consumedBytes = 0;
						workView = toUint8Array(value);
					} catch (err) {
						throw(new LeafResourceInvalid("Cannot read body as underlying resource unavailable"));
					};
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
	}), promise];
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
* @returns {[WritableStream<Uint8Array>, Promise<void>]} */
export function toByteWritableStreamWHATWG(sink) {
	/** @type {WritableStreamDefaultController?} */
	let controller;
	let resolve, reject, promise = new Promise((p, r) => {
		resolve = p;
		reject = r;
	});
	const stream = new WritableStream({
		"abort": (reason) => {
			reject(reason);
			if (sink.closed) return;
			sink.close();
		},
		"close": () => {
			resolve();
			if (sink.closed) return;
			sink.close();
		},
		"start": (e) => {
			controller = e;
		},
		"write": async (chunk, controller) => {
			try {
				await enqueueWrite(sink, toUint8Array(
					chunk,
					"Expected ArrayBuffer or ArrayBufferView for write chunk"
				));
			} catch (err) {
				if (
					err?.code === "EBADF"
				) return;
				controller.error(err);
				throw(err);
			};
		}
	});
	sink.once("error", (err) => {
		controller?.error(err);
	});
	sink.once("close", () => {
		controller?.error(blanketReason);
	});
	return [stream, promise];
};