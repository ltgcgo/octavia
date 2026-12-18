// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/// <reference path="../../leaf.async/index.d.mts" />

const colour = {
	"clear": "",
	"pad": "",
	"pass": "",
	"warn": "",
	"fail": "",
	"failBold": "",
	"failHiLt": ""
};
if (!self.Deno?.noColor) {
	colour.clear = "\x1b[0m";
	colour.pad = "\x1b[0m\x1b[38;5;245m";
	colour.pass = "\x1b[0m\x1b[32m";
	colour.warn = "\x1b[0m\x1b[33m";
	colour.fail = "\x1b[0m\x1b[31m";
	colour.failBold = "\x1b[0m\x1b[1m\x1b[31m";
	colour.failHiLt = "\x1b[0m\x1b[1m\x1b[37m\x1b[41m";
};

// Nouns.
export const nounTest = ["test", "tests"];

// Statuses.
export const statusOk = `${colour.pass}ok${colour.clear}`;
export const statusIgnore = `${colour.warn}ignored${colour.clear}`;
export const statusFail = `${colour.fail}FAILED${colour.clear}`;

// Banners.
export const bannerCheck = `${colour.pad}running <countTest> <nounTest> from <path>${colour.clear}
`;
export const bannerBench = `${colour.pad}Runtime | <trueRuntime> <trueVersion> (<platformTuple>)${colour.clear}
${colour.pad} Compat | Fly Leaf <leafVersion>${colour.clear}
${colour.pad}    API | Deno <denoVersion>${colour.clear}

${colour.pad}<mainFileUrl>${colour.clear}

| benchmark   | time/iter (avg) |        iter/s |      (min … max)      |
| ----------- | --------------- | ------------- | --------------------- |`;

// Entries.
export const entryCheckStart = `<name> ... `;
export const entryCheckStop = `\x8d\r<name> ... <status> ${colour.pad}(<duration>)${colour.clear}`;

// Footers.
export const footerCheck = `
<status> | <countPass> passed | <countFail> failed | <countSkip> ignored`;