// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

/** The vanilla Deno submodule version object. */
declare interface DenoVersion {
	/** The version of Deno Fly Leaf is posing as. */
	deno: string;
	/** If running on Ende, the version of Ende. */
	ende?: string;
	/** The version of TypeScript Fly Leaf is posing as. If the runtime does not have TypeScript support, this field is undefined. */
	typescript?: string;
	/** The version of V8 of the runtime.
	*
	* Presence of this field does not indicate the runtime being based on V8, as some V8-free runtimes like Bun sets this field regardless. */
	v8?: string;
}
/** The Node.js-compatible submodule version object. */
declare interface NodeVersion {
	/** Node.js-native module version. */
	acorn?: string;
	/** Node.js-native module version. */
	ada?: string;
	/** Ant-native module version. */
	ant?: string;
	/** Node.js-compatible module version. */
	ares: string;
	/** Node.js-foreign module version. */
	boringssl?: string;
	/** Bun-native module version. */
	bun?: string;
	/** Node.js-compatible module version. */
	brotli?: string;
	/** Node.js-native module version. */
	cjs_module_lexer?: string;
	/** Node.js-compatible module version. */
	cldr?: string;
	/** Node.js-compatible module version. */
	icu?: string;
	/** Node.js-native module version. */
	http_parser?: string;
	/** Bun-native module version. */
	libarchive?: string;
	/** Bun-native module version. */
	libdeflate?: string;
	/** Ant-native module version. */
	libffi?: string;
	/** Node.js-compatible module version. */
	llhttp?: string;
	/** Ant-native module version. */
	lmdb?: string;
	/** Bun-native module version. */
	lolhtml?: string;
	/** Bun-native module version. */
	lshpack?: string;
	/** Bun-native module version. */
	mimalloc?: string;
	/** Node.js-compatible module version. */
	modules: string;
	/** Node.js-compatible module version. */
	napi?: string;
	/** Node.js-compatible module version. */
	nghttp2?: string;
	/** Node.js-compatible module version. */
	nghttp3?: string;
	/** Node.js-compatible module version. */
	ngtcp2?: string;
	/** Node.js-compatible module version. */
	node: string;
	/** Node.js-compatible module version. */
	openssl: string;
	/** Bun-native module version. */
	picohttpparser?: string;
	/** Ant-native module version. */
	pcre2?: string;
	/** Ant-native module version. */
	skim?: string;
	/** Ant-native module version. */
	silver?: string;
	/** Node.js-native module version. */
	simdutf?: string;
	/** Ant-native module version. */
	simdjson?: string;
	/** Node.js-compatible module version. */
	sqlite?: string;
	/** Bun-native module version. */
	tinycc?: string;
	/** Deno-native module version. */
	typescript?: string;
	/** Node.js-native module version. */
	tz?: string;
	/** Node.js-compatible module version. */
	unicode?: string;
	/** Bun-native module version. */
	usockets?: string;
	/** Ant-native module version. */
	utf8proc?: string;
	/** `libuv`. */
	uv: string;
	/** Bun-native module version. */
	uwebsockets?: string;
	/** Node.js-native module version. */
	uvwasi?: string;
	/** Node.js-compatible module version. */
	v8: string;
	/** Ant-native module version. */
	wamr?: string;
	/** Bun-native module version. */
	webkit?: string;
	/** Bun-native module version. */
	zig?: string;
	/** Node.js-compatible module version. */
	zlib: string;
	/** Node.js-compatible module version. */
	zstd?: string;
}
/** The Txiki.js submodule version object. */
declare interface TxikiVersion {
	/** Txiki.js-native module version. */
	lws?: string;
	/** Txiki.js-native module version. */
	mimalloc?: number;
	/** Txiki.js-native module version. */
	quickjs?: string;
	/** Txiki.js-native module version. */
	sqlite3?: string;
	/** Txiki.js-native module version. */
	tjs?: string;
	/** Txiki.js-native module version. */
	wamr?: string;
}
/** The Deno version object extended by Fly Leaf. */
declare interface LeafVersionBase extends DenoVersion {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	//backend?: "Ant"|"Bun"|"Deno"|"Ende"|"Node"|"Porffor"|"Txiki";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	//engine?: "Ant Silver"|"JavaScriptCore"|"LibJS"|"Porffor"|"QuickJS"|"SpiderMonkey"|"V8";
	/** The version of the actual backend behind Fly Leaf.
	*
	* This field is always provided whenever possible, but made optional to satisfy type checks from the real Deno counterpart. */
	release?: string;
	/** The version of Fly Leaf being run.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	flyLeaf?: string;
	/** When `true`, synchronous versions of the methods are not available, only asynchronous versions are.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	asyncOnly?: boolean;
	/** The runtime-native versions object. */
	versions?: Record<string, string>|(DenoVersion & NodeVersion & TxikiVersion);
}
/** Andromeda. */
declare interface LeafVersionAndromeda extends LeafVersionBase {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	backend?: "Andromeda";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	engine?: "Nova";
}
/** Ant. */
declare interface LeafVersionAnt extends LeafVersionBase {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	backend?: "Ant";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	engine?: "Ant Silver";
}
/** Bun. */
declare interface LeafVersionBun extends LeafVersionBase {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	backend?: "Bun";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	engine?: "JavaScriptCore";
}
/** Deno. */
declare interface LeafVersionDeno extends LeafVersionBase {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	backend?: "Deno";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	engine?: "V8";
}
/** Ende. */
declare interface LeafVersionEnde extends LeafVersionBase {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	backend?: "Ende";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	engine?: "V8";
}
/** Node.js. */
declare interface LeafVersionNode extends LeafVersionBase {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	backend?: "Node";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	engine?: "V8";
}
/** Porffor. */
declare interface LeafVersionPorffor extends LeafVersionBase {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	backend?: "Porffor";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	engine?: "Porffor";
}
/** Txiki.js. */
declare interface LeafVersionTxiki extends LeafVersionBase {
	/** The actual backend behind Fly Leaf.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	backend?: "Txiki";
	/** The actual JS engine behind the runtime.
	*
	* This field is always provided, but made optional to satisfy type checks from the real Deno counterpart. */
	engine?: "QuickJS";
}
/** The Deno version object extended by Fly Leaf. */
export type LeafVersion = LeafVersionAndromeda|LeafVersionAnt|LeafVersionBun|LeafVersionDeno|LeafVersionEnde|LeafVersionNode|LeafVersionPorffor|LeafVersionTxiki;
/** The Deno version object extended by Fly Leaf. */
export type Version = LeafVersion;
/** The Deno version object extended by Fly Leaf. */
export const version: LeafVersion;

