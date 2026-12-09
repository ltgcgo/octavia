// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

// This section will be developed once Fly Leaf is split from Octavia.

import {
	ReferrableObject,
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

/** Additional information of an HTTP request. */
export interface LeafRequestContext<T extends LeafAddress> {
	/** Address of the client. */
	remoteAddr: LeafAddress;
	/** A lifecycle promise that resolves once the request has been handled with reponses fully sent, or throws `LeafInterrupted` if the response cannot be sent for various reasons. */
	completed: Promise<void>;
}
export type ServeHandlerInfo<T extends LeafAddress> = LeafRequestContext<T>;

/** A handler for incoming HTTP request, where one web-standard request yields one web-standard response. Prefer returning responses asynchronously unless you have a very good reason.
*
* If this is used via serverless module exports, because Fly Leaf cannot intercept ESM exports, expect the `info` argument to be absent or in a different shape. Avoid serverless module exports with Fly Leaf.
*
* Uses runtime-native handlers when available, or Service Worker responses in serverless runtimes and/or Service Workers. */
export type LeafRequestHandler<T extends LeafAddress> = (req: Request, info?: LeafRequestContext<T>) => Response|Promise<Response>;
export interface LeafRequestHandlerWrapped<T extends LeafAddress> {
	handler?: LeafRequestHandler<T>
}
export type ServeInit<T extends LeafAddress> = LeafRequestHandlerWrapped<T>;

export interface LeafServeDenoOptionsBase<T extends LeafAddress> extends WrappedAbortSignal, LeafRequestHandlerWrapped<T> {
	// This isn't very web-shaped innit?
	/** Fallback handler when the main handler throws errors.
	*
	* This defaults to responding `500 Internal Server Error` with error logs printed to the console, replicating Deno. */
	onError?: (err: unknown) => Response|Promise<Response>;
	// This also isn't very web-shaped innit?
	/** Called when the HTTP server begins serving.
	*
	* This defaults to printing `Listening on <HTTP root URL|DS path>` to the console, replicating Deno. */
	onListen?: (local: T) => void;
	/** When the client accepts a supported compression algorithm, and the response itself is compressible, should the response bodies be compressed.
	*
	* Exact compression criteria and compression algorithms on returned responses unknown, but `gzip` is known to be used. */
	automaticCompression?: boolean;
}
export type ServeOptions<T extends LeafAddress> = LeafServeDenoOptionsBase<T>;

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

export interface LeafServeDenoOptionsVM extends LeafServeDenoOptionsBase<LeafAddressVM>, LeafAddressWithPort {
	/** Specify VSOCK. */
	transport?: "vsock";
	/** Target context identifier. */
	cid: number;
}
export type ServeVsockOptions = LeafServeDenoOptionsVM;

/** An instance of HTTP server. */
export interface LeafServerHTTP<T extends LeafAddress> extends AsyncDisposable, ReferrableObject {
	[Symbol.asyncDispose](): Promise<void>;
	/** Listened local address. */
	addr: T;
	/** A lifecycle promise that resovles on server shutdowns. */
	finished: Promise<void>;
	/** Shut the server down gracefully. The server rejects new connections, waits existing ones to finish, then closes. */
	shutdown(): Promise<void>;
}
export type HttpServer<T extends LeafAddress> = LeafServerHTTP<T>;

/** Serverless function export shape from the undocumented yet de-facto standard. On Deno and Txiki, this export will only be respected if the script is run via the `serve` subcommand.
*
* Avoid using this _at all_ if you intend to use Fly Leaf, as Fly Leaf cannot intercept ESM exports. This is only provided to allow type checks of existing code, which can be achieved via the `satisfies` keyword and exporting the object as the default export.
*
* Node.js does not respect this.
* @deprecated */
export interface LeafServerlessModuleExport {
	/** The de-facto standard respected by Ant, Bun, Cloudflare Workers, Deno, Netlify Edge, Porffor, Txiki.js, Vercel Node.js. */
	fetch: LeafRequestHandler<LeafAddress>;
	/** Same as `LeafServeDenoOptionsBase.onListen`, respected by Deno-derivatives only. */
	onListen?: (local: LeafAddress) => void;
	/** The target port number, respected by Porffor only. */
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
export function serve(options: LeafServeDenoOptionsDS, handler?: LeafRequestHandler<LeafAddressDS>): LeafServerHTTP<LeafAddressDS>;
/** Serve HTTP requests via TCP/IP with the provided handler. If handler is separately provided, the handler provided in the options will be ignored.
*
* Support for TLS encryption is subjecct to runtime feature availability, thus *do not* rely on it being always available. It's recommended for HTTP services to be wired behind dedicated reverse proxies and/or TLS terminators instead in production environments. */
export function serve(options: LeafServeDenoOptionsTCP|LeafServeDenoOptionsTCP&LeafCertificateTLSKeyPairPEM, handler?: LeafRequestHandler<LeafAddressIP>): LeafServerHTTP<LeafAddressIP>;
/** (WIP) Serve HTTP requests via VSOCK to virtual machine guests/hosts with the provided handler. If handler is separately provided, the handler provided in the options will be ignored. */
export function serve(options: LeafServeDenoOptionsVM, handler?: LeafRequestHandler<LeafAddressVM>): LeafServerHTTP<LeafAddressVM>;