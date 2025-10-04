/**
 * Base entity class for all world objects.
 * @module Entity
 */

export class Entity {
    /**
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     */
    constructor(x, y, w, h) {
        this.x = x; this.y = y; this.w = w; this.h = h; this.dead = false;
    }
    /** @param {number} dt @param {import('./Game.js').Game} game */
    update(dt, game) {}
    /** @param {CanvasRenderingContext2D} ctx */
    draw(ctx) {}
}


