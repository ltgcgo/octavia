// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

export const BannedImports = /^(node|npm):/m;
export const BannedImportsMore = /^@|^[A-Za-z\-_\d]+(\/promises)?$/m;
export const IsDenoRepl = /\$deno\$repl\.mts$/m;
export const IsAPathQDOS = /^[A-Za-z]:\\/; // Quick-and-Dirty Operating System → DOS (MS-DOS, DR-DOS, FreeDOS...) → OS/2, Windows...
export const IsPathAbsolute = /^[A-Za-z]:\\|^\//;
export const StackLineMatcher = /^\s+at(\s(?<async>async))?(\s(?<new>new))?\s((?<method>[\w\d/\\_.<>]+)\s)?(\[(?<alias>[\w\d _.@$#]+)\]\s)?\(?((?<location>(\w+:)?[ _\-+.,/\\@$#~%?&=;!\[\]\w\d]+):(?<lineNo>\d+):(?<columnNo>\d+)|\<[\w\d]+\>)\)?$/gm;
export const NavigatorExtract = /(^|[ ]+)(?<name>(\w|\d|[.])+)\/(?<version>(\d|\w|[\-_])+([. ](\d|\w|[\-_])+)*)?( \((?<descriptor>(\w|\d|[ .:;\-_])+)\))?/m;
export const SysMemLinuxLines = /^(?<field>[\w\d()]+):[ \t]+(?<value>\d+)([ \t]+(?<unit>[\w]+))?$/gm;
export const TargetExtractLLVM = /^(?<arch>(\w|\d|[_])+)-(?<vendor>(\w|\d|[_])+)-(?<os>(\w|\d|[_])+)(-(?<env>(\w|\d|[_\-])+))?/m;
export const VersionExtract = /[ v]?(?<version>\d+\.\d+(\.\d+)?)[ ]?/gm;
export const WindowsPosixTest = /(cygwin|msys|mingw32|mingw64)_nt-\d{1,2}/i;