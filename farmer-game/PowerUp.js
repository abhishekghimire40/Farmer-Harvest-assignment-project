import { Entity } from './Entity.js';

/**
 * Collectible power-up (temporary speed boost).
 * @module PowerUp
 */
export class PowerUp extends Entity {
    constructor(x, y) {
        super(x, y, 20, 20);
        this.color = '#4dabf7';
        this.duration = 5; // seconds effect lasts
    }

    /** @param {CanvasRenderingContext2D} ctx */
    draw(ctx) {
        const { x, y, w, h } = this;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1c7ed6';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}
