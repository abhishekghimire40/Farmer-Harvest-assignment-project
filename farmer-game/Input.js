/**
 * Keyboard input manager.
 * Uses Function.prototype.bind to preserve `this` when passing methods
 * as event listeners. Using an arrow for the listener would also capture `this`,
 * but we want named methods to allow add/remove symmetry.
 * @module Input
 */
export class Input {
    /** @param {import('./Game.js').Game} game */
    constructor(game) {
        this.game = game;
        this.keys = new Set();
        // bind required so that `this` inside onKeyDown refers to the instance
        this._onKeyDown = this.onKeyDown.bind(this);
        this._onKeyUp = this.onKeyUp.bind(this);
        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
    }
    /** @param {KeyboardEvent} e */
    onKeyDown(e) {
        if (e.key === 'p' || e.key === 'P') this.game.togglePause();
        this.keys.add(e.key);
    }
    /** @param {KeyboardEvent} e */
    onKeyUp(e) { this.keys.delete(e.key); }
    dispose() {
        window.removeEventListener('keydown', this._onKeyDown);
        window.removeEventListener('keyup', this._onKeyUp);
    }
}


