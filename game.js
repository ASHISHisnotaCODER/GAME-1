// ===== TBX PFS — game.js =====
// Full game engine: loop, rendering, player, enemies, bullets, particles, input.
// Reads WEAPONS (weapons.js), WALLS / ENEMY_TYPES / BOT_NAMES (map.js).

const canvas = document.getElementById('gc');
const ctx    = canvas.getContext('2d');
const W = 680, H = 370;

// ── State ──────────────────────────────────────────────────────
let running = false, gameTime = 90;
let curWpn  = 0, ammo = [], reloading = false, reloadStart = 0;
let spinReady = false, spinStart = 0;
let kills = 0, lastShot = 0, lastEnemy = 0;
let player = {}, enemies = [], bullets = [], parts = [];
let keys = {}, mouse = { x: W / 2, y: H / 2 }, mDown = false;
let timerInt = null, rafId = null, reloadAnim = null;

// ── Collision ──────────────────────────────────────────────────
function wallCollide(x, y, r) {
  for (const w of WALLS) {
    const cx = Math.max(w.x, Math.min(x, w.x + w.w));
    const cy = Math.max(w.y, Math.min(y, w.y + w.h));
    if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) return true;
  }
  return x < r || x > W - r || y < r || y > H - r;
}

// ── Player ─────────────────────────────────────────────────────
function resetPlayer() {
  player = { x: W / 2, y: H / 2, hp: 100, maxHp: 100, r: 10, angle: 0, spd: 2.8 };
  kills = 0; curWpn = 0;
  ammo  = WEAPONS.map(w => w.maxAmmo);
  reloading = false; spinReady = false; spinStart = 0;
  enemies = []; bullets = []; parts = [];
  updateHUD(); renderDropdown(); updateWpnDisplay();
}

// ── Shooting ───────────────────────────────────────────────────
function shoot(now) {
  const w = WEAPONS[curWpn];
  if (reloading) return;
  if (w.spinUp && !spinReady) {
    if (!spinStart) spinStart = now;
    else if (now - spinStart > w.spinUp) spinReady = true;
    return;
  }
  if (ammo[curWpn] <= 0) { startReload(); return; }
  if (now - lastShot < w.rate) return;
  lastShot = now;
  ammo[curWpn]--;
  const ang = Math.atan2(mouse.y - player.y, mouse.x - player.x);
  for (let i = 0; i < (w.pellets || 1); i++) {
    const a = ang + (Math.random() - 0.5) * w.spread * 2;
    bullets.push({
      x: player.x, y: player.y,
      vx: Math.cos(a) * w.spd, vy: Math.sin(a) * w.spd,
      isP: true, dmg: w.dmg, r: 3.5,
      color: w.color, life: 55,
      splash: w.splashR || 0,
    });
  }
  if (ammo[curWpn] === 0) startReload();
  updateHUD();
}

function startReload() {
  if (reloading) return;
  reloading = true; reloadStart = performance.now();
  spinReady = false; spinStart = 0;
  const fill = document.getElementById('reloadFill');
  const dur  = WEAPONS[curWpn].reload;
  if (reloadAnim) cancelAnimationFrame(reloadAnim);
  (function animReload() {
    const pct = Math.min((performance.now() - reloadStart) / dur, 1) * 100;
    fill.style.width = pct + '%';
    if (pct < 100) reloadAnim = requestAnimationFrame(animReload);
    else fill.style.width = '0%';
  })();
}

// ── Particles ──────────────────────────────────────────────────
function spawnParts(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 20 + Math.random() * 10, color });
  }
}

// ── Splash Damage (RPG) ────────────────────────────────────────
function splashDamage(bx, by, radius) {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if ((e.x - bx) ** 2 + (e.y - by) ** 2 < (radius + e.r) ** 2) {
      e.hp -= 60; spawnParts(e.x, e.y, e.color, 10);
      if (e.hp <= 0) killEnemy(i);
    }
  }
  if ((player.x - bx) ** 2 + (player.y - by) ** 2 < (radius + player.r) ** 2) {
    player.hp -= 40; updateHUD(); flashDmg();
    if (player.hp <= 0) { endGame('You died!'); return; }
  }
  spawnParts(bx, by, '#ef9f27', 24);
}

