// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

// This section will be developed once Fly Leaf is split from Octavia, namely past Fly Leaf 0.1.

/// <reference path="./whatwg.d.mts" />

import {
	MethodBiFunctionBoth,
	MethodCoBiFunctionBoth,
	MethodConsumerSync,
	MethodFunctionBoth,
	ReferrableObject,
	Throws,
	WrappedAbortSignal
} from "./conventions.d.mts";
import {
	LeafAddress,
	LeafAddressDS,
	LeafAddressIP,
	LeafAddressVM,
	LeafAddressWithPort,
	LeafCertificateTLSKeyPairPEM
} from "./net.d.mts";

// Maybe also port the SSE upgrading from WingBlade as `Leaf.leafAcceptSSE`? Could be a good reason to get Eclipsed maintained.

/** A successful WebSocket upgrade. */
export interface LeafAcceptedWS<T extends LeafAcceptWSOptions = LeafAcceptWSOptions> {
	/** Response to be returned by serve handlers.
	*
	* On Bun, Node.js and Txiki, this isn't actually used, so a `503` response with text "WebSocket upgrade failure" will be returned instead in case upgrading truly failed, as such do not access the response on any runtime. This paradigm has been battle tested by WingBlade in both [Node.js](https://github.com/ltgcgo/wingblade/blob/main/src/node/web.mjs) and [Bun](https://github.com/ltgcgo/wingblade/blob/main/src/bun/web.mjs). */
	response: Response;
	/** Server-side `WebSocket` instance.
	*
	* This is `WebSocketServer` on Deno 1.x, so a partial revival might be required to pass Deno 1.x type checks. Exact mechanisms unknown.
	* - On Ant, Deno and Ende, this is an unmodified native WebSocket instance.
	* - On Bun, Node.js, Porffor and Txiki, the global `WebSocket` constructor will be swapped to satisfy this constraint. */
	socket: T["stream"] extends true ? undefined : WebSocket;
	/** (WIP) Server-side `WebSocketStream` instance.
	*
	* [Currently going through proposals](https://github.com/are-we-dodo-yet/dodo/issues/62). */
	stream: T["stream"] extends true ? WebSocketStream : undefined;
}
export type WebSocketUpgrade<T extends LeafAcceptWSOptions = LeafAcceptWSOptions> = LeafAcceptedWS<T>;

/** Node.js compatible fields are not supported by Fly Leaf. */
export interface LeafAcceptWSOptions {
	/** An unsupported Node.js-compatible field in Deno, which will cause `TypeError`s to be thrown on non-native runtimes if set. Fly Leaf embeds this transparently when using Node.js-compatible backend implementations, so this is never needed.
	* @deprecated */
	head?: Throws<TypeError, never>;
	/** Longest duration allowed for a client to stop responding to `pong` events, after which the WebSocket connection will close and error out. Set to `0` to disable. Defaults to `30`.
	*
	* This option is not respected by Ant, and is thus always `30`. */
	idleTimeout?: number;
	/** Set the `.protocol` property on the client via the `Sec-WebSocket-Protocol` header. This typically should be one of the values sent by the client. */
	protocol?: string;
	/** An unsupported Node.js-compatible field in Deno, which will cause `TypeError`s to be thrown on non-native runtimes if set. Fly Leaf embeds this transparently when using Node.js-compatible backend implementations, so this is never needed.
	* @deprecated */
	socket?: Throws<TypeError, never>;
	/** (WIP) Should `WebSocketStream` be used instead of `WebSocket`. Defaults to `false`.
	*
	* [Currently going through proposals](https://github.com/are-we-dodo-yet/dodo/issues/62). */
	stream?: boolean;
}
export type UpgradeWebSocketOptions = LeafAcceptWSOptions;

/** Additional information of an HTTP request. */
export interface LeafRequestContext<T extends LeafAddress = LeafAddressIP> {
	/** Address of the client. */
	remoteAddr: T;
	/** A lifecycle promise that resolves once the request has been handled with responses fully sent, or throws `LeafInterrupted` if the response cannot be sent for various reasons. */
	completed: Promise<void>;
}
export type ServeHandlerInfo<T extends LeafAddress = LeafAddressIP> = LeafRequestContext<T>;

