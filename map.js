// ===== TBX PFS — map.js =====
// Map walls and enemy type definitions.
// Walls: { x, y, w, h } rectangles in a 680×370 arena.
// To redesign the map, edit WALLS. To add enemy types, edit ENEMY_TYPES.

const WALLS = [
  /* Top covers   */ { x: 80,  y: 50,  w: 180, h: 18 },
                     { x: 420, y: 50,  w: 180, h: 18 },
  /* Side pillars */ { x: 50,  y: 140, w: 18,  h: 120 },
                     { x: 612, y: 140, w: 18,  h: 120 },
  /* Mid barriers */ { x: 200, y: 180, w: 80,  h: 18 },
                     { x: 400, y: 180, w: 80,  h: 18 },
  /* Centre gate  */ { x: 290, y: 80,  w: 18,  h: 100 },
                     { x: 372, y: 80,  w: 18,  h: 100 },
  /* Bottom crates*/ { x: 140, y: 300, w: 120, h: 18 },
                     { x: 420, y: 300, w: 120, h: 18 },
                     { x: 290, y: 270, w: 100, h: 18 },
  /* Flank covers */ { x: 80,  y: 220, w: 80,  h: 18 },
                     { x: 520, y: 220, w: 80,  h: 18 },
];

const ENEMY_TYPES = [
  { color: '#e24b4a', hp: 60,  spd: 1.1, r: 9,  reward: 1, label: 'Grunt'  },
  { color: '#cf7ef5', hp: 100, spd: 0.8, r: 12, reward: 2, label: 'Heavy'  },
  { color: '#fac775', hp: 40,  spd: 1.7, r: 7,  reward: 1, label: 'Runner' },
];

const BOT_NAMES = [
  'Bot_01', 'Zeta', 'APEX_X', 'null_ptr', 'Sigma7',
  'RedGhost', 'DarkOne', 'Ph4ntom', 'V3nom', 'xXSlayer',
];
