// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

const Deno = self.Deno ?? self.Ende;

export const chmod = Deno.chmod;
export const chown = Deno.chown;
export const copyFile = Deno.copyFile;
export const create = Deno.create;
export const link = Deno.link;
export const lstat = Deno.lstat;
export const makeTempDir = Deno.makeTempDir;
export const makeTempFile = Deno.makeTempFile;
export const mkdir = Deno.mkdir;
export const open = Deno.open;
export const readDir = Deno.readDir;
export const readFile = Deno.readFile;
export const readLink = Deno.readLink;
export const readTextFile = Deno.readTextFile;
export const realPath = Deno.realPath;
export const remove = Deno.remove;
export const rename = Deno.rename;
export const stat = Deno.stat;
export const symlink = Deno.symlink;
export const truncate = Deno.truncate;
export const umask = Deno.umask;
export const utime = Deno.utime;
export const watchFs = Deno.watchFs;
export const writeFile = Deno.writeFile;
export const writeTextFile = Deno.writeTextFile;