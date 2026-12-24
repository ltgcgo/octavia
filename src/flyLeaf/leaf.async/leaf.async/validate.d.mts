// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import {
	MethodConsumer,
	MethodFunctionSync,
	MethodRunnable
} from "./conventions.d.mts";
import { LeafPermOptions } from "./permission.d.mts";

// This section should have a FVP/MVP during incubation, but will only be fully developed once Fly Leaf is split from Octavia, namely past Fly Leaf 0.1.
// It might be more feasible if the testing portion from the Deno standard library can be forked here, although some restructuring may be required.

/** Test subject receiving session contexts. */
export type LeafTestSubject<T extends LeafBenchmarkSession|LeafCheckSession> = MethodConsumer<T>;

/** Basic container for a subject. */
export interface LeafValidatorBase<T extends LeafBenchmarkSession|LeafCheckSession> {
	/** Subject to be validated against. */
	fn: LeafTestSubject<T>; // FVP
	/** Name of the validator. */
	name: string; // FVP
	/** When evaludated to `true`, the validator shall be ignored.
	*
	* Behaviour depends on runtime and method of execution.
	* - On pure fallback, ignored entries are discarded upon calling to not waste memory, with the ignored entry printed to the console at the same time if applicable.
	* - On Deno-derivatives and aided fallback, ignored entries are discarded just before their execution. */
	ignore?: boolean; // FVP
	/** (WIP) When `true`, the subject are prevented from causing the runtime to quit prematurely. Defaults to the value of the parent, or `false` if with no parent. */
	sanitizeExit?: boolean;
}
/** Commonly used container for a subject. */
export interface LeafValidatorCommon<T extends LeafBenchmarkSession|LeafCheckSession> extends LeafValidatorBase<T> {
	/** (WIP) Only run entries with this set to `true` and set the entire validator as failed, when at least one validator entry sets this to `true`.
	*
	* Behaviour depends on runtime and method of execution.
	* - On pure fallback, only entries with this explicitly set to `false` will not be run.
	* - On Deno-derivatives and aided fallback, this behaves as stated. */
	only?: boolean;
	/** (WIP) Permissions to execute the validator entry. Limitations of the permission system in Fly Leaf still applies.
	*
	* - When set to `"inherit"`, the permissions granted to the current process are kept as-is.
	* - When set to `"none"`, all permissions are revoked for the validator entry. */
	permissions?: LeafPermOptions;
}

/** Descriptions of a single benchmark entry. */
export interface LeafBenchmarkEntry extends LeafValidatorCommon<LeafBenchmarkSession> {
	/** (WIP) When `true`, the benchmark entry is used as the baseline. (For all benchmarks in a file or in a group only?)
	*
	* The first benchmark entry designated as the baseline within a group is chosen as the true baseline. */
	baseline?: boolean;
	/** (WIP) Group name of the benchmark entry.
	*
	* Grouped benchmarks produce grouped summaries, with performance figures of each benchmark entry are compared against each other. */
	group?: string;
	/** Repeat this many times instead. */
	n?: number; // FVP
	/** Repeat and discard this many times to warm up. */
	warmup?: number; // FVP
}
export type BenchDefinition = LeafBenchmarkEntry;

/** Base of session context.
*
* Due to uncertain test lifecycles caused by limitations of runtime differences, it's recommended to design your tests in ways described below, which should also make them less prone to errors due to better hygiene.
* - Do not use runtime-specific validation APIs except Deno, which is provided via Fly Leaf.
* - Do not consolidate different types of validation entries into a single validation file, split and merge them properly and keep them self-contained.
* - Prefer writing asynchronous subject methods over synchronous ones.
* - Do not rely on top-level awaits for initialisation, use lifecycle hooks at the recommended positions for preparations and teardowns. You can use single-pass benchmark entries for benchmarks, or for checks, read `LeafCheckHost` for a list of available lifecycle hooks.
* - Except for the repurposed hooks, avoid making validation entries reliant on the mutation of other entries. Keep validation entries self contained except for the shared preparation and teardown work. */
export interface LeafBaseSession {
	/** Name of the current validator session. */
	name: string; // FVP
	/** URL as a string pointing to the file registered the validator entry. */
	origin: string; // FVP
}