/** A handler for incoming HTTP request, where one web-standard request yields one web-standard response. Prefer returning responses asynchronously unless you have a very good reason.
*
* If this is used via serverless module exports, because Fly Leaf cannot intercept ESM exports, expect the `info` argument to be absent or in a different shape. Avoid serverless module exports with Fly Leaf.
*
* Uses runtime-native handlers when available, or Service Worker responses in serverless runtimes and/or Service Workers. */
export type LeafRequestHandler<T extends LeafAddress = LeafAddressIP> = MethodBiFunctionBoth<Request, LeafRequestContext<T>, Response>;
export type ServeHandler<T extends LeafAddress = LeafAddressIP> = LeafRequestHandler<T>;
export type LeafRequestHandlerBasic = MethodCoBiFunctionBoth<Request, unknown, Response>;
export interface LeafRequestHandlerWrapped<T extends LeafAddress = LeafAddressIP> {
	handler: LeafRequestHandler<T>
}
export type ServeInit<T extends LeafAddress = LeafAddressIP> = LeafRequestHandlerWrapped<T>;

export interface LeafServeDenoOptionsBase<T extends LeafAddress = LeafAddressIP> extends WrappedAbortSignal {
	// This isn't very web-shaped innit?
	/** Fallback handler when the main handler throws errors.
	*
	* This defaults to responding `500 Internal Server Error` with error logs printed to the console, replicating Deno. */
	onError?: MethodFunctionBoth<unknown, Response>;
	// This also isn't very web-shaped innit?
	/** Called when the HTTP server begins serving.
	*
	* This defaults to printing `Listening on <HTTP root URL|DS path>` to the console, replicating Deno. */
	onListen?: MethodConsumerSync<T>;
	/** When the client accepts a supported compression algorithm, and the response itself is compressible, should the response bodies be compressed.
	*
	* Exact compression criteria and compression algorithms on returned responses unknown, but `gzip` is known to be used. */
	automaticCompression?: boolean;
}
export type ServeOptions<T extends LeafAddress = LeafAddressIP> = LeafServeDenoOptionsBase<T>;

export interface LeafServeDenoOptionsDS extends LeafServeDenoOptionsBase<LeafAddressDS> {
	/** Specify Unix domain sockets. */
	transport?: "unix";
	/** Target domain socket path. */
	path: string;
}
export type ServeUnixOptions = LeafServeDenoOptionsDS;

export interface LeafServeDenoOptionsTCP extends LeafServeDenoOptionsBase<LeafAddressIP> {
	/** Specify TCP. */
	transport?: "tcp";
	/** Target IP address to listen on. Defaults to `0.0.0.0`, which means all IPv4 addresses and does not include IPv6. */
	hostname?: string;
	/** Target port to listen on. Defaults to `8000`. */
	port?: number;
	/** When true, set `SO_REUSEPORT` on POSIX systems. */
	reusePort?: boolean;
	/** Maximum amount of queued unprocessed inbound connections. The OS kernel takes this as a suggestion, and may change it as it sees fit (like rounding up to the next power of 2 plus 1). The limit differs per OS. */
	tcpBacklog?: number;
}
export type ServeTcpOptions = LeafServeDenoOptionsTCP;

export interface LeafServeDenoOptionsVM extends LeafServeDenoOptionsBase<LeafAddressVM>, LeafAddressWithPort {
	/** Specify VSOCK. */
	transport?: "vsock";
	/** Target context identifier. */
	cid: number;
}
export type ServeVsockOptions = LeafServeDenoOptionsVM;

/** An instance of HTTP server.
* - On Ant, Bun, Deno, Ende and Txiki.js, this is backed by their respective web-first `serve` implementations.
* - On Node.js, this is backed by `node:http`.
*
* The behaviour also differs between runtimes.
* - On Deno, Ende, Bun, Node.js and Txiki.js, requests are fully duplex, so response bodies can be sent before request bodies end. Note that the same doesn't apply to `fetch` on Txiki.js.
* - On Ant, incomplete request bodies block responses from being sent, making bidirectional request tunnels unfeasible. Note that `fetch` with request body streams will likely cause throws on Ant. */
export interface LeafServerHTTP<T extends LeafAddress = LeafAddressIP> extends AsyncDisposable, ReferrableObject {
	[Symbol.asyncDispose](): Promise<void>;
	/** Listened local address. */
	addr: T;
	/** A lifecycle promise that resolves on server shutdowns. */
	finished: Promise<void>;
	/** Shut the server down gracefully. The server rejects new connections, waits existing ones to finish, then closes. */
	shutdown(): Promise<void>;
}
export type HttpServer<T extends LeafAddress = LeafAddressIP> = LeafServerHTTP<T>;

