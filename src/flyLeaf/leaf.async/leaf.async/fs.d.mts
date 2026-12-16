// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

// WIP: Translate Node.js errors into Deno-native errors.

import {
	DisposableObject,
	MethodFunctionAsync,
	WrappedAbortSignal
} from "./conventions.d.mts";
import {
	LeafSeekMode,
	LeafSetRawOptions
} from "./io.d.mts";

/** Meta information of a folder entry from `Leaf.readDir`. */
export interface LeafDirEntry {
	/** Entry name. */
	name: string;
	/** If the entry is a directory. */
	isDirectory: boolean;
	/** If the entry is a normal file. */
	isFile: boolean;
	/** If the entry is a symbolic link. */
	isSymlink: boolean;
}
export type DirEntry = LeafDirEntry;

/** Meta information of a specific path. Suspiciously close to Node.js conventions. */
export interface LeafFileInfo {
	/** Last access time. */
	atime?: Date;
	/** Creation time. */
	birthtime?: Date;
	/** Block size for file system I/O. Only available on Unix-likes. */
	blksize?: number;
	/** Number of blocks allocated to the entity on the path. */
	blocks?: number;
	/** Last change time. */
	ctime?: Date;
	/** ID of the device containing the entity on the path. */
	dev: number;
	/** Group ID of the owner of the entity on the path. */
	gid?: number;
	/** `inode` number on Unix-likes, or file index number on Windows. Not guaranteed to exist on all platforms. */
	ino?: number;
	/** If the path points to a block device. Only available on Unix-likes. */
	isBlockDevice?: boolean;
	/** If the path points to a character device. Only available on Unix-likes. */
	isCharDevice?: boolean;
	/** If the path points to a regular directory. */
	isDirectory: boolean;
	/** If the path points to a FIFO (first-in first-out, or a queue). Only available on Unix-likes. */
	isFifo?: boolean;
	/** If the path points to a regular file. */
	isFile: boolean;
	/** If the path points to a (Unix domain) socket. Only available on Unix-likes. */
	isSocket?: boolean;
	/** If the path points to a symbolic link. */
	isSymlink: boolean;
	/** Unix file mode as three octal digits. */
	mode?: number;
	/** Last modification time. */
	mtime?: Date;
	/** Number of hard links the entity on the path. */
	nlink?: number;
	/** Device ID of the entity on the path. */
	rdev?: number;
	/** Size in bytes. */
	size: number;
	/** User ID of the owner of the entity on the path. */
	uid?: number;
}
export type FileInfo = LeafFileInfo;

export type LeafFsEventFlag = "rescan";
export type FsEventFlag = LeafFsEventFlag;

/** (WIP) An event instance from a watched filesystem. */
export interface LeafFsEvent {
	/**  */
	flag?: LeafFsEventFlag;
	/** Exact type of the file system event within the watched scope. Fly Leaf defines the types of events below, which tries to be close to Deno's behaviour but cannot guarantee 100% behaviour match, as Deno's own behaviour is flaky across different platforms at best.
	* - `access`: Object accessed. This can be close-after-write or a change in the last access timestamp.
	* - `create`: Object appeared in the scope.
	* - `modify`: Object attribute or data changed.
	* - `remove`: Object disappeared in the scope.
	* - `rename`: Object renamed/moved within the scope. Fly Leaf may buffer file system removal and creation events for a short while to attempt recreation of this event, but its success is never guaranteed.
	* - `any`, `other`: Unknown use. Fly Leaf avoids emitting either. */
	kind: "access"|"create"|"modify"|"remove"|"rename"|"other"|"any";
	/** Filesystem paths associated with the event. */
	path: string[];
}
/** Deno-compatible alias. */
export type FsEvent = LeafFsEvent;

/** A filesystem watcher handle. */
export interface LeafFsWatcher extends AsyncIterable<LeafFsEvent>, DisposableObject, Disposable {
	/** Stop and close the filesystem watcher. The async iterable will close after the method is called. */
	close(): void;
	/** Stop and close the filesystem watcher. What's supplied as the first argument is returned as-is as the iterator result. The async iterable will close after the method is called, but the value supplied here will not surface in the actual watcher. */
	return?: <T>(x?: T) => Promise<IteratorResult<T>>;
}
/** Deno-compatible alias. */
export type FsWatcher = LeafFsWatcher;

