// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

/** An object that could be closed. */
export interface DisposableObject {
	close(): void;
}
export interface ExtendedReadableByteStream extends ReadableStream<Uint8Array> {
	/** Consumes the stream, and return its content as a buffered `ArrayBuffer`. Can only be used once, and not with other consuming methods. */
	arrayBuffer(): Promise<ArrayBuffer>;
	/** Consumes the stream, and return its content as a `Blob`. Does not exist in Deno. Can only be used once, and not with other consuming methods. */
	//blob(): Promise<Blob>;
	/** Consumes the stream, and return its content as a buffered `Uint8Array`. Can only be used once, and not with other consuming methods. */
	bytes(): Promise<Uint8Array>;
	/** Consumes the stream, and return its content as a parsed JSON object. Can only be used once, and not with other consuming methods. */
	json(): Promise<any>; // Cannot write recursive types.
	/** Consumes the stream, and return its content as a buffered text. Can only be used once, and not with other consuming methods. */
	text(): Promise<string>;
}
/** A referrable object. */
export interface ReferrableObject {
	/** Until the object is closed or freed, it should block the event loop from finishing. */
	readonly ref?: () => void;
	/** The event loop can finish regardless of the state of the object. */
	readonly unref?: () => void;
}
/** Do not use this interface in your code. This interface does not actually exist. Its entire use is to signal errors, and potentially prevent invalid code from building in the first place.
* @deprecated */
export interface Throws<errorType extends Error, targetType> {
	/** The actual error being thrown. */
	error: errorType;
	/** The supposed target type. */
	value: targetType;
}
export interface WrappedAbortSignal {
	/** An abort signal to cancel the operation. Depending on the backend runtime, abort signals may not always be supported.
	*
	* - On Node.js, synchronous method variants tend to ignore abort signals. */
	signal?: AbortSignal;
}
export interface WrappedAbortSignalRequired {
	/** An abort signal to cancel the operation. Depending on the backend runtime, abort signals may not always be supported.
	*
	* - On Node.js, synchronous method variants tend to ignore abort signals. */
	signal: AbortSignal;
}
export interface WrappedReadStream<T> {
	readable: ReadableStream<T>;
}
export interface WrappedWriteStream<T> {
	writable: WritableStream<T>;
}