export interface LeafBenchmarkHost {
	(entry: LeafBenchmarkEntry): void;
	(subject: LeafTestSubject<LeafBenchmarkSession>): void; // FVP
	(name: string, subject: LeafTestSubject<LeafBenchmarkSession>): void; // FVP
	(details: Omit<LeafBenchmarkEntry, "fn"|"name">, subject: LeafTestSubject<LeafBenchmarkSession>): void;
	(details: Omit<LeafBenchmarkEntry, "fn">, subject: LeafTestSubject<LeafBenchmarkSession>): void;
	(name: string, details: Omit<LeafBenchmarkEntry, "fn"|"name">, subject: LeafTestSubject<LeafBenchmarkSession>): void;
}

/** Session context of a benchmark. */
export interface LeafBenchmarkSession extends LeafBaseSession {
	/** (WIP) Reset the timer. This is used to rule time spent on preparation work out of benchmarking.
	*
	* On Deno-derivatives, timer resets should not be used for benchmarks averaging below 10 µs, in which the method would be a no-op with overhead remaining, causing warnings to emit. Fly Leaf may change the behaviour due to feasibility reasons. */
	start(): void // FVP
	/** (WIP) Stop the timer. This is used to rule time spent on teardown work out of benchmarking.
	*
	* On Deno-derivatives, timer resets should not be used for benchmarks averaging below 10 µs, in which the method would be a no-op with overhead remaining, causing warnings to emit. Fly Leaf may change the behaviour due to feasibility reasons. */
	end(): void; // FVP
}
export type BenchContext = LeafBenchmarkSession;

/** Session context of a check. */
export interface LeafCheckSession extends LeafBaseSession {
	/** Parent session context if the current session is a child. */
	parent?: LeafCheckSession;
	/** (WIP) Check if the provided ground truth matches the expected snapshot cached in a snapshot file, error out with the provided message if not.
	*
	* File format for snapshots should be compatible with `assertSnapshot` from [`@std/testing/snapshot`](https://web.archive.org/web/20261020225216/https://jsr.io/@std/testing/doc/snapshot). Filesystem permissions are not needed for snapshots cached at the default location, unless the folder or path has been customised.
	*
	* Expectations are stored in the same directory as the check, in `__snapshots__/<snapshotKey>.snap`, where the key is derived from the check and step names. Populate or refresh the expectations by supplying the `--update-snapshots` flag, and the generated expectations must be included in commits. */
	assertSnapshot<T>(ground: T, message?: string): Promise<void>;
	/** (WIP) Check if the provided ground truth matches the expected snapshot cached in a snapshot file.
	*
	* File format for snapshots are compatible with `assertSnapshot` from [`@std/testing/snapshot`](https://web.archive.org/web/20261020225216/https://jsr.io/@std/testing/doc/snapshot). Filesystem permissions are not needed for snapshots cached at the default location, unless the folder or path has been customised.
	*
	* Expectations are stored in the same directory as the check, in `__snapshots__/<snapshotKey>.snap`, where the key is derived from the vachecklidator and step names. Populate or refresh the expectations by supplying the `--update-snapshots` flag, and the generated expectations must be included in commits. */
	assertSnapshot<T>(ground: T, options?: LeafExpectationOptions<T>): Promise<void>;
	/** (WIP) Execute a step in a parent check or step.
	*
	* Resolves to `true` if the step succeeded, or `false` otherwise or the step was ignored. Unless the arguments are invalid, this method should never reject. */
	step(entry: LeafCheckStepEntry): Promise<boolean>;
	/** (WIP) Execute a step in a parent check or step.
	*
	* Resolves to `true` if the step succeeded, or `false` otherwise or the step was ignored. Unless the arguments are invalid, this method should never reject. */
	step(name: string, subject: LeafTestSubject<LeafCheckSession>): Promise<boolean>;
	/** (WIP) Execute a step in a parent check or step.
	*
	* Resolves to `true` if the step succeeded, or `false` otherwise or the step was ignored. Unless the arguments are invalid, this method should never reject. */
	step(subject: LeafTestSubject<LeafCheckSession>): Promise<boolean>;
}
export type TestContext = LeafCheckSession;