/** All possible supported processor architectures in the LLVM format. */
export type LeafArchLLVM = "arm"|"armeb"|"aarch64"|"aarch64_be"|"loongarch64"|"mips"|"mipsel"|"mips64"|"mips64el"|"ppc"|"ppcle"|"ppc64"|"ppc64le"|"riscv32"|"riscv32be"|"riscv64"|"riscv64be"|"systemz"|"wasm32"|"x86"|"x86_64"|"unknown";
/** All possible supported processor architectures in the LTGC format. */
export type LeafArchLTGC = "arm32"|"arm32be"|"arm64"|"arm64be"|"loong64"|"mips"|"mipsle"|"mips64"|"mips64le"|"ppc"|"ppcle"|"ppc64"|"ppc64le"|"riscv32"|"riscv32be"|"riscv64"|"riscv64be"|"s390"|"s390x"|"wasm32"|"x86"|"amd64"|"unknown";
/** All possible supported operating systems in the Deno format. */
export type LeafOSID = "aix"|"android"|"cygwin"|"darwin"|"freebsd"|"haiku"|"illumos"|"linux"|"netbsd"|"openbsd"|"solaris"|"windows"|"unknown";

/** The Deno build information object. */
declare interface DenoBuildInfo {
	/** Processor architecture of the current machine in the LLVM format.
	*
	* Fly Leaf permits way more than the original runtime, because it allows Deno code to be run on not just `aarch64` and `x86_64`. */
	arch: LeafArchLLVM;
	/** Operating system ID of the current machine. */
	os: LeafOSID;
	/** Unknown attribute that's always false. Set to `boolean` here in case this does not satisfy the real Deno build object. */
	standalone: boolean;
	/** Compile target specifier in the LLVM format.
	* - For `darwin`, valid configurations include `aarch64-apple-darwin` and `x86_64-apple-darwin`.
	* - For `windows`, valid configurations include `aarch64-pc-windows` and `x86_64-pc-windows`.
	* - Compiled executables on other operating systems may use their own conventions. */
	target: string;
	/** Target device vendor of the current runtime.
	- `apple`: Exclusive to `darwin`.
	- `linux`: Exclusive to `android` (Termux). Not guaranteed.
	- `pc`: Exclusive to `windows`. */
	vendor: "apple"|"linux"|"pc"|"unknown";
	/** Additional build information that may or may not be present. Some runtimes like Deno may report `gnu` here, but do not treat it as guaranteed. */
	env?: string;
}
/** The Deno build information object extended by Fly Leaf. */
export interface LeafBuildInfo extends DenoBuildInfo {
	/** The processor architecture of the current machine in LTGC format. */
	archNormal?: LeafArchLTGC;
}
/** The Deno build information object extended by Fly Leaf. */
export type BuildInfo = LeafBuildInfo;
/** The Deno build information object extended by Fly Leaf. */
export const build: LeafBuildInfo;