/** Serverless function export shape from the undocumented yet de-facto standard. On Deno and Txiki, this export will only be respected if the script is run via the `serve` subcommand.
*
* Avoid using this _at all_ if you intend to use Fly Leaf without Belladonna, as Fly Leaf cannot intercept ESM exports. This is only provided to allow type checks of existing code, which can be achieved via the `satisfies` keyword and exporting the object as the default export.
*
* Node.js does not respect this.
* @deprecated */
export interface LeafServerlessModuleExport {
	/** The de-facto standard respected by Ant, Bun, Cloudflare Workers, Deno, Netlify Edge, Porffor, Txiki.js, Vercel Node.js. Supported by Belladonna. */
	fetch: LeafRequestHandler<LeafAddress>|LeafRequestHandlerBasic;
	/** The target listening IP, respected by Ant. Supported by Belladonna. */
	hostname?: string;
	/** Same as `LeafServeDenoOptionsBase.onListen`, respected by Deno-derivatives only. Supported by Belladonna. */
	onListen?: MethodConsumerSync<LeafAddress>;
	/** The target port number, respected by Ant and Porffor. Supported by Belladonna. */
	port?: number;
}
/** @deprecated */
export type ServeDefaultExport = LeafServerlessModuleExport;

// Why in the name of Moonbutt do you have 6 freaking overloads in Deno?! Now I have to inherit this mess!
// Also the conflict resolution order is DS → VM → tunnel (whatever that is) → TCP.
/** Serve HTTP requests with the provided handler.
*
* Unless writing for serverless functions and/or service workers, this overload is not recommended despite its convenience. */
export function serve(handler: LeafRequestHandler<LeafAddressIP>): LeafServerHTTP<LeafAddressIP>;
/** Serve HTTP requests via Unix domain sockets with the provided handler. If handler is separately provided, the handler provided in the options will be ignored. */
export function serve(options: LeafServeDenoOptionsDS, handler: LeafRequestHandler<LeafAddressDS>): LeafServerHTTP<LeafAddressDS>;
/** Serve HTTP requests via Unix domain sockets with the provided handler. If handler is separately provided, the handler provided in the options will be ignored. */
export function serve(options: LeafServeDenoOptionsDS&LeafRequestHandlerWrapped<LeafAddressDS>): LeafServerHTTP<LeafAddressDS>;
/** Serve HTTP requests via TCP/IP with the provided handler. If handler is separately provided, the handler provided in the options will be ignored.
*
* Support for TLS encryption is subject to runtime feature availability, thus *do not* rely on it being always available. It's recommended for HTTP services to be wired behind dedicated reverse proxies and/or TLS terminators instead in production environments. */
export function serve(options: LeafServeDenoOptionsTCP|LeafServeDenoOptionsTCP&LeafCertificateTLSKeyPairPEM, handler: LeafRequestHandler<LeafAddressIP>): LeafServerHTTP<LeafAddressIP>;
/** Serve HTTP requests via TCP/IP with the provided handler. If handler is separately provided, the handler provided in the options will be ignored.
*
* Support for TLS encryption is subject to runtime feature availability, thus *do not* rely on it being always available. It's recommended for HTTP services to be wired behind dedicated reverse proxies and/or TLS terminators instead in production environments. */
export function serve(options: (LeafServeDenoOptionsTCP|LeafServeDenoOptionsTCP&LeafCertificateTLSKeyPairPEM)&LeafRequestHandlerWrapped<LeafAddressIP>): LeafServerHTTP<LeafAddressIP>;
/** (WIP) Serve HTTP requests via VSOCK to virtual machine guests/hosts with the provided handler. If handler is separately provided, the handler provided in the options will be ignored. */
export function serve(options: LeafServeDenoOptionsVM, handler: LeafRequestHandler<LeafAddressVM>): LeafServerHTTP<LeafAddressVM>;
/** (WIP) Serve HTTP requests via VSOCK to virtual machine guests/hosts with the provided handler. If handler is separately provided, the handler provided in the options will be ignored. */
export function serve(options: LeafServeDenoOptionsVM&LeafRequestHandlerWrapped<LeafAddressVM>): LeafServerHTTP<LeafAddressVM>;

// If the mixed asynchronous return isn't exactly feasible, there probably would be `leafAcceptWS` later on, who knows.
/** Accept and upgrade an incoming HTTP request to WebSocket. The `response` property from the returned object must be returned by handlers, and its `socket` property is used to handle WebSocket communications.
* - On Deno and Ende, the WS server is a native passthrough.
* - On Ant, the WS server is backed by its Deno-like native `AntFetchContext.upgradeWebSocket`.
* - On Bun and Txiki.js, the WS server is backed by their native WebSocket implementations via [the tested back-referencing paradigm](https://github.com/ltgcgo/wingblade/blob/main/src/bun/web.mjs).
* - On Node.js and Porffor, the WS server is backed by `ws` via [the tested back-referencing paradigm](https://github.com/ltgcgo/wingblade/blob/main/src/node/web.mjs), installed separately by the Fly Leaf user on-demand. */
export function upgradeWebSocket<T extends LeafAcceptWSOptions>(req: Request, options?: T): LeafAcceptedWS<T>;