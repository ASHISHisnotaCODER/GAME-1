# TBX PFS — Final Build

A browser-based top-down shooter with 12 weapons and a dropdown weapon selector.

## Files (open index.html to play — no server needed)

| File         | Purpose                                              |
|--------------|------------------------------------------------------|
| index.html   | Main page — loads all other files                    |
| style.css    | All visual styling (HUD, dropdown, overlays, layout) |
| weapons.js   | 12 weapon definitions with SVG icons and tier ranks  |
| map.js       | Arena wall layout + enemy types + bot names          |
| game.js      | Full game engine — loop, AI, physics, rendering      |
| README.md    | This file                                            |

## How to Run

1. Put all 6 files in the same folder.
2. Open index.html in Chrome, Firefox, or Edge.
3. No install, no server, runs 100% offline.

## Controls

| Input       | Action                         |
|-------------|--------------------------------|
| W A S D     | Move player                    |
| Mouse       | Aim                            |
| Left Click  | Shoot (hold for auto weapons)  |
| R           | Reload                         |
| Q / E       | Cycle through weapons          |
| Dropdown    | Pick any of the 12 weapons     |

## Weapon Roster

| #  | Name          | Tier | Type      | DMG   | Ammo | Special            |
|----|---------------|------|-----------|-------|------|--------------------|
| 1  | AK-47         | A    | Auto      | 22    | 30   |                    |
| 2  | M4A1          | A    | Auto      | 19    | 30   |                    |
| 3  | Shotgun       | B    | Semi      | 14×6  | 6    | 6 pellets          |
| 4  | Double Barrel | B    | Semi      | 20×8  | 2    | 8 pellets          |
| 5  | Pistol        | B    | Semi      | 35    | 12   |                    |
| 6  | Deagle        | S    | Semi      | 55    | 7    |                    |
| 7  | SMG           | A    | Auto      | 14    | 40   |                    |
| 8  | MP5           | A    | Auto      | 17    | 35   |                    |
| 9  | Sniper        | S    | Semi      | 90    | 5    |                    |
| 10 | AWP           | S    | Semi      | 120   | 5    |                    |
| 11 | RPG           | S    | Semi      | 80    | 3    | Splash radius 45px |
| 12 | Minigun       | C    | Auto      | 10    | 100  | 800ms spin-up      |

## Enemy Types

| Type   | HP  | Speed     | Kills rewarded |
|--------|-----|-----------|----------------|
| Grunt  | 60  | Fast      | 1              |
| Heavy  | 100 | Slow      | 2              |
| Runner | 40  | Very fast | 1              |

Spawn rate increases as your kill count rises.

## Customising

- Add a weapon → open weapons.js, copy any entry, change the values.
- Redesign the map → open map.js, edit the WALLS array ({x,y,w,h} rects).
- Add enemy type → open map.js, add an entry to ENEMY_TYPES.
- Change difficulty curve → open game.js, find `Math.max(900 - kills * 28, 320)` and tweak.
