"use strict";
const targetModule = await import("./asyncBridge.mjs");
console.info(`Dummy result: ${targetModule.getDummy()}`);