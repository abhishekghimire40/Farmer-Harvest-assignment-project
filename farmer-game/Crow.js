import { Entity } from './Entity.js';

/**
 * Moving crow obstacle.
 * Reduces player score or time when touched.
 * @module Crow
 */
export class Crow extends Entity {
    constructor(x, y) {
        super(x, y, 30, 20);
        this.vx = Math.random() < 0.5 ? 100 : -100; // horizontal speed
        this.color = '#000';
    }

    /** @param {number} dt @param {import('./Game.js').Game} game */
    update(dt, game) {
        this.x += this.vx * dt;
        if (this.x < 0 || this.x + this.w > game.canvas.width) {
            this.vx *= -1; // bounce off walls
        }
    }

    /** @param {CanvasRenderingContext2D} ctx */
    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(this.x + this.w / 2, this.y + this.h / 2, this.w / 2, this.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}
