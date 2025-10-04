import { WIDTH, HEIGHT, TILE, State, clamp, aabb, randInt } from './utils.js';
import { Farmer } from './Farmer.js';
import { Crop, CropTypes } from './Crop.js';
import { Scarecrow } from './Obstacle.js';
import { Input } from './Input.js';
import { PowerUp } from './PowerUp.js';
import { Crow } from './Crow.js';

/**
 * Main game controller.
 * @module Game
 */
export class Game {
    /** @param {HTMLCanvasElement} canvas */
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas?.getContext('2d') || null;
        this.state = State.MENU;

        // world
        this.player = new Farmer(WIDTH / 2 - 17, HEIGHT - 120);
        this.crops = [];
        this.obstacles = [];
        this.powerUps = [];
        this.crows = [];

        // timing
        this.lastTime = 0;
        this.gameLen = 60; // seconds default
        this.timeLeft = this.gameLen;
        this.spawnEvery = 0.8; // seconds baseline
        this._accumSpawn = 0;

        // score & goal
        this.score = 0;
        this.goal = 15;

        // levels
        this.level = 1;
        this.maxLevels = 3;
        this.config = null;

        // input & resize
        this.input = new Input(this);
        this._onResize = this.onResize.bind(this);
        window.addEventListener('resize', this._onResize);

        // power-up effect
        this.powerUpActive = false;
        this.powerUpTimer = 0;

        // UI
        const get = id => document.getElementById(id) || null;
        this.ui = {
            score: get('score'),
            time: get('time'),
            goal: get('goal'),
            status: get('status'),
            start: get('btnStart'),
            reset: get('btnReset'),
        };
        if (this.ui.goal) this.ui.goal.textContent = String(this.goal);
        if (this.ui.start) this.ui.start.addEventListener('click', () => this.start());
        if (this.ui.reset) this.ui.reset.addEventListener('click', () => this.reset());

        // RAF loop as arrow function → lexical `this`
        this.tick = (ts) => {
            const dt = Math.min((ts - this.lastTime) / 1000, 0.033);
            this.lastTime = ts;
            this.update(dt);
            this.render();
            requestAnimationFrame(this.tick);
        };