/** A file handle. */
export class LeafFsFile implements DisposableObject, Disposable {
	[Symbol.dispose](): void;
	/** The binary content to read from the file, present in a WHATWG readable stream.
	*
	* The stream takes the ownership of the file, where closing and aborting it closes the file automatically. Avoid other non-metadata operations as long as the stream is in use, including the other stream. */
	readable: ReadableStream<Uint8Array>;
	/** The binary content to write to the file, present in a WHATWG writable stream.
	*
	* The stream takes the ownership of the file, where closing and aborting it closes the file automatically. Avoid other non-metadata operations as long as the stream is in use, including the other stream. */
	writable: WritableStream<Uint8Array>;
	/** Close the file. */
	close(): void;
	/** If the file is actually a teletype (terminal). */
	isTerminal(): boolean;
	/**  */
	lock(exclusive?: boolean): Promise<void>;
	/**  */
	readonly read?: MethodFunctionAsync<Uint8Array, number|null>;
	/**  */
	seek(offset: number|bigint, whence: LeafSeekMode): Promise<number>;
	/** Same as `LeafStandardTeleTypeInput.setRaw`. */
	setRaw(mode: boolean, options?: LeafSetRawOptions): void;
	/** Same as `Deno.stat`. */
	stat(): Promise<LeafFileInfo>;
	/** Commit all pending data and metadata operations. */
	sync(): Promise<void>;
	/** Commit all pending data operations. */
	syncData(): Promise<void>;
	/**  */
	truncate(size?: number): Promise<void>;
	/**  */
	tryLock(exclusive?: boolean): void;
	/**  */
	unlock(): Promise<void>;
	/**  */
	utime(atime: number|Date, mtime: number|Date): Promise<void>;
	/**  */
	readonly write?: MethodFunctionAsync<Uint8Array, number>;
}
/** Deno-compatible alias. */
export const FsFile: typeof LeafFsFile;

/** Options for temporary entity creation. */
export interface LeafMakeTempOptions {
	/** The target temporary folder.
	*
	* When this is not set, it defaults to the environment variable `TMPDIR` first, then the OS-native temporary folder. */
	dir?: string;
	/** String prefix of the random name. Defaults to `""` (empty string). */
	prefix?: string;
	/** String suffix of the random name. Defaults to `""` (empty string). */
	suffix?: string;
}
/** Deno-compatible alias. */
export type MakeTempOptions = LeafMakeTempOptions;

/** Options for folder creation. */
export interface LeafMkdirOptions {
	/** The permissions (e.g. `0o777`) associated with the target. */
	mode?: number;
	/** Attempt to create directories recursively, akin to `mkdir -p` on POSIX. */
	recursive?: boolean;
}
/** Deno-compatible alias. */
export type MkdirOptions = LeafMkdirOptions;

/** Options for file opening. */
export interface LeafOpenOptions {
	/** When true, imply `write: true` and append data to the end of a file. */
	append?: boolean;
	/** When true, create the file if it doesn't already exist. Requires write permissions. */
	create?: boolean;
	/** When true, no existing file at the path is allowed before a new one is created. Requires write or append permissions, causes `create` and `truncate` to be ignored. */
	createNew?: boolean;
	/** The permissions (e.g. `0o777`) associated with the target. */
	mode?: number;
	/** When true, request read permissions. */
	read?: boolean;
	/** When true, the target file will have its data purged and size set to 0. Requires write permissions. */
	truncate?: boolean;
	/** When true, request write permissions. */
	write?: boolean;
}
/** Deno-compatible alias. */
export type OpenOptions = LeafOpenOptions;

/** Options for reading. */
declare type LeafReadFileOptions = WrappedAbortSignal;
/** Deno-compatible alias. */
export type ReadFileOptions = WrappedAbortSignal;

/** Options for removal. */
export interface LeafRemoveOptions {
	/** If the removal needs to be recursive, akin to `rm -r`. */
	recursive?: boolean;
}
/** Deno-compatible alias. */
export type RemoveOptions = LeafRemoveOptions;

/** Options for symbolic links. */
export interface LeafSymlinkOptions {
	/**  */
	type: "file"|"dir"|"junction";
}
/** Deno-compatible alias. */
export type SymlinkOptions = LeafSymlinkOptions;

export interface LeafWatchOptions {
	/** Monitor all children if the target is a folder. Defaults to `true`. */
	recursive?: boolean;
	/** The path(s) to sieve out from the returned events. Ignoring a folder also ignores everything contained within it.
	*
	* Do note that relative paths are resolved against the working directory of the current runtime instance, not the specified path. Paths being sieved out may also require read permissions depending on the runtime. */
	ignore?: string|string[];
}
// The Deno-compatible alias doesn't exist.

