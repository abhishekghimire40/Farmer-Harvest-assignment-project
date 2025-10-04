import { Entity } from './Entity.js';
import { WIDTH, HEIGHT, clamp } from './utils.js';

const SPRITE_COLS = 4; // frames per row
const SPRITE_ROWS = 4; // directions
let SPRITE_SIZE = 0;

const farmerSprite = new Image();
farmerSprite.src = 'sprites/farmer.png';

console.log(farmerSprite.naturalWidth, farmerSprite.naturalHeight);


// Once the image loads, calculate sprite size and scale farmer
farmerSprite.onload = () => {
    SPRITE_SIZE = farmerSprite.naturalWidth / SPRITE_COLS;

    // Auto-adjust default farmer size on canvas
    // Scale to 60% so it fits the play area nicely and doesn't get cropped
    const scale = 0.6;
    Farmer.prototype.w = SPRITE_SIZE * scale;
    Farmer.prototype.h = SPRITE_SIZE * scale;
};

/**
 * Player-controlled farmer
 */
export class Farmer extends Entity {
    constructor(x, y) {
        // Temporary size until sprite loads, then auto-adjusts
        super(x, y, 50, 50);
        this.speed = 260;
        this.vx = 0;
        this.vy = 0;

        // Animation
        this.frame = 0;       // current frame (column)
        this.frameTime = 0;   // time since last frame
        this.dir = 0;         // row in sprite sheet: 0=down,1=left,2=right,3=up
        this.color = '#8b5a2b'; // fallback color
    }

    handleInput(input) {
        const left  = input.keys.has('ArrowLeft');
        const right = input.keys.has('ArrowRight');
        const up    = input.keys.has('ArrowUp');
        const down  = input.keys.has('ArrowDown');

        this.vx = (right - left) * this.speed;
        this.vy = (down - up) * this.speed;
    }

    update(dt, game) {
        const oldX = this.x;
        const oldY = this.y;

        // Move with clamping to canvas - add margin to prevent cropping
        const margin = 10; // pixels from edge
        this.x = clamp(this.x + this.vx * dt, margin, WIDTH - this.w - margin);
        this.y = clamp(this.y + this.vy * dt, margin, HEIGHT - this.h - margin);

        // Collision detection
        const hitObs = game.obstacles.some(o =>
            this.x < o.x + o.w &&
            this.x + this.w > o.x &&
            this.y < o.y + o.h &&
            this.y + this.h > o.y
        );

        if (hitObs) {
            this.x = oldX;
            this.y = oldY;
        }

        // Direction logic
        if (this.vx > 0) this.dir = 2;     // right
        else if (this.vx < 0) this.dir = 1; // left
        else if (this.vy < 0) this.dir = 3; // up
        else if (this.vy > 0) this.dir = 0; // down

        // Animate if moving
        if (this.vx !== 0 || this.vy !== 0) {
            this.frameTime += dt;
            if (this.frameTime > 0.15) { // advance frame every 0.15s
                this.frame = (this.frame + 1) % SPRITE_COLS;
                this.frameTime = 0;
            }
        } else {
            this.frame = 0; // idle frame
        }
    }

    draw(ctx) {
        if (SPRITE_SIZE > 0 && farmerSprite.complete) {
            // Offset the sprite to better align with the collision box
            // This ensures the hat and body stay together as one unit
            const offsetX = -2; // Slight left offset to center the sprite
            const offsetY = -4; // Slight up offset to center the sprite
            const drawX = this.x + offsetX;
            const drawY = this.y + offsetY;
            
            ctx.drawImage(
                farmerSprite,
                this.frame * SPRITE_SIZE,  // srcX
                this.dir * SPRITE_SIZE,    // srcY
                SPRITE_SIZE,               // srcWidth
                SPRITE_SIZE,               // srcHeight
                drawX,                     // dstX - centered
                drawY,                     // dstY - centered
                this.w,                    // dstWidth (scaled)
                this.h                     // dstHeight (scaled)
            );
        } else {
            // fallback colored square until sprite loads
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x, this.y, this.w, this.h);
        }
        
        // Debug: show collision boundary (uncomment to see farmer's collision box)
        // ctx.strokeStyle = 'red';
        // ctx.lineWidth = 2;
        // ctx.strokeRect(this.x, this.y, this.w, this.h);
        
        // Debug: show sprite draw position (uncomment to see where sprite is drawn)
        // ctx.strokeStyle = 'blue';
        // ctx.lineWidth = 1;
        // ctx.strokeRect(drawX, drawY, this.w, this.h);
    }
}
