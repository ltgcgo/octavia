// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import * as AndromedaCmd from "andromeda:command";
import * as AndromedaEnv from "andromeda:process";
import * as AndromedaFFI from "andromeda:ffi";
import * as AndromedaFS from "andromeda:fs";
import * as AndromedaIO from "andromeda:tty";
import * as AndromedaNet from "andromeda:sockets";
import * as AndromedaSqlite from "andromeda:sqlite";
import * as AndromedaWeb from "andromeda:http";
import { _leaf_copyTo_ } from "../common/util/overlay.mjs";

export const cmd = AndromedaCmd;
export const env = AndromedaEnv;
export const ffi = AndromedaFFI;
export const fs = AndromedaFS;
export const io = AndromedaIO;
export const net = AndromedaNet;
export const sqlite = AndromedaSqlite;
export const web = AndromedaWeb;

let AndromedaProbe = {};
_leaf_copyTo_(AndromedaProbe, cmd);
_leaf_copyTo_(AndromedaProbe, env);
_leaf_copyTo_(AndromedaProbe, ffi);
_leaf_copyTo_(AndromedaProbe, fs);
_leaf_copyTo_(AndromedaProbe, io);
_leaf_copyTo_(AndromedaProbe, net);
_leaf_copyTo_(AndromedaProbe, sqlite);
_leaf_copyTo_(AndromedaProbe, web);
let Andromeda = new (class AndromedaProbe {})();
for (const key of Object.keys(AndromedaProbe).sort()) {
	Andromeda[key] = AndromedaProbe[key];
};
export default Andromeda;

console.debug(Andromeda);