/** Basic container for a check. */
export interface LeafCheckEntryBase {
	/** (WIP) Check if all promises initiated by the check entry are settled upon finishing, ensuring no dangling asynchronous operations, and thus mitigating potential logic bugs and memory leaks.
	*
	* Defaults to the value of the parent, or `false` if with no parent. Subject to runtime feature availability. */
	sanitizeOps?: boolean;
	/** (WIP) Check if all resources (as in Unix file descriptors, including but not limited to open files and network connections) opened by the check entry are closed upon finishing.
	*
	* Defaults to the value of the parent, or `false` if with no parent. Affected by runtime feature availability, and is thus the most optimal if all resources are created via `Deno`, `fetch`, `WebSocket` and `WebSocketStream`. */
	sanitizeResources?: boolean;
}

/** Definitions of a single check step entry. */
export interface LeafCheckStepEntry extends LeafValidatorBase<LeafCheckSession>, LeafCheckEntryBase {}
export type TestStepDefinition = LeafCheckStepEntry;

/** Definitions of a single check entry. */
export interface LeafCheckEntry extends LeafValidatorCommon<LeafCheckSession>, LeafCheckEntryBase {
	/** Execute the check this many more times after the first passed check, and all additional checks must pass for the entry to pass. This can surface flaky checks. Expects a non-negative integer.
	*
	* Can be used with `retry`, where each failed additional check cause retries to happen. Setting this property overrides the `--repeats` flag entirely. */
	repeats?: number; // FVP
	/** If the check fails, execute the check up to this many more times until it passes, which causes the check to pass. This can tolerate flaky checks. Expects a non-negative integer.
	*
	* Setting this property overrides the `--retry` flag entirely. */
	retry?: number; // FVP
	/** Check can only persist this long in milliseconds, regardless of promise hangs or synchronous hot loops, after which it's considered a failure.
	*
	* Only positive integers set the deadline. Timed out check entries don't necessarily get terminated mid-run. */
	timeout?: number; // FVP
}
export type TestDefinition = LeafCheckEntry;

/** Check registration and more. */
export interface LeafCheckHost {
	(entry: LeafCheckEntry): void;
	(subject: LeafTestSubject<LeafCheckSession>): void;
	(name: string, subject: LeafTestSubject<LeafCheckSession>): void;
	(details: Omit<LeafCheckEntry, "fn"|"name">, subject: LeafTestSubject<LeafCheckSession>): void;
	(details: Omit<LeafCheckEntry, "fn">, subject: LeafTestSubject<LeafCheckSession>): void;
	(name: string, details: Omit<LeafCheckEntry, "fn"|"name">, subject: LeafTestSubject<LeafCheckSession>): void;
	/** Append a function in the queue that should be called sequentially before all checks are executed.
	*
	* To ensure this works correctly in a check file regardless of the presence of Belladonna, only register before all other types of check entry registrations. */
	beforeAll(subject: MethodRunnable): void;
	/** Append a function in the queue that should be called sequentially before each check is executed.
	*
	* To ensure this works correctly in a check file regardless of the presence of Belladonna, only register before registering the actual check entries. */
	beforeEach(subject: MethodRunnable): void;
	/** Append a function in the stack that should be called sequentially after all checks are executed. The execution order of this lifecycle hook is **not** guaranteed without either native runtime support or aid from Belladonna.
	*
	* To ensure this works correctly in a check file regardless of the presence of Belladonna, only register after all other types of check entry registrations and keep the hooks self-contained. */
	afterAll(subject: MethodRunnable): void;
	/** Append a function in the stack that should be called sequentially after each check is executed.
	*
	* To ensure this works correctly in a check file regardless of the presence of Belladonna, only register before registering the actual check entries. */
	afterEach(subject: MethodRunnable): void;
	/** (WIP) Configure sanitiser defaults per module. Overrides command line flags, but is overridden by session context `sanitize*` calls.
	*
	* Only affects registerations after this method is called. Recommended to be used before any checks are registered, but can be used multiple times nonetheless. */
	sanitizer(options?: {}): void;
	/** (WIP) */
	each?: () => {};
	/** (WIP) */
	ignore?: () => {};
	/** (WIP) */
	only?: () => {};
}