/** Options for writing. */
export interface LeafWriteFileOptions extends WrappedAbortSignal {
	/** When true, imply `write: true` and append data to the end of a file. */
	append?: boolean;
	/** When true, create the file if it doesn't already exist. Requires write permissions. */
	create?: boolean;
	/** When true, no existing file at the path is allowed before a new one is created. Requires write or append permissions, causes `create` and `truncate` to be ignored. */
	createNew?: boolean;
	/** The permissions (e.g. `0o777`) associated with the target. */
	mode?: number;
}
/** Deno-compatible alias. */
export type WriteFileOptions = LeafWriteFileOptions;

/** Change the permissions of a path. */
export function chmod(path: string|URL, mode: number): Promise<void>;
/** Change the ownership of a path. */
export function chown(path: string|URL, uid: number|null, gid: number|null): Promise<void>;
/** Copy the file from source to the target with its permissions intact. Will overwrite the file at target, and will fail if the target path is not writable. */
export function copyFile(sourcePath: string|URL, targetPath: string|URL): Promise<void>;
/** Create a file and return its handle. If a file already exists, truncate it. */
export function create(path: string|URL): Promise<LeafFsFile>;
/** Create a hard link pointing to the target path, akin to `ln`. */
export function link(sourcePath: string, targetPath: string): Promise<void>;
/** Gather meta information of a path with symbolic link awareness. If a symbolic link is encountered, information of the symbolic link itself will be obtained. */
export function lstat(path: string|URL): Promise<LeafFileInfo>;
/** Create a new temporary folder in the default OS temporary file folder.
*
* Separate calls create separate temporary folders, which need to be removed manually later when unneeded. */
export function makeTempDir(options?: LeafMakeTempOptions): Promise<string>;
/** Create a new temporary file in the default OS temporary file folder.
*
* Separate calls create separate temporary files, which need to be removed manually later when unneeded. */
export function makeTempFile(options?: LeafMakeTempOptions): Promise<string>;
/** Create a new folder at the specified path, akin to `mkdir`. */
export function mkdir(path: string|URL, options?: LeafMkdirOptions): Promise<void>;
/** Open a file and get a handle. */
export function open(path: string|URL, options?: LeafOpenOptions): Promise<LeafFsFile>;
/** Iterate through all children within a directory. */
export function readDir(path: string|URL): AsyncGenerator<LeafDirEntry, void, void>;
/** Read binary data from the specified path. */
export function readFile(path: string|URL, options?: LeafReadFileOptions): Promise<Uint8Array>;
/** Resolve the symbolic link. */
export function readLink(path: string|URL): Promise<string>;
/** Read text data from the specified path. */
export function readTextFile(path: string|URL, options?: LeafReadFileOptions): Promise<string>;
/** Resolve the path down to the absolute path. Symbolic links are fully resolved. */
export function realPath(path: string|URL): Promise<string>;
/** Remove the file or the directory on the path, akin to `rm`. */
export function remove(path: string|URL, options?: LeafRemoveOptions): Promise<void>;
/** Rename/move the old path to the new path, akin to `mv`. */
export function rename(sourcePath: string|URL, targetPath: string|URL): Promise<void>;
/** Gather meta information of a path with no symbolic link awareness. If a symbolic link is encountered, information of the file it finally points to will be obtained. */
export function stat(path: string|URL): Promise<LeafFileInfo>;
/** Create a symbolic link pointing to the target path, akin to `ln -s`. */
export function symlink(sourcePath: string|URL, targetPath: string|URL, options?: LeafSymlinkOptions): Promise<void>;
/** Truncate or expand a file until it reaches the desired size. */
export function truncate(path: string, size?: number): Promise<void>;
/** Retrieve the current process umask. If `mask` is provided, set the process umask to the provided mask, then return the previous umask.
*
* If umask changes bypass Fly Leaf, the returned value can go stale. Workers may not be able to change umasks. */
export function umask(mask?: number): number;
/** Change the access and modification time, akin to `touch -c -a` and `touch -c -m`. Time can be either UNIX epoch seconds or Date objects. */
export function utime(path: string|URL, atime: number|Date, mtime: number|Date): Promise<void>;
/** (WIP) Start observation of file system events of an existing file or folder.
*
* Some user actions can be perceived as singular, yet generating multiple events. Availability of different events and even file system observation itself differ between different OSes. Some host runtimes also coalesce various different event types down to a reduced set, which Fly Leaf will attempt a more granular best-effort reconstruction. Read `LeafFsEvent.kind` for details. */
export function watchFs(path: string|URL, options?: LeafWatchOptions): LeafFsWatcher;
/** Write binary data to the specified path. */
export function writeFile(path: string|URL, data: Uint8Array|ReadableStream<Uint8Array>, options?: LeafWriteFileOptions): Promise<void>;
/** Write text data to the specified path. */
export function writeTextFile(path: string|URL, data: string|ReadableStream<string>, options?: LeafWriteFileOptions): Promise<void>;