// ── Enemies ────────────────────────────────────────────────────
function spawnEnemy() {
  const edges = [
    { x: Math.random() * W, y: 15 },
    { x: Math.random() * W, y: H - 15 },
    { x: 15,     y: Math.random() * H },
    { x: W - 15, y: Math.random() * H },
  ];
  const pos = edges[Math.floor(Math.random() * 4)];
  const t   = ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
  enemies.push({ ...pos, color: t.color, hp: t.hp, maxHp: t.hp, spd: t.spd, r: t.r, reward: t.reward, lastShot: 0 });
}

function killEnemy(j) {
  const e = enemies[j];
  kills += e.reward; updateHUD();
  addKillFeed(BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)]);
  spawnParts(e.x, e.y, e.color, 18);
  enemies.splice(j, 1);
}

// ── UI Helpers ─────────────────────────────────────────────────
function flashDmg() {
  const el = document.getElementById('dmg');
  el.style.background = 'rgba(226,75,74,0.42)';
  setTimeout(() => el.style.background = 'rgba(226,75,74,0)', 100);
}

function addKillFeed(name) {
  const f = document.getElementById('kf');
  const el = document.createElement('div');
  el.className = 'ke'; el.textContent = 'You ☠ ' + name;
  f.appendChild(el); setTimeout(() => el.remove(), 2200);
}

function updateHUD() {
  document.getElementById('hpV').textContent  = Math.max(0, Math.floor(player.hp));
  document.getElementById('amV').textContent  = ammo[curWpn];
  document.getElementById('amM').textContent  = WEAPONS[curWpn].maxAmmo;
  document.getElementById('klV').textContent  = kills;
}

function updateWpnDisplay() {
  const w = WEAPONS[curWpn];
  document.getElementById('wpnName').textContent = w.name;
  document.getElementById('wpnStat').textContent = `DMG ${w.dmg} · ${w.auto ? 'AUTO' : 'SEMI'} · ${w.maxAmmo} rds`;
  const svg = document.getElementById('curIco');
  svg.style.color = w.color; svg.innerHTML = w.icon;
}

function renderDropdown() {
  const dd = document.getElementById('dropdown');
  dd.innerHTML = WEAPONS.map((w, i) => `
    <div class="wpn-row${i === curWpn ? ' sel' : ''}" data-i="${i}">
      <div class="wico">
        <svg viewBox="0 0 24 24" fill="none" stroke="${w.color}"
             stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          ${w.icon}
        </svg>
      </div>
      <div class="wlabel">
        <b>${w.name}</b>
        <span>${w.desc}</span>
      </div>
      <div class="wtier t-${w.tier.toLowerCase()}">${w.tier}</div>
    </div>`).join('');

  dd.querySelectorAll('.wpn-row').forEach(el => {
    el.addEventListener('click', () => {
      curWpn = parseInt(el.dataset.i);
      reloading = false; spinReady = false; spinStart = 0;
      document.getElementById('reloadFill').style.width = '0%';
      updateHUD(); updateWpnDisplay(); renderDropdown();
      document.getElementById('dropdown').classList.remove('open');
    });
  });
}

// ── Dropdown toggle ────────────────────────────────────────────
document.getElementById('selBtn').addEventListener('click', e => {
  e.stopPropagation();
  document.getElementById('dropdown').classList.toggle('open');
});
document.addEventListener('click', () => document.getElementById('dropdown').classList.remove('open'));
document.getElementById('dropdown').addEventListener('click', e => e.stopPropagation());

// ── Game Flow ──────────────────────────────────────────────────
function startGame() {
  document.getElementById('ov').style.display = 'none';
  running = true; gameTime = 90;
  resetPlayer();
  if (timerInt) clearInterval(timerInt);
  timerInt = setInterval(() => {
    if (!running) return;
    gameTime--;
    const m = Math.floor(gameTime / 60).toString().padStart(2, '0');
    const s = (gameTime % 60).toString().padStart(2, '0');
    document.getElementById('timer').textContent = m + ':' + s;
    if (gameTime <= 0) endGame('Time up!');
  }, 1000);
  if (rafId) cancelAnimationFrame(rafId);
  loop();
}

