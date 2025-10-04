import { Entity } from './Entity.js';

/** Crop types and their point values and colors */
export const CropTypes = {
    wheat: { points: 1, color: '#d9a441' },
    pumpkin: { points: 3, color: '#f27f0c' },
    golden_apple: { points: 5, color: '#ffd700' },
};

/**
 * Collectible crop.
 * @module Crop
 */
export class Crop extends Entity {
    /**
     * @param {number} x
     * @param {number} y
     * @param {'wheat'|'pumpkin'|'golden_apple'} type
     */
    constructor(x, y, type = 'wheat') {
        super(x, y, 20, 26);
        this.type = type;
        this.sway = Math.random() * Math.PI * 2;
    }
    /** @param {number} dt */
    update(dt) { this.sway += dt * 2; }
    /** @param {CanvasRenderingContext2D} ctx */
    draw(ctx) {
        const { x, y, w, h } = this;
        ctx.strokeStyle = '#2f7d32';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y + h);
        ctx.quadraticCurveTo(x + w / 2 + Math.sin(this.sway) * 3, y + h / 2, x + w / 2, y);
        ctx.stroke();
        const color = CropTypes[this.type]?.color || '#d9a441';
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}