/** A snapshot of the environment variables. */
export interface LeafEnvSnapshot extends Record<string, string> {}
/** Environment variables. */
export interface LeafEnv {
	/** Remove an environment variable.
	*
	* While Deno permits non-strings, Fly Leaf enforces string type checks. */
	delete(key: string): void;
	/** Get the value of an environment variable.
	*
	* While Deno permits non-strings, Fly Leaf enforces string type checks. */
	get(key: string): string|undefined;
	/** Test if an environment variable exists.
	*
	* While Deno permits non-strings, Fly Leaf enforces string type checks. */
	has(key: string): boolean;
	/** Set the value of an environment variable.
	*
	* While Deno permits non-strings, Fly Leaf enforces string type checks. */
	set(key: string, value: string): void;
	/** Take a snapshot of the current environment variables. */
	toObject(): LeafEnvSnapshot;
}
export type Env = LeafEnv;

declare type LeafImportMapBase = Record<string, string?>;
/** Web-compliant [import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) objects. Keys are specifiers, and specifiers ending in forward slashes get all children remapped to it without inferring file extensions, otherwise the remaps are exact.
*
* Pre-processing is employed to support certain features only native to Deno-derivatives, populating a temporary `bellMaps.json` file as well as the `~/.cache/belladonna` folder. For runtimes supporting import maps natively or via aid, both HTTP and JSR imports are supported _only_ if specified in the import maps. */
export interface LeafImportMap {
	/** Global remapping. Keys are specifiers, and values are paths, file URLs, HTTP URLs or JSR specifiers. */
	imports?: LeafImportMapBase;
	/** Import map [resource integrity](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap#integrity_metadata_map). Only certain runtimes respect this field. */
	integrity?: Record<string, string>;
	/** Scoped remapping. Keys are paths or path prefixes, and values are the actual remappings scoped under the path, in the same format as `imports`. */
	scopes?: Record<string, LeafImportMapBase>;
	/** The actual source of the pre-processed import map. Could be any of the following in the decending order if the import map path is not supplied.
	* - `ende.json`
	* - `deno.json` */
	source?: string;
}

/** Memory usage summary snapshot. */
export interface LeafMemoryUsage {
	/** Memory in bytes used to store JS objects by the running instance. */
	external: number;
	/** Total heap size of the running instance in bytes. */
	heapTotal: number;
	/** Used heap size of the running instance in bytes. */
	heapUsed: number;
	/** Resident set size in bytes. Amount of memory actually used by the running instance. */
	rss: number;
}
export type MemoryUsage = LeafMemoryUsage;

/** Additional Fly Leaf settings. */
export interface LeafSettings {
	/** The property is not determined. */
	PROP_UNSET: 0;
	/** The property is false. */
	PROP_FALSE: -1;
	/** The property is true. */
	PROP_TRUE: 1;
	/** Belladonna is completely absent. */
	BELL_ABSENT: 0;
	/** Belladonna is signalled but not activated. */
	BELL_SIGNAL: 1;
	/** Belladonna is activated. */
	BELL_ACTIVE: 2;
	/** Activation state of Belladonna. */
	readonly belladonna: 0|1|2;
	/** If the global debug mode is enabled.
	*
	* Set the `GLOBAL_DEBUG` environment variable to positive numbers to turn this to true. */
	readonly globalDebug: boolean;
	/** If native validators are preferred.
	*
	* Set the `LEAF_NATIVE_VALIDATOR` environment variable to positive numbers to turn this to `1`, to non-positive numbers or invalid inputs to turn this to `-1`, and leave it unset to turn this to `0`. */
	readonly useNativeValidator: -1|0|1;
}

/** System memory statistics summary snapshot. */
export interface LeafSystemMemoryInfo {
	/** An estimation in bytes of how much RAM capacity is available for new processes without swapping. Unlike `cached` or `free`, this field also considers page cache, and the fact that not all reclaimable RAM will be reclaimed. Corresponds to `MemAvailable` in `/proc/meminfo`, and `process.freemem` in Node.js.
	*
	* This field may not always be populated due to OS differences. Like on the real Deno, this is always `0` on Windows. */
	available: number;
	/** Memory capacity occupied by kernel buffers in bytes.
	*
	* This field may not always be populated due to OS differences. Like on the real Deno, this is always `0` on Windows. */
	buffers: number;
	/** Memory capacity occupied by page cache and slabs in bytes.
	*
	* This field may not always be populated due to OS differences. Shell access is required when not on Deno-derivatives. Like on the real Deno, this is never populated anywhere, and is thus always `0`. */
	cached: number;
	/** Vacant RAM capacity in bytes. Corresponds to `MemFree` in `/proc/meminfo`. */
	free: number;
	/** Total RAM capacity in bytes. Corresponds to `MemTotal` in `/proc/meminfo`, and `process.totalmem` in Node.js. */
	total: number;
	/** Vacant swap capacity in bytes.
	*
	* This field may not always be populated due to OS differences. Shell access is required when not on Deno-derivatives. */
	swapFree: number;
	/** Total swap capacity in bytes.
	*
	* This field may not always be populated due to OS differences. Shell access is required when not on Deno-derivatives. */
	swapTotal: number;
}
export type SystemMemoryInfo = LeafSystemMemoryInfo;

