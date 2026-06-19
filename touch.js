// ===== TBX PFS — touch.js =====
// Industry-grade mobile touch controls (Pointer Events).
// Virtual joystick · Auto-aim · Fire button · Reload · Weapon switch
// Works seamlessly with both Touch (mobile) and Mouse (desktop testing).

(function () {
  'use strict';

  // ── DOM references ─────────────────────────────────────────────
  const joystickZone = document.getElementById('joystickZone');
  const joystickBase = document.getElementById('joystickBase');
  const joystickKnob = document.getElementById('joystickKnob');
  const fireBtnEl    = document.getElementById('fireBtn');
  const reloadBtnEl  = document.getElementById('reloadBtn');
  const prevWpnBtn   = document.getElementById('prevWpnBtn');
  const nextWpnBtn   = document.getElementById('nextWpnBtn');
  const canvasEl     = document.getElementById('gc');

  if (!joystickZone || !fireBtnEl) return; // Safety

  // ── Touch/Pointer tracking ─────────────────────────────────────
  let joyPointerId  = null;
  let firePointerId = null;
  let fireActive  = false;

  // Joystick geometry
  function getJoyCenter() {
    const r = joystickBase.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function getMaxDist() {
    return joystickBase.getBoundingClientRect().width / 2 - 26;
  }

  // ── Joystick input ─────────────────────────────────────────────
  function processJoystick(tx, ty) {
    const center = getJoyCenter();
    const maxDist = getMaxDist();
    const dx = tx - center.x;
    const dy = ty - center.y;
    const dist = Math.hypot(dx, dy);
    const clamp = Math.min(dist, maxDist);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamp;
    const ky = Math.sin(angle) * clamp;

    // Move the knob visually
    joystickKnob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;

    // Normalise & apply deadzone
    const nx = kx / maxDist;
    const ny = ky / maxDist;
    const dz = 0.18;

    keys['a'] = keys['arrowleft']  = nx < -dz;
    keys['d'] = keys['arrowright'] = nx >  dz;
    keys['w'] = keys['arrowup']    = ny < -dz;
    keys['s'] = keys['arrowdown']  = ny >  dz;
  }

  function resetJoystick() {
    joystickKnob.style.transform = 'translate(-50%, -50%)';
    keys['a'] = keys['d'] = keys['w'] = keys['s'] = false;
    keys['arrowleft'] = keys['arrowright'] = keys['arrowup'] = keys['arrowdown'] = false;
  }

  // Joystick — pointerdown
  joystickZone.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (joyPointerId !== null) return; // Already interacting
    joystickZone.setPointerCapture(e.pointerId);
    joyPointerId = e.pointerId;
    processJoystick(e.clientX, e.clientY);
  });

  // Joystick — pointermove
  joystickZone.addEventListener('pointermove', e => {
    e.preventDefault();
    if (e.pointerId === joyPointerId) {
      processJoystick(e.clientX, e.clientY);
    }
  });

  // Joystick — end / cancel
  function joyEnd(e) {
    if (e.pointerId === joyPointerId) {
      joystickZone.releasePointerCapture(e.pointerId);
      joyPointerId = null;
      resetJoystick();
    }
  }
  joystickZone.addEventListener('pointerup', joyEnd);
  joystickZone.addEventListener('pointercancel', joyEnd);


  // ── Fire button ────────────────────────────────────────────────
  fireBtnEl.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (firePointerId !== null) return;
    fireBtnEl.setPointerCapture(e.pointerId);
    firePointerId = e.pointerId;
    fireActive = true;
    mDown = true;
    fireBtnEl.classList.add('firing');
  });

  function fireEnd(e) {
    if (e.pointerId === firePointerId) {
      fireBtnEl.releasePointerCapture(e.pointerId);
      firePointerId = null;
      fireActive = false;
      mDown = false;
      fireBtnEl.classList.remove('firing');
    }
  }
  fireBtnEl.addEventListener('pointerup', fireEnd);
  fireBtnEl.addEventListener('pointercancel', fireEnd);


  // ── Reload & Weapon Switch (Click/Tap) ─────────────────────────
  // We use standard click/pointerdown for these simple buttons
  reloadBtnEl.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof startReload === 'function') startReload();
  });

  prevWpnBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof switchWeapon === 'function') switchWeapon(-1);
  });

  nextWpnBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof switchWeapon === 'function') switchWeapon(+1);
  });


  // ── Auto-Aim ───────────────────────────────────────────────────
  // Mobile auto-aims at the nearest enemy so you don't need
  // precise mouse control. Like aim-assist in mobile shooters.
  function autoAim() {
    if (typeof running === 'undefined' || !running) return;
    if (typeof enemies === 'undefined' || !enemies.length) return;

    let nearest = null;
    let nearDist = Infinity;
    for (const e of enemies) {
      const d = (e.x - player.x) ** 2 + (e.y - player.y) ** 2;
      if (d < nearDist) { nearDist = d; nearest = e; }
    }
    if (nearest) {
      mouse.x = nearest.x;
      mouse.y = nearest.y;
    }
  }

  // Hook into rAF — every frame, run autoAim before the game loop callback
  // Only auto-aim if we are using the touch controls (screen is narrow or touch device)
  const _nativeRAF = window.requestAnimationFrame;
  window.requestAnimationFrame = function (cb) {
    return _nativeRAF.call(window, function (ts) {
      const touchVisible = window.getComputedStyle(document.getElementById('touchControls')).display !== 'none';
      if (touchVisible) autoAim();
      cb(ts);
    });
  };


  // ── Canvas pointer → direct aim + fire ─────────────────────────
  // Tapping directly on the canvas also aims and fires.
  let canvasPointerId = null;

  function updateCanvasAim(e) {
    const r = canvasEl.getBoundingClientRect();
    const W = 680, H = 370; // Map dimensions
    const S = Math.max(r.width / W, r.height / H);
    const offsetX = (r.width - W * S) / 2;
    const offsetY = (r.height - H * S) / 2;
    mouse.x = (e.clientX - r.left - offsetX) / S;
    mouse.y = (e.clientY - r.top - offsetY) / S;
  }

  canvasEl.addEventListener('pointerdown', e => {
    // Only capture if it's touch or pen. We let standard mousemove handle mouse aiming.
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    if (canvasPointerId !== null) return;
    
    canvasEl.setPointerCapture(e.pointerId);
    canvasPointerId = e.pointerId;
    updateCanvasAim(e);
    if (!fireActive) mDown = true;
  });

  canvasEl.addEventListener('pointermove', e => {
    if (e.pointerId === canvasPointerId) {
      e.preventDefault();
      updateCanvasAim(e);
    }
  });

  function canvasEnd(e) {
    if (e.pointerId === canvasPointerId) {
      canvasEl.releasePointerCapture(e.pointerId);
      canvasPointerId = null;
      if (!fireActive) mDown = false;
    }
  }
  canvasEl.addEventListener('pointerup', canvasEnd);
  canvasEl.addEventListener('pointercancel', canvasEnd);


  // ── Prevent scrolling / zooming during gameplay ────────────────
  document.addEventListener('touchmove', e => {
    if (typeof running !== 'undefined' && running) e.preventDefault();
  }, { passive: false });

  // Also prevent double-tap zoom
  let lastTap = 0;
  document.addEventListener('touchend', e => {
    const now = Date.now();
    if (now - lastTap < 300) e.preventDefault();
    lastTap = now;
  }, { passive: false });

})();
