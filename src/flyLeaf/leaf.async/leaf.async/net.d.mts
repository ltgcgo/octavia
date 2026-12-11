// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

// This section will be developed once Fly Leaf is split from Octavia, namely past Fly Leaf 0.1.

import {
	DisposableObject,
	ReferrableObject
} from "./conventions.d.mts";
import {
	LeafHandlerReadable,
	LeafHandlerWritable
} from "./io.d.mts";

/** Any connection that has ports. */
export interface LeafAddressWithPort {
	/** The port number. Should be `uint16`. */
	port: number;
}
/** Address of a connection over a Unix domain socket.
*
* Availability depends solely on the underlying runtime. */
export interface LeafAddressDS {
	/** The exact transport protocol on top of DS. */
	transport: "unix"|"unixpacket";
	/** The file system path. Depending on the runtime, special handling for abstract domain sockets may be available. */
	path: string;
}
export type UnixAddr = LeafAddressDS;
/** Address of a connection over IP. */
export interface LeafAddressIP extends LeafAddressWithPort {
	/** The exact OSI layer 4 protocol on top of IP. */
	transport: "tcp"|"udp";
	/** The IP address. */
	hostname: string;
}
export type NetAddr = LeafAddressIP;
/** (WIP) Address of a connection over a VSOCK transport between a guest VM and a host.
*
* Availability depends solely on the underlying runtime. */
export interface LeafAddressVM extends LeafAddressWithPort {
	/** The VSOCK transport protocol. */
	transport: "vsock";
	/** Peer **c**ontext **id**entifier. */
	cid: number;
}
export type VsockAddr = LeafAddressVM;
/** Address of a connection. */
export type LeafAddress = LeafAddressDS|LeafAddressIP|LeafAddressVM;
export type Addr = LeafAddress;

/** Supply TLS certificate key pairs in the Privacy Enhanced Mail format.
*
* Deno-derivatives support RSA, ECDSA (P-256/384/521) and PKCS-8. */
export interface LeafCertificateTLSKeyPairPEM {
	/** PEM format. */
	keyFormat?: "pem";
	/** The private key as a string. If using Certbot, this is usually the content of `privkey.pem`. */
	key: string;
	/** The full certificate chain as a string. If using Certbot, this is usually the content of `fullchain.pem`. */
	cert: string;
}

/** (WIP) A stream-oriented bi-directional network connection. */
export interface LeafSession<T extends LeafAddress> extends LeafHandlerReadable, LeafHandlerWritable, DisposableObject, ReferrableObject, Disposable {
	[Symbol.dispose](): void;
	/** The local address. */
	readonly localAddr: T;
	/** Ingress or inbound data, available as a stream. */
	readable: ReadableStream<Uint8Array>;
	/** The remote address. */
	readonly remoteAddr: T;
	/** Egress or outbound data, available as a stream. */
	writable: WritableStream<Uint8Array>;
	/** Close the egress (outbound) side. Commonly seen in half-duplex connections, like certain HTTP implementations.
	*
	* Unless the ingress (inbound) must remain available until closure, prefer `close` instead. */
	closeWrite(): Promise<void>;
}
export type Conn<T extends LeafAddress> = LeafSession<T>;

/** A connection over Unix domain socket. */
export type LeafSessionDS = LeafSession<LeafAddressDS>;
export type UnixConn = LeafSessionDS;

/** A connection over TCP/IP. */
export interface LeafSessionTCP extends LeafSession<LeafAddressIP> {
	/** Control if the TCP stream should disable fragment concatenation by setting `TCP_NODELAY`. In most OSes, this toggles Nagle's algorithm.
	*
	* When `true`, fragment concatenation will be disabled, and vice versa. Will do nothing if nothing is set. */
	setNoDelay(noDelay?: boolean): void;
	/** Control if the TCP keep alive probes should be enabled.
	*
	* When `true`, TCP keepalive probing will be enabled, and vice versa. Will do nothing if nothing is set. */
	setKeepAlive(keepAlive?: boolean): void;
}
export type TcpConn = LeafSessionTCP;

/** (WIP) A connection over VSOCK. */
export type LeafSessionVM = LeafSession<LeafAddressVM>;
export type VsockConn = LeafSessionVM;