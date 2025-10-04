Farmer Harvest Game 🌾

A browser-based farming game where you control a farmer, collect crops, avoid obstacles, and race against time.
Built with vanilla JavaScript, HTML5 Canvas, and CSS.

🚀 How to Run the Game

-Clone or download the repository.

-Place the project in a local web server (e.g., using Live Server in VS Code, or http-server in Node).

-Open index.html in your browser.

-Press Start to begin the game.

Controls:

Arrow Keys – move the farmer

P – pause/resume

Start / Reset buttons – control game state

✨ New Features Added

Sprite-based Farmer Animation

The farmer is now animated using a 4×4 sprite sheet (moving up, down, left, right).

Power-Ups

Speed boost and scythe that lets the farmer harvest crops nearby.

Moving Obstacles (Crows)

Crows move across the field and reduce score/time when touched.

Level System (Graduate Requirement)

Multiple rounds with progressively faster crop spawn rates and more obstacles.

Configurable Difficulty

Game difficulty (spawn rates, goal, time) loaded from an external JSON file.

⚙️ Code Concepts Demonstrated
Arrow Functions and this

In Game.js, the animation loop uses an arrow function:

this.tick = (ts) => { ... requestAnimationFrame(this.tick); };


This preserves the correct this (Game instance) without needing .bind(this).

Event Listeners with bind

In Input.js, event listeners are bound explicitly:

this._onKeyDown = this.onKeyDown.bind(this);
window.addEventListener('keydown', this._onKeyDown);


.bind(this) ensures that the method always refers to the Input instance and allows proper cleanup with removeEventListener.

Method Reference in Main

In main.js, we avoid binding issues by instantiating the game directly:

const game = new Game(canvas);


Since Game internally uses arrows and bind, we can safely reference its methods without losing context.

📂 Project Structure
/sprites         → Farmer sprite sheet & assets
index.html       → Game entry point
style.css        → Styling
main.js          → Boots the Game
Game.js          → Main game controller
Farmer.js        → Farmer (player) logic + sprite animations
Crop.js          → Crops and collectible entities
Obstacle.js      → Static scarecrows and moving crows
Input.js         → Keyboard input handling
utils.js         → Shared constants & helper functions
config.json      → External difficulty settings

🎓 Graduate Extensions
-Animated farmer using sprite sheet.
-Level progression system with increasing difficulty.
-Configurable difficulty from external JSON.