/** Valid system signals. Windows does not support signals, as such only a subset of the emulated signals will be available. */
export type LeafSystemSignal = "SIGABRT"|"SIGALRM"|"SIGBREAK"|"SIGBUS"|"SIGCHLD"|"SIGCONT"|"SIGEMT"|"SIGFPE"|"SIGHUP"|"SIGILL"|"SIGINFO"|"SIGINT"|"SIGIO"|"SIGKILL"|"SIGPIPE"|"SIGPOLL"|"SIGPROF"|"SIGPWR"|"SIGQUIT"|"SIGSEGV"|"SIGSTKFLT"|"SIGSTOP"|"SIGSYS"|"SIGTERM"|"SIGTRAP"|"SIGTSTP"|"SIGTTIN"|"SIGTTOU"|"SIGUNUSED"|"SIGURG"|"SIGUSR1"|"SIGUSR2"|"SIGVTALRM"|"SIGWINCH"|"SIGXCPU"|"SIGXFSZ";
export type Signal = LeafSystemSignal;

/** Register the system signal receiver with the given one. Certain OSes only implement a subset of these signals, and certain OSes like Windows rely on emulation.
*
* Be cautious about replacing certain signal receivers. Like `SIGTERM`, as just like on Node.js, the runtime may not be able to quit the normal way. */
export function addSignalListener(signal: LeafSystemSignal, receiver: () => void): void;
/** Command line arguments passed to the running instance. */
export const args: string[];
/** Change the current working directory. */
export function chdir(folder: string|URL): void;
/** Get the current working directory. */
export function cwd(): string;
/** Interact with environment variables. */
export const env: LeafEnv;
/** Get the path to the current running executable. */
export function execPath(): string;
/** Quit the running instance. If `exitCode` is specified, the exit code will be set to the value.
*
* Unlike what's claimed by the official documentation, when `exitCode` is not supplied, the actual implementation will use `Deno.exitCode` instead. */
export function exit(exitCode?: number): never;
/** The exit code of the running instance.
*
* Due to fundamental limitations, this does **not** work with glob imports without applying the overlay, or with granular imports at all. Use `Deno.exit()` instead if not using the runtime global, the default export, or the overlay-applied global. */
export let exitCode: number;
/** Get the group ID of the current running executable. Certain OSes like Windows return `null` instead. */
export function gid(): number|null;
/** Get the hostname of the current device. */
export function hostname(): string;
/** Get the averaged system load factor of the past minute, past 5 minutes and past 15 minutes. */
export function loadavg(): [number, number, number];
/** URL to the entrypoint. */
export const mainModule: string;
/** Summarise a snapshot of the memory usage of the current running instance. */
export function memoryUsage(): LeafMemoryUsage;
/** Reflects [`NO_COLOR`](https://no-color.org/). When `true`, the environment should not use ANSI colours. */
export const noColor: boolean;
/** Get the OS release version string. Equivalent to `uname -r` on POSIX. */
export function osRelease(): string;
/** Get the total system uptime in seconds. */
export function osUptime(): number;
/** Process ID of the current running instance. */
export const pid: number;
/** Parent process ID of the current running instance. */
export const ppid: number;
/** Ensure the given schedule ID returned by `setInterval` or `setTimeout` block the event loop from finishing. */
export function refTimer(scheduleId: number): void;
/** Unregister the system signal receiver with the given one. Certain OSes only implement a subset of these signals, and certain OSes like Windows rely on emulation. */
export function removeSignalListener(signal: LeafSystemSignal, receiver: () => void): void;
/** Additional Fly Leaf settings. Only exists in default exports and globals. Doesn't exist on Deno-derivatives without Fly Leaf. */
export const settings: LeafSettings;
/** Summarise a snapshot of the memory usage statistics of the OS. */
export function systemMemoryInfo(): LeafSystemMemoryInfo;
/** Get the user ID of the current running executable. Certain OSes like Windows return `null` instead. */
export function uid(): number|null;
/** Ensure the given schedule ID returned by `setInterval` or `setTimeout` does not block the event loop from finishing. */
export function unrefTimer(scheduleId: number): void;