export interface LeafExpectationOptions<T> {
	/** (WIP) Folder to put snapshots in. When overridden from the default, filesystem permissions are required. Relative paths are relative to the check file itself. Defaults to `./__snapshots__`. */
	dir?: string;
	/** (WIP) Message to show upon failure instead of the generated diff. */
	msg?: string;
	/** (WIP) Name for the snapshot file instead of the derived one. When overridden from the default, filesystem permissions are required. */
	name?: string;
	/** (WIP) Exact path to put snapshots in. Filesystem permissions are required when set. Relative paths are relative to the check file itself.
	*
	* This is prioritised over both `dir` and `name`. */
	path?: string;
	/** (WIP) Serialising method to turn a ground truth value into a string.
	*
	* On Deno-derivatives, this defaults to a `Deno.inspect` derivative. The default may be changed in the future to ensure cross-runtime validity. */
	serializer?: MethodFunctionSync<T, string>;
}
export type TestSnapshotOptions<T> = LeafExpectationOptions<T>;

/** (WIP) Register a benchmark entry. For preloaded and default-imported Fly Leaf only, granular exports do not have this. When the entry gets executed depends on the runtime itself heavily, so it's recommended to follow the design guidelines stated in `LeafBaseSession`, which encourages more robust test designs. Subjects must have names provided, either via named functions or via name arguments.
*
* - For runtimes without native benchmark support or when the fallback is force enabled, unless native `test` APIs are offered, benchmarks start as soon as possible if no other benchmark is currently active, or waits until the one registered last finishes.
* - When run via Belladonna in pure fallback mode, benchmarks only start _after_ the module itself completely finishes its evaluation **with** all top-level awaits resolved.
* - For Deno-derivatives, the benchmark entry will be executed after the module has been evaluated fully **with** all top-level awaits resolved.
* - For Node.js after 26.9.0 with `node:bench` available, the behaviour follows its native benchmark runner, where no benchmarks start until the module has been evaluated fully **with** all top-level awaits resolved. Versions before use the fallback, so also check the behaviour in `test`. */
export const bench: LeafBenchmarkHost;

/** Register a check entry. For preloaded and default-imported Fly Leaf only, granular exports do not have this. When the entry gets executed depends on the runtime itself heavily, so it's recommended to follow the design guidelines stated in `LeafBaseSession`, which encourages more robust test designs. Subjects must have names provided, either via named functions or via name arguments.
*
* - For runtimes without native `test` support or when the fallback is force enabled, checks start as soon as possible if no other check is currently active, or waits until the one registered last finishes.
* - When run in aided fallback mode via Belladonna, the check entry will be executed after the module has been evaluated fully **with** all top-level awaits resolved. For a more consistent experience on non-Deno-derivatives, the aided fallback mode might actually be preferrable over runtime-native primitives with more features.
* - For Deno-derivatives, the check entry will be executed after the module has been evaluated fully **with** all top-level awaits resolved.
* - For Bun, the behaviour follows its native test runner, where no checks start until the module has been evaluated fully **with** all top-level awaits resolved.
* - For Node.js, the behaviour follows its native test runner, where no checks start until the module has been evaluated fully. **without** all top-level awaits resolved */
export const test: LeafCheckHost;