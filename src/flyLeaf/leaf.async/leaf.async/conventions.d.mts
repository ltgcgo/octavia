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
// This section should probably be in Rochelle.
// Yes yes this is from Java. Nice ideas should be borrowed yes?
export type MethodConsumerAsync<T> = (a: T) => Promise<void>;
export type MethodConsumerSync<T> = (a: T) => void;
export type MethodConsumerBoth<T> = (a: T) => void|Promise<void>;
export type MethodConsumer<T> = MethodConsumerAsync<T>|MethodConsumerSync<T>;
export type MethodFunctionAsync<T, R> = (a: T) => Promise<R>;
export type MethodFunctionSync<T, R> = (a: T) => R;
export type MethodFunctionBoth<T, R> = (a: T) => R|Promise<R>;
export type MethodFunction<T, R> = MethodFunctionAsync<T, R>|MethodFunctionSync<T, R>;
export type MethodPredicateAsync<T> = (a: T) => Promise<boolean>;
export type MethodPredicateSync<T> = (a: T) => boolean;
export type MethodPredicateBoth<T> = (a: T) => boolean|Promise<boolean>;
export type MethodPredicate<T> = MethodPredicateAsync<T>|MethodPredicateSync<T>;
export type MethodRunnableAsync = () => Promise<void>;
export type MethodRunnableSync = () => void;
export type MethodRunnableBoth = () => void|Promise<void>;
export type MethodRunnable = MethodRunnableAsync|MethodRunnableSync;
export type MethodSupplierAsync<T> = () => Promise<T>;
export type MethodSupplierSync<T> = () => T;
export type MethodSupplierBoth<T> = () => T|Promise<T>;
export type MethodSupplier<T> = MethodSupplierAsync<T>|MethodSupplierSync<T>;
export type MethodUnaryOperatorAsync<T> = (a: T) => Promise<T>;
export type MethodUnaryOperatorSync<T> = (a: T) => T;
export type MethodUnaryOperatorBoth<T> = (a: T) => T|Promise<T>;
export type MethodUnaryOperator<T> = MethodUnaryOperatorAsync<T>|MethodUnaryOperatorSync<T>;
export type MethodBiConsumerAsync<T, U> = (a: T, b: U) => Promise<void>;
export type MethodBiConsumerSync<T, U> = (a: T, b: U) => void;
export type MethodBiConsumerBoth<T, U> = (a: T, b: U) => void|Promise<void>;
export type MethodBiConsumer<T, U> = MethodBiConsumerAsync<T, U>|MethodBiConsumerSync<T, U>;
export type MethodBiFunctionAsync<T, U, R> = (a: T, b: U) => Promise<R>;
export type MethodBiFunctionSync<T, U, R> = (a: T, b: U) => R;
export type MethodBiFunctionBoth<T, U, R> = (a: T, b: U) => R|Promise<R>;
export type MethodBiFunction<T, U, R> = MethodBiFunctionAsync<T, U, R>|MethodBiFunctionSync<T, U, R>;
export type MethodBiPredicateAsync<T, U> = (a: T, b: U) => Promise<boolean>;
export type MethodBiPredicateSync<T, U> = (a: T, b: U) => boolean;
export type MethodBiPredicateBoth<T, U> = (a: T, b: U) => boolean|Promise<boolean>;
export type MethodBiPredicate<T, U> = MethodBiPredicateAsync<T, U>|MethodBiPredicateSync<T, U>;
export type MethodBinaryOperatorAsync<T> = (a: T, b: T) => Promise<T>;
export type MethodBinaryOperatorSync<T> = (a: T, b: T) => T;
export type MethodBinaryOperatorBoth<T> = (a: T, b: T) => T|Promise<T>;
export type MethodBinaryOperator<T> = MethodBinaryOperatorAsync<T>|MethodBinaryOperatorSync<T>;
// Collapsibles. Not exactly from Java.
export type MethodCoBiConsumerAsync<T, U> = (a: T, b?: U) => Promise<void>;
export type MethodCoBiConsumerSync<T, U> = (a: T, b?: U) => void;
export type MethodCoBiConsumerBoth<T, U> = (a: T, b?: U) => void|Promise<void>;
export type MethodCoBiConsumer<T, U> = MethodCoBiConsumerAsync<T, U>|MethodCoBiConsumerSync<T, U>;
export type MethodCoBiFunctionAsync<T, U, R> = (a: T, b?: U) => Promise<R>;
export type MethodCoBiFunctionSync<T, U, R> = (a: T, b?: U) => R;
export type MethodCoBiFunctionBoth<T, U, R> = (a: T, b?: U) => R|Promise<R>;
export type MethodCoBiFunction<T, U, R> = MethodCoBiFunctionAsync<T, U, R>|MethodCoBiFunctionSync<T, U, R>;
export type MethodCoBiPredicateAsync<T, U> = (a: T, b?: U) => Promise<boolean>;
export type MethodCoBiPredicateSync<T, U> = (a: T, b?: U) => boolean;
export type MethodCoBiPredicateBoth<T, U> = (a: T, b?: U) => boolean|Promise<boolean>;
export type MethodCoBiPredicate<T, U> = MethodCoBiPredicateAsync<T, U>|MethodCoBiPredicateSync<T, U>;
export type MethodCoBinaryOperatorAsync<T> = (a: T, b?: T) => Promise<T>;
export type MethodCoBinaryOperatorSync<T> = (a: T, b?: T) => T;
export type MethodCoBinaryOperatorBoth<T> = (a: T, b?: T) => T|Promise<T>;
export type MethodCoBinaryOperator<T> = MethodCoBinaryOperatorAsync<T>|MethodCoBinaryOperatorSync<T>;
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