        // Load difficulty config JSON
        fetch('./config.json')
            .then(res => res.json())
            .then(data => {
                console.log(data,'dd');
                this.config = data;
                this.applyLevelConfig(1);
            });
    }

    onResize() {}

    applyLevelConfig(level) {
        if (!this.config) return;
        const cfg = this.config.levels[level - 1];
        this.gameLen = cfg.time;
        this.goal = cfg.goal;
        this.spawnEvery = cfg.spawn;
        this.timeLeft = this.gameLen;
        if (this.ui.goal) this.ui.goal.textContent = String(this.goal);
        if (this.ui.time) this.ui.time.textContent = String(this.timeLeft);
    }

    start() {
        if (this.state === State.MENU || this.state === State.GAME_OVER || this.state === State.WIN) {
            this.reset();
            this.state = State.PLAYING;
            if (this.ui.status) this.ui.status.textContent = `Level ${this.level}`;
            requestAnimationFrame(this.tick);
        } else if (this.state === State.PAUSED) {
            this.state = State.PLAYING;
            if (this.ui.status) this.ui.status.textContent = 'Playing…';
        }
    }

    reset() {
        this.state = State.MENU;
        this.level = 1;
        this.player = new Farmer(WIDTH / 2 - 17, HEIGHT - 120);
        this.crops = [];
        this.obstacles = [];
        this.powerUps = [];
        this.crows = [];
        this.score = 0;
        this._accumSpawn = 0;
        this.lastTime = performance.now();
        this.obstacles.push(new Scarecrow(200, 220), new Scarecrow(650, 160));
        this.applyLevelConfig(1);
        this.syncUI();
        if (this.ui.status) this.ui.status.textContent = 'Menu';
    }

    togglePause() {
        if (this.state === State.PLAYING) {
            this.state = State.PAUSED;
            if (this.ui.status) this.ui.status.textContent = 'Paused';
        } else if (this.state === State.PAUSED) {
            this.state = State.PLAYING;
            if (this.ui.status) this.ui.status.textContent = 'Playing…';
        }
    }

    syncUI() {
        if (this.ui.score) this.ui.score.textContent = String(this.score);
        if (this.ui.time) this.ui.time.textContent = Math.ceil(this.timeLeft);
        if (this.ui.goal) this.ui.goal.textContent = String(this.goal);
    }

    randomCropType() {
        const r = Math.random();
        if (r < 0.65) return 'wheat';
        if (r < 0.9) return 'pumpkin';
        return 'golden_apple';
    }

    spawnCrop() {
        const gx = Math.floor(Math.random() * ((WIDTH - 2 * TILE) / TILE)) * TILE + TILE;
        const gy = Math.floor(Math.random() * ((HEIGHT - 2 * TILE) / TILE)) * TILE + TILE;
        const type = this.randomCropType();
        this.crops.push(new Crop(gx, gy, type));
    }

    spawnPowerUp() {
        const gx = Math.floor(Math.random() * ((WIDTH - 2 * TILE) / TILE)) * TILE + TILE;
        const gy = Math.floor(Math.random() * ((HEIGHT - 2 * TILE) / TILE)) * TILE + TILE;
        this.powerUps.push(new PowerUp(gx, gy));
    }

    spawnCrow() {
        const x = Math.random() * (WIDTH - 50);
        const y = Math.random() * (HEIGHT / 2);
        this.crows.push(new Crow(x, y));
    }

    applyDifficulty(dt) {
        const progress = 1 - (this.timeLeft / this.gameLen);
        this.spawnEvery = Math.max(0.25, 0.8 - progress * 0.4);
        if (progress > 0.5) {
            this.timeLeft = clamp(this.timeLeft - dt * 0.05, 0, this.gameLen);
        }
    }

    update(dt) {
        if (this.state !== State.PLAYING) return;

        // countdown
        this.timeLeft = clamp(this.timeLeft - dt, 0, this.gameLen);
        if (this.timeLeft <= 0) {
            this.state = (this.score >= this.goal) ? State.WIN : State.GAME_OVER;
            if (this.ui.status) this.ui.status.textContent = (this.state === State.WIN) ? 'You Win!' : 'Game Over';
            this.syncUI();
            return;
        }

        // difficulty adjustments
        this.applyDifficulty(dt);

        // player
        this.player.handleInput(this.input);
        this.player.update(dt, this);

        // spawn crops
        this._accumSpawn += dt;
        while (this._accumSpawn >= this.spawnEvery) {
            this._accumSpawn -= this.spawnEvery;
            this.spawnCrop();
        }

        // spawn extras
        if (Math.random() < 0.001) this.spawnPowerUp();
        if (Math.random() < 0.002) this.spawnCrow();

        // collect crops
        const collected = this.crops.filter(c => aabb(this.player, c));
        if (collected.length) {
            collected.forEach(c => c.dead = true);
            const gained = collected.reduce((sum, c) => sum + (CropTypes[c.type]?.points || 1), 0);
            this.score += gained;
            if (this.ui.score) this.ui.score.textContent = String(this.score);
        }
        this.crops = this.crops.filter(c => !c.dead);
        this.crops.forEach(c => c.update(dt, this));

        // collect power-ups
        const collectedPowers = this.powerUps.filter(p => aabb(this.player, p));
        if (collectedPowers.length) {
            collectedPowers.forEach(p => p.dead = true);
            this.player.speed = 400;
            this.powerUpActive = true;
            this.powerUpTimer = 5;
        }
        this.powerUps = this.powerUps.filter(p => !p.dead);

        if (this.powerUpActive) {
            this.powerUpTimer -= dt;
            if (this.powerUpTimer <= 0) {
                this.player.speed = 260;
                this.powerUpActive = false;
            }
        }

        // crows
        this.crows.forEach(c => c.update(dt, this));
        const hitCrows = this.crows.filter(c => aabb(this.player, c));
        if (hitCrows.length) {
            hitCrows.forEach(c => c.dead = true);
            this.score = Math.max(0, this.score - 2);
            this.timeLeft = Math.max(0, this.timeLeft - 3);
        }
        this.crows = this.crows.filter(c => !c.dead);

        // level progression
        if (this.score >= this.goal) {
            if (this.level < this.maxLevels) {
                this.level++;
                this.score = 0;
                this.applyLevelConfig(this.level);
                this.crops.length = 0;
                this.obstacles.push(new Scarecrow(randInt(100, 700), randInt(100, 400)));
                if (this.ui.status) this.ui.status.textContent = `Level ${this.level}`;
            } else {
                this.state = State.WIN;
                if (this.ui.status) this.ui.status.textContent = 'You beat all levels!';
            }
        }

        // timer UI
        if (this.ui.time) this.ui.time.textContent = Math.ceil(this.timeLeft);
    }

    render() {
        const ctx = this.ctx;
        if (!ctx) return;
        ctx.clearRect(0, 0, WIDTH, HEIGHT);

        ctx.fillStyle = '#dff0d5';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.strokeStyle = '#c7e0bd';
        ctx.lineWidth = 1;
        for (let y = TILE; y < HEIGHT; y += TILE) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
        }
        for (let x = TILE; x < WIDTH; x += TILE) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke();
        }

        this.crops.forEach(c => c.draw(ctx));
        this.obstacles.forEach(o => o.draw(ctx));
        this.powerUps.forEach(p => p.draw(ctx));
        this.crows.forEach(c => c.draw(ctx));
        this.player.draw(ctx);

        ctx.fillStyle = '#333';
        ctx.font = '16px system-ui, sans-serif';
        if (this.state === State.MENU) {
            ctx.fillText('Press Start to play', 20, 28);
        } else if (this.state === State.PAUSED) {
            ctx.fillText('Paused (press P to resume)', 20, 28);
        } else if (this.state === State.GAME_OVER) {
            ctx.fillText('Time up! Press Reset to return to Menu', 20, 28);
        } else if (this.state === State.WIN) {
            ctx.fillText('Harvest complete! Press Reset for another round', 20, 28);
        }
    }

    dispose() {
        this.input.dispose();
        window.removeEventListener('resize', this._onResize);
    }
}
