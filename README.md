# GHOST-HERO SHOOTING GAME

A fast-paced, top-down 2D web shooter featuring fluid mechanics, an immersive responsive mobile design, and seamless cross-platform playability.

## Features

- **Cross-Platform Controls:** 
  - **Desktop:** Classic WASD movement and precise mouse aiming.
  - **Mobile:** Premium touch interface featuring a virtual glassmorphism joystick, auto-aim capabilities, and responsive touch-cluster buttons for firing, reloading, and switching weapons.
- **Industry-Level Responsive UI:** The game intelligently shifts from a sleek desktop card layout to an immersive, fullscreen floating HUD on mobile devices.
- **Dynamic Weapons System:** Multiple weapons (e.g., AK-47, Shotgun, Sniper) with unique stats, fire rates, spread, and reload mechanics.
- **Engaging Gameplay:** Enemy tracking, health/ammo management, bullet physics, collision detection, and a reactive kill-feed.

## How to Play

### Desktop
- **Move:** `W` `A` `S` `D` or Arrow Keys
- **Aim & Shoot:** Mouse movement to aim, Left Click to fire
- **Reload:** `R`
- **Switch Weapons:** `Q` / `E`

### Mobile & Touch Devices
- **Move:** Drag the virtual joystick on the bottom left.
- **Shoot:** Tap or hold the large Fire button on the bottom right.
- **Reload:** Tap the Reload button above the fire cluster.
- **Switch Weapons:** Use the `◀` and `▶` buttons in the action cluster.
- *(Note: Mobile features smart auto-aiming to the nearest enemy for seamless gameplay).*

## Development

Built entirely with standard web technologies (Vanilla JavaScript, HTML5 Canvas, and CSS3) without external game engine dependencies.

- `index.html`: Core structure and UI markup.
- `style.css`: Comprehensive responsive styling, immersive UI components, and CSS Grid touch buttons.
- `game.js`: The main render loop, collision logic, entity management, and game state.
- `map.js`: Game arena layout, walls, and obstacle generation.
- `weapons.js`: Weapon definitions, stats, and configurations.
- `touch.js`: Modern Pointer Events-based input handling for universal touch and mouse controls.

## Running the Game

Simply open `index.html` in any modern web browser to start playing immediately.
