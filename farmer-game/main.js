// Module entry that boots the Game.
import { Game } from './Game.js';

const canvas = document.getElementById('game');
// Creating the Game instance here (const game = new Game(canvas)) means the constructor
// can set up its own arrow-bound RAF loop and bind any DOM handlers it needs.
// If you ever pass an instance method directly as an event handler (e.g. btn.onclick = game.start),
// the method's `this` will be the DOM element (the button) when invoked — not the Game.
// To avoid that you can either:
//  - bind the method: btn.onclick = game.start.bind(game)
//  - wrap in an arrow: btn.onclick = () => game.start()
// Both approaches ensure the method runs with the Game instance as `this`.
const game = new Game(canvas);
