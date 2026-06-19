// ===== TBX PFS — weapons.js =====
// 12 weapons. Each entry: name, stats, tier (S/A/B/C), SVG icon path data, special flags.
// To add more: copy any entry, change the values, add to the end of the array.

const WEAPONS = [

  /* ── Assault Rifles ── */
  {
    name: 'AK-47',
    dmg: 22, rate: 130, reload: 1800, maxAmmo: 30,
    spread: 0.06, spd: 9, pellets: 1,
    auto: true, tier: 'A', color: '#fac775',
    desc: 'Full-auto assault rifle',
    icon: '<line x1="3" y1="12" x2="21" y2="12"/><polyline points="8,7 3,12 8,17"/><line x1="21" y1="7" x2="21" y2="17"/>',
  },
  {
    name: 'M4A1',
    dmg: 19, rate: 100, reload: 1600, maxAmmo: 30,
    spread: 0.05, spd: 10, pellets: 1,
    auto: true, tier: 'A', color: '#85b7eb',
    desc: 'Rapid-fire carbine rifle',
    icon: '<rect x="2" y="10" width="18" height="4" rx="1"/><line x1="20" y1="12" x2="23" y2="12"/><line x1="6" y1="10" x2="6" y2="7"/>',
  },

  /* ── Shotguns ── */
  {
    name: 'Shotgun',
    dmg: 14, rate: 600, reload: 2200, maxAmmo: 6,
    spread: 0.28, spd: 8, pellets: 6,
    auto: false, tier: 'B', color: '#f09595',
    desc: '6-pellet spread burst',
    icon: '<line x1="2" y1="12" x2="22" y2="12"/><polyline points="18,8 22,12 18,16"/><circle cx="6" cy="12" r="2"/>',
  },
  {
    name: 'Double Barrel',
    dmg: 20, rate: 800, reload: 2600, maxAmmo: 2,
    spread: 0.35, spd: 7, pellets: 8,
    auto: false, tier: 'B', color: '#e24b4a',
    desc: '2-shot close-range devastator',
    icon: '<line x1="2" y1="10" x2="22" y2="10"/><line x1="2" y1="14" x2="22" y2="14"/><rect x="2" y="9" width="4" height="6" rx="1"/>',
  },

  /* ── Pistols ── */
  {
    name: 'Pistol',
    dmg: 35, rate: 400, reload: 1000, maxAmmo: 12,
    spread: 0.03, spd: 11, pellets: 1,
    auto: false, tier: 'B', color: '#9fe1cb',
    desc: 'Precise semi-auto sidearm',
    icon: '<rect x="4" y="9" width="10" height="8" rx="1"/><line x1="14" y1="12" x2="20" y2="12"/><line x1="7" y1="17" x2="7" y2="20"/>',
  },
  {
    name: 'Deagle',
    dmg: 55, rate: 700, reload: 1200, maxAmmo: 7,
    spread: 0.04, spd: 13, pellets: 1,
    auto: false, tier: 'S', color: '#cf7ef5',
    desc: 'High-caliber hand cannon',
    icon: '<rect x="3" y="9" width="12" height="9" rx="1"/><line x1="15" y1="12" x2="21" y2="12"/><line x1="6" y1="18" x2="6" y2="21"/><rect x="8" y="7" width="5" height="3" rx="0.5"/>',
  },

  /* ── SMGs ── */
  {
    name: 'SMG',
    dmg: 14, rate: 80, reload: 1400, maxAmmo: 40,
    spread: 0.10, spd: 9, pellets: 1,
    auto: true, tier: 'A', color: '#5dcaa5',
    desc: 'Rapid hipfire submachine gun',
    icon: '<rect x="2" y="10" width="14" height="4" rx="1"/><line x1="16" y1="12" x2="22" y2="12"/><line x1="8" y1="14" x2="8" y2="18"/><line x1="5" y1="10" x2="5" y2="7"/>',
  },
  {
    name: 'MP5',
    dmg: 17, rate: 90, reload: 1500, maxAmmo: 35,
    spread: 0.08, spd: 10, pellets: 1,
    auto: true, tier: 'A', color: '#b5d4f4',
    desc: 'Compact full-auto SMG',
    icon: '<rect x="2" y="10" width="16" height="4" rx="1"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="10" y1="14" x2="10" y2="19"/><line x1="4" y1="10" x2="4" y2="7"/>',
  },

  /* ── Snipers ── */
  {
    name: 'Sniper',
    dmg: 90, rate: 1500, reload: 3000, maxAmmo: 5,
    spread: 0.01, spd: 18, pellets: 1,
    auto: false, tier: 'S', color: '#7f77dd',
    desc: 'Long-range one-shot precision',
    icon: '<line x1="2" y1="12" x2="22" y2="12"/><circle cx="8" cy="12" r="3"/><line x1="8" y1="5" x2="8" y2="9"/><line x1="8" y1="15" x2="8" y2="19"/><line x1="5" y1="8" x2="11" y2="8"/>',
  },
  {
    name: 'AWP',
    dmg: 120, rate: 2000, reload: 3500, maxAmmo: 5,
    spread: 0.005, spd: 20, pellets: 1,
    auto: false, tier: 'S', color: '#e24b4a',
    desc: 'Instant-kill bolt-action rifle',
    icon: '<line x1="2" y1="12" x2="22" y2="12"/><rect x="5" y="10" width="6" height="4" rx="0.5"/><line x1="7" y1="5" x2="7" y2="10"/><line x1="7" y1="14" x2="7" y2="19"/>',
  },

  /* ── Heavy ── */
  {
    name: 'RPG',
    dmg: 80, rate: 2500, reload: 4000, maxAmmo: 3,
    spread: 0.02, spd: 6, pellets: 1,
    auto: false, tier: 'S', color: '#ef9f27',
    desc: 'Explosive area-of-effect rocket',
    splashR: 45,   // blast radius in px — special flag used by game.js
    icon: '<line x1="2" y1="12" x2="18" y2="12"/><polygon points="18,9 22,12 18,15"/><circle cx="6" cy="12" r="2"/><line x1="4" y1="9" x2="4" y2="7"/>',
  },
  {
    name: 'Minigun',
    dmg: 10, rate: 60, reload: 3000, maxAmmo: 100,
    spread: 0.15, spd: 10, pellets: 1,
    auto: true, tier: 'C', color: '#d85a30',
    desc: 'Slow spin-up, then insane DPS',
    spinUp: 800,   // ms spin-up time — special flag used by game.js
    icon: '<line x1="12" y1="2" x2="12" y2="8"/><line x1="12" y1="16" x2="12" y2="22"/><line x1="2" y1="12" x2="8" y2="12"/><line x1="16" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="3"/>',
  },
];
