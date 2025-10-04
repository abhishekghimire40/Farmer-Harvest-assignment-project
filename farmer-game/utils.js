/**
 * Shared utilities and constants.
 *
 * Arrow functions here deliberately capture lexical `this` (none used),
 * which is appropriate for small pure helpers.
 * @module utils
 */

/** @type {number} */
export const WIDTH = 900;
/** @type {number} */
export const HEIGHT = 540;
/** @type {number} */
export const TILE = 30;

/** Game state enum. */
export const State = Object.freeze({ MENU: "MENU", PLAYING: "PLAYING", PAUSED: "PAUSED", GAME_OVER: "GAME_OVER", WIN: "WIN" });

/** Clamp a value to a range. */
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Axis-aligned bounding box overlap test. */
export const aabb = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** Simple RNG helper. */
export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;