function endGame(msg) {
  running = false; clearInterval(timerInt);
  const ov = document.getElementById('ov');
  ov.innerHTML = `
    <div class="ov-inner">
      <h2>${msg}</h2>
      <p>Kills: ${kills}</p>
      <button id="playBtn">Play Again</button>
    </div>`;
  ov.style.display = 'flex';
  ov.querySelector('#playBtn').addEventListener('click', startGame);
}

// ── Main Loop ──────────────────────────────────────────────────
function loop() {
  if (!running) return;
  rafId = requestAnimationFrame(loop);
  const now = performance.now();
  const w = WEAPONS[curWpn];

  // Reload completion
  if (reloading && now - reloadStart >= w.reload) {
    reloading = false; ammo[curWpn] = w.maxAmmo; updateHUD();
  }

  // Player shooting
  if (mDown) {
    if (w.auto) shoot(now);
    else if (now - lastShot > w.rate) shoot(now);
  } else {
    if (w.spinUp) { spinStart = 0; spinReady = false; }
  }

  // Player movement
  let dx = 0, dy = 0;
  if (keys['w'] || keys['arrowup'])    dy -= 1;
  if (keys['s'] || keys['arrowdown'])  dy += 1;
  if (keys['a'] || keys['arrowleft'])  dx -= 1;
  if (keys['d'] || keys['arrowright']) dx += 1;
  if (dx && dy) { dx *= 0.707; dy *= 0.707; }
  const nx = player.x + dx * player.spd, ny = player.y + dy * player.spd;
  if (!wallCollide(nx, player.y, player.r)) player.x = nx;
  if (!wallCollide(player.x, ny, player.r)) player.y = ny;
  player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

  // Enemy spawning (accelerates with kills)
  if (now - lastEnemy > Math.max(900 - kills * 28, 320)) {
    spawnEnemy(); lastEnemy = now;
  }

  // Enemy AI
  for (const e of enemies) {
    const ea = Math.atan2(player.y - e.y, player.x - e.x);
    const enx = e.x + Math.cos(ea) * e.spd, eny = e.y + Math.sin(ea) * e.spd;
    if (!wallCollide(enx, e.y, e.r)) e.x = enx;
    if (!wallCollide(e.x, eny, e.r)) e.y = eny;
    if (now - e.lastShot > 1200 + Math.random() * 500) {
      e.lastShot = now;
      const ba = ea + (Math.random() - 0.5) * 0.3;
      bullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 7, vy: Math.sin(ba) * 7,
        isP: false, dmg: 12, r: 3, color: '#ff7070', life: 50, splash: 0 });
    }
    if ((e.x - player.x) ** 2 + (e.y - player.y) ** 2 < (e.r + player.r) ** 2) {
      player.hp -= 8; updateHUD(); flashDmg();
      if (player.hp <= 0) { endGame('You died!'); return; }
    }
  }

  // Bullet update
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx; b.y += b.vy; b.life--;
    if (b.life <= 0 || wallCollide(b.x, b.y, b.r)) {
      if (b.splash > 0) splashDamage(b.x, b.y, b.splash);
      else spawnParts(b.x, b.y, b.color, 4);
      bullets.splice(i, 1); continue;
    }
    if (b.isP) {
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if ((b.x - e.x) ** 2 + (b.y - e.y) ** 2 < (b.r + e.r) ** 2) {
          e.hp -= b.dmg; spawnParts(b.x, b.y, e.color, 5);
          bullets.splice(i, 1);
          if (e.hp <= 0) killEnemy(j);
          break;
        }
      }
    } else {
      if ((b.x - player.x) ** 2 + (b.y - player.y) ** 2 < (b.r + player.r) ** 2) {
        player.hp -= b.dmg; updateHUD(); flashDmg();
        bullets.splice(i, 1);
        if (player.hp <= 0) { endGame('You died!'); return; }
      }
    }
  }

  // Particle decay
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.x += p.vx * 0.88; p.y += p.vy * 0.88; p.life--;
    if (p.life <= 0) parts.splice(i, 1);
  }

  draw(now);
}

