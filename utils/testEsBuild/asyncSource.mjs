"use strict";
export let dummy = 114;
dummy = await new Promise((resolve) => {
  setTimeout(() => {
    resolve(514);
  }, 100);
});
export function getDummy() {
  return dummy;
};