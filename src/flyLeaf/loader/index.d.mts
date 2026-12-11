// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import LeafGlobal from "../leaf.full/index.d.mts";
import type * as LeafTypes from "../leaf.full/index.d.mts";

declare global {
	/** Only use it as a namespace, do not import this directly as this does not exist.
	*
	* The Deno global object. Reuses the existing one if the runtime provides it natively. */
	var Deno: typeof LeafGlobal;
	/** Only use it as a namespace, do not import this directly as this does not exist.
	*
	* The Deno global object. Direct Fly Leaf usage regardless of runtime. */
	var Leaf: typeof LeafGlobal;
	/** Only use it as a namespace, do not import this directly as this does not exist. */
	namespace Deno {
		// Permissions.
		export type EnvPermissionDescriptor = LeafTypes.EnvPermissionDescriptor;
		export type FfiPermissionDescriptor = LeafTypes.FfiPermissionDescriptor;
		export type ImportPermissionDescriptor = LeafTypes.ImportPermissionDescriptor;
		export type NetPermissionDescriptor = LeafTypes.NetPermissionDescriptor;
		export type ReadPermissionDescriptor = LeafTypes.ReadPermissionDescriptor;
		export type RunPermissionDescriptor = LeafTypes.RunPermissionDescriptor;
		export type SysPermissionDescriptor = LeafTypes.SysPermissionDescriptor;
		export type WritePermissionDescriptor = LeafTypes.WritePermissionDescriptor;
		export type PermissionDescriptor = LeafTypes.PermissionDescriptor;
		export type PermissionName = LeafTypes.PermissionName;
		export type PermissionOptions = LeafTypes.PermissionOptions;
		export type PermissionOptionsObject = LeafTypes.PermissionOptionsObject;
		export type PermissionState = LeafTypes.PermissionState;
		export type PermissionStatusEventMap = LeafTypes.PermissionStatusEventMap;
		// Environment.
		export type Env = LeafTypes.Env;
		export type MemoryUsage = LeafTypes.MemoryUsage;
		export type Signal = LeafTypes.Signal;
		export type SystemMemoryInfo = LeafTypes.SystemMemoryInfo;
		// IO.
		export type SetRawOptions = LeafTypes.SetRawOptions;
		// File system.
		export type DirEntry = LeafTypes.DirEntry;
		export type FileInfo = LeafTypes.FileInfo;
		export type FsEvent = LeafTypes.FsEvent;
		export type FsEventFlag = LeafTypes.FsEventFlag;
		export type FsFile = LeafTypes.LeafFsFile;
		export type FsWatcher = LeafTypes.FsWatcher;
		export type MakeTempOptions = LeafTypes.MakeTempOptions;
		export type MkdirOptions = LeafTypes.MkdirOptions;
		export type OpenOptions = LeafTypes.OpenOptions;
		export type ReadFileOptions = LeafTypes.ReadFileOptions;
		export type RemoveOptions = LeafTypes.RemoveOptions;
		export type SymlinkOptions = LeafTypes.SymlinkOptions;
		export type WatchOptions = LeafTypes.WatchOptions;
		export type WriteFileOptions = LeafTypes.WriteFileOptions;
		// Web server.
		export type HttpServer<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.HttpServer<T>;
		/** @deprecated */export type ServeDefaultExport = LeafTypes.ServeDefaultExport;
		export type ServeHandler<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.ServeHandler<T>;
		export type ServeHandlerInfo<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.ServeHandlerInfo<T>;
		export type ServeInit<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.ServeInit<T>;
		export type ServeOptions<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.ServeOptions<T>;
		export type ServeTcpOptions = LeafTypes.ServeTcpOptions;
		export type ServeUnixOptions = LeafTypes.ServeUnixOptions;
		export type ServeVsockOptions = LeafTypes.ServeVsockOptions;
		export type UpgradeWebSocketOptions = LeafTypes.UpgradeWebSocketOptions;
		export type WebSocketUpgrade = LeafTypes.WebSocketUpgrade;
		// Child process.
		export type ChildProcess = LeafTypes.ChildProcess;
		export type CommandOptions = LeafTypes.CommandOptions;
		export type CommandOutput = LeafTypes.CommandOutput;
		export type CommandStatus = LeafTypes.CommandStatus;
		// Validation.
		export type BenchDefinition = LeafTypes.BenchDefinition;
		export type BenchContext = LeafTypes.BenchContext;
		export type TestContext = LeafTypes.TestContext;
		export type TestStepDefinition = LeafTypes.TestStepDefinition;
		export type TestDefinition = LeafTypes.TestDefinition;
		export type TestSnapshotOptions<T> = LeafTypes.TestSnapshotOptions<T>;
	}
	/** Only use it as a namespace, do not import this directly as this does not exist. */
	namespace Leaf {
		// Permissions.
		export type LeafPermName = LeafTypes.LeafPermName;
		export type LeafPermState = LeafTypes.LeafPermState;
		export type LeafEnvPermDetails = LeafTypes.LeafEnvPermDetails;
		export type LeafFfiPermDetails = LeafTypes.LeafFfiPermDetails;
		export type LeafImportPermDetails = LeafTypes.LeafImportPermDetails;
		export type LeafNetworkPermDetails = LeafTypes.LeafNetworkPermDetails;
		export type LeafReadPermDetails = LeafTypes.LeafReadPermDetails;
		export type LeafRunPermDetails = LeafTypes.LeafRunPermDetails;
		export type LeafSystemPermDetails = LeafTypes.LeafSystemPermDetails;
		export type LeafWritePermDetails = LeafTypes.LeafWritePermDetails;
		export type LeafPermDetails = LeafTypes.LeafPermDetails;
		export type LeafPermRequest = LeafTypes.LeafPermRequest;
		export type LeafPermOptions = LeafTypes.LeafPermOptions;
		// Environment.
		export type LeafArchLLVM = LeafTypes.LeafArchLLVM;
		export type LeafArchLTGC = LeafTypes.LeafArchLTGC;
		export type LeafBuildInfo = LeafTypes.LeafBuildInfo;
		export type LeafEnv = LeafTypes.LeafEnv;
		export type LeafEnvSnapshot = LeafTypes.LeafEnvSnapshot;
		export type LeafMemoryUsage = LeafTypes.LeafMemoryUsage;
		export type LeafOSID = LeafTypes.LeafOSID;
		export type LeafSystemMemoryInfo = LeafTypes.LeafSystemMemoryInfo;
		export type LeafSystemSignal = LeafTypes.LeafSystemSignal;
		export type LeafVersion = LeafTypes.LeafVersion;
		// IO.
		export type LeafInspectOptions = LeafTypes.LeafInspectOptions;
		export type LeafSetRawOptions = LeafTypes.LeafSetRawOptions;
		export type LeafStandardSink = LeafTypes.LeafStandardSink;
		export type LeafStandardTeleTypeInput = LeafTypes.LeafStandardTeleTypeInput;
		export type LeafTeletypeDimensions = LeafTypes.LeafTeletypeDimensions;
		// File system.
		export type LeafDirEntry = LeafTypes.LeafDirEntry;
		export type LeafFileInfo = LeafTypes.LeafFileInfo;
		export type LeafFsEvent = LeafTypes.LeafFsEvent;
		export type LeafFsEventFlag = LeafTypes.LeafFsEventFlag;
		export type LeafFsWatcher = LeafTypes.LeafFsWatcher;
		export type LeafMakeTempOptions = LeafTypes.LeafMakeTempOptions;
		export type LeafMkdirOptions = LeafTypes.LeafMkdirOptions;
		export type LeafOpenOptions = LeafTypes.LeafOpenOptions;
		export type LeafReadFileOptions = LeafTypes.LeafReadFileOptions;
		export type LeafRemoveOptions = LeafTypes.LeafRemoveOptions;
		export type LeafSymlinkOptions = LeafTypes.LeafSymlinkOptions;
		export type LeafWatchOptions = LeafTypes.LeafWatchOptions;
		export type LeafWriteFileOptions = LeafTypes.LeafWriteFileOptions;
		// Web server.
		export type LeafAcceptedWS = LeafTypes.LeafAcceptedWS;
		export type LeafAcceptWSOptions = LeafTypes.LeafAcceptWSOptions;
		export type LeafRequestContext<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.LeafRequestContext<T>;
		export type LeafRequestHandler<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.LeafRequestHandler<T>;
		export type LeafRequestHandlerBasic = LeafTypes.LeafRequestHandlerBasic;
		export type LeafRequestHandlerWrapped<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.LeafRequestHandlerWrapped<T>;
		export type LeafServeDenoOptionsBase<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.LeafServeDenoOptionsBase<T>;
		export type LeafServeDenoOptionsDS = LeafTypes.LeafServeDenoOptionsDS;
		export type LeafServeDenoOptionsTCP = LeafTypes.LeafServeDenoOptionsTCP;
		export type LeafServeDenoOptionsVM = LeafTypes.LeafServeDenoOptionsVM;
		export type LeafServerHTTP<T extends LeafTypes.LeafAddress = LeafTypes.LeafAddressIP> = LeafTypes.LeafServerHTTP<T>;
		/** @deprecated */export type LeafServerlessModuleExport = LeafTypes.LeafServerlessModuleExport;
		// Child process.
		export type LeafChildRunOptions = LeafTypes.LeafChildRunOptions;
		export type LeafCommandOptions = LeafTypes.LeafCommandOptions;
		export type LeafCommandOutput<execType extends LeafTypes.LeafRunTypes, T extends LeafTypes.LeafCommandDetailsCommon> = LeafTypes.LeafCommandOutput<execType, T>;
		export type LeafCommandFailedOutput<execType extends LeafTypes.LeafRunTypes, T extends LeafTypes.LeafCommandDetailsCommon> = LeafTypes.LeafCommandFailedOutput<execType, T>;
		export type LeafCommandPassedOutput<execType extends LeafTypes.LeafRunTypes, T extends LeafTypes.LeafCommandDetailsCommon> = LeafTypes.LeafCommandPassedOutput<execType, T>;
		export type LeafStdIoMode = LeafTypes.LeafStdIoMode;
		// Validation.
		export type LeafBenchmarkEntry = LeafTypes.LeafBenchmarkEntry;
		export type LeafBaseSession = LeafTypes.LeafBaseSession;
		export type LeafBenchmarkSession = LeafTypes.LeafBenchmarkSession;
		export type LeafCheckSession = LeafTypes.LeafCheckSession;
		export type LeafCheckEntryBase = LeafTypes.LeafCheckEntryBase;
		export type LeafCheckStepEntry = LeafTypes.LeafCheckStepEntry;
		export type LeafCheckEntry = LeafTypes.LeafCheckEntry;
		export type LeafExpectationOptions<T> = LeafTypes.LeafExpectationOptions<T>;
		export type LeafTestSubject<T extends LeafBenchmarkSession|LeafCheckSession> = LeafTypes.LeafTestSubject<T>;
		export type LeafValidatorBase<T extends LeafBenchmarkSession|LeafCheckSession> = LeafTypes.LeafValidatorBase<T>;
		export type LeafValidatorCommon<T extends LeafBenchmarkSession|LeafCheckSession> = LeafTypes.LeafValidatorCommon<T>;
	}
}