// ── Rendering ──────────────────────────────────────────────────
function draw(now) {
  // Background
  ctx.fillStyle = '#12121e'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1a1a30';
  for (let gx = 0; gx < W; gx += 32)
    for (let gy = 0; gy < H; gy += 32)
      ctx.fillRect(gx, gy, 31, 31);

  // Walls
  for (const wl of WALLS) {
    ctx.fillStyle = '#2a2a48'; ctx.fillRect(wl.x, wl.y, wl.w, wl.h);
    ctx.strokeStyle = '#3a3a60'; ctx.lineWidth = 1;
    ctx.strokeRect(wl.x + 0.5, wl.y + 0.5, wl.w - 1, wl.h - 1);
    ctx.fillStyle = '#1e1e3a'; ctx.fillRect(wl.x + 3, wl.y + 3, wl.w - 6, 4);
  }

  // Particles
  for (const p of parts) {
    ctx.globalAlpha = Math.min(p.life / 20, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Bullets
  for (const b of bullets) {
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
  }

  // Enemies
  for (const e of enemies) {
    ctx.save(); ctx.translate(e.x, e.y);
    ctx.fillStyle = e.color + '22';
    ctx.beginPath(); ctx.arc(0, 0, e.r + 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.color;
    ctx.beginPath(); ctx.moveTo(e.r, 0);
    for (let i = 1; i <= 6; i++) {
      const a = i * Math.PI * 2 / 6 + Math.PI / 6;
      ctx.lineTo(Math.cos(a) * e.r, Math.sin(a) * e.r);
    }
    ctx.closePath(); ctx.fill();
    const bw = e.r * 2 + 4;
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-e.r - 2, -e.r - 10, bw, 5);
    ctx.fillStyle = `hsl(${e.hp / e.maxHp * 110},80%,50%)`;
    ctx.fillRect(-e.r - 2, -e.r - 10, bw * (e.hp / e.maxHp), 5);
    ctx.restore();
  }

  // Player
  ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.angle);
  ctx.fillStyle = 'rgba(93,176,245,.15)';
  ctx.beginPath(); ctx.arc(0, 0, player.r + 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = reloading ? '#666' : '#5db0f5';
  ctx.beginPath(); ctx.arc(0, 0, player.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = WEAPONS[curWpn].color;
  ctx.fillRect(player.r - 1, -2.5, 9, 5);
  const ph = player.hp / player.maxHp;
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-player.r, player.r + 4, player.r * 2, 4);
  ctx.fillStyle = `hsl(${ph * 110},80%,50%)`;
  ctx.fillRect(-player.r, player.r + 4, player.r * 2 * ph, 4);
  ctx.restore();

  // Vision cone
  ctx.fillStyle = 'rgba(255,255,255,.025)';
  ctx.beginPath();
  ctx.arc(player.x, player.y, 68, player.angle - 0.35, player.angle + 0.35);
  ctx.lineTo(player.x, player.y); ctx.closePath(); ctx.fill();

  // Minigun spin-up arc
  if (WEAPONS[curWpn].spinUp && !spinReady && mDown && spinStart) {
    const pct = Math.min((now - spinStart) / WEAPONS[curWpn].spinUp, 1);
    ctx.strokeStyle = '#d85a30'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r + 11, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
    ctx.stroke();
  }
}

// ── Input ──────────────────────────────────────────────────────
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  const S = Math.max(r.width / W, r.height / H);
  const offsetX = (r.width - W * S) / 2;
  const offsetY = (r.height - H * S) / 2;
  mouse.x = (e.clientX - r.left - offsetX) / S;
  mouse.y = (e.clientY - r.top - offsetY) / S;
});
canvas.addEventListener('mousedown',    () => mDown = true);
canvas.addEventListener('mouseup',      () => mDown = false);
canvas.addEventListener('contextmenu',  e => e.preventDefault());

document.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'r') startReload();
  if (e.key.toLowerCase() === 'q') switchWeapon(-1);
  if (e.key.toLowerCase() === 'e') switchWeapon(+1);
});
document.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function switchWeapon(dir) {
  curWpn = (curWpn + dir + WEAPONS.length) % WEAPONS.length;
  reloading = false; spinReady = false; spinStart = 0;
  document.getElementById('reloadFill').style.width = '0%';
  updateHUD(); updateWpnDisplay(); renderDropdown();
}

document.getElementById('playBtn').addEventListener('click', startGame);

// Init
renderDropdown();
updateWpnDisplay();
