/* SPACE.CO – těžba ve vesmíru (ovládání lodi joystickem) */
const Mining = (() => {
  const WORLD = 3600;
  let cv, ctx, W = 0, H = 0, dpr = 1, running = false, raf = 0, last = 0;
  let ship, st, haul, cb, ast = [], stars = [], sparks = [], pops = [];
  let keys = {}, laser = false, joy = {on:false, id:null, ox:0, oy:0, x:0, y:0};
  let msg = '', msgT = 0, tAcc = 0, tokens = 0, cam = {x:0, y:0};
  const rnd = (a, b) => a + Math.random() * (b - a);
  const $ = s => document.querySelector(s);
  // Syntetické zvuky přes Web Audio; první uživatelský vstup audio odemkne.
  let audioCtx = null, soundOn = (() => { try { return localStorage.getItem('spaceco-sfx') !== 'off'; } catch (_) { return true; } })(), lastLaserSfx = 0, lastCollectSfx = 0;
  function playSfx(kind) {
    if (!soundOn) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const presets = {
        ui: [520, 760, .06, .07, 'sine'], start: [180, 520, .22, .12, 'triangle'],
        stop: [480, 210, .18, .09, 'triangle'], laser: [190, 125, .11, .07, 'sawtooth'],
        collect: [620, 920, .12, .10, 'sine'], rare: [720, 1420, .34, .15, 'sine'],
        blocked: [230, 150, .16, .08, 'square'], break: [260, 70, .2, .10, 'triangle'], on: [440, 880, .14, .10, 'sine'],
        dispatch: [320, 620, .2, .10, 'triangle'], delivery: [660, 990, .28, .12, 'sine'],
        purchase: [440, 660, .16, .09, 'triangle'], craft: [300, 540, .18, .09, 'triangle'],
        print: [260, 430, .2, .09, 'sine'], complete: [560, 880, .24, .12, 'sine'],
        repair: [340, 560, .2, .08, 'triangle'], upgrade: [380, 760, .24, .10, 'sine'],
        sale: [720, 520, .16, .08, 'sine'], combatWin: [420, 820, .24, .10, 'triangle'],
        combatFail: [240, 110, .28, .09, 'triangle'], return: [500, 700, .18, .08, 'sine']
      };
      const [from, to, dur, vol, wave] = presets[kind] || presets.ui;
      const now = audioCtx.currentTime, osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = wave; osc.frequency.setValueAtTime(from, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(35, to), now + dur);
      gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(vol, now + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, now + dur);
      osc.connect(gain); gain.connect(audioCtx.destination); osc.start(now); osc.stop(now + dur + .02);
    } catch (_) { /* Chyba zvukového zařízení nesmí zastavit hru. */ }
  }
  function updateSoundButton() {
    const mineButton = $('#soundbtn'), mainButton = $('#sfxToggle');
    for (const b of [mineButton, mainButton]) {
      if (!b) continue;
      if (b === mainButton) b.textContent = soundOn ? '🔊' : '🔇';
      else b.textContent = soundOn ? 'SFX ON' : 'SFX OFF';
      b.setAttribute('aria-pressed', String(soundOn));
      b.title = soundOn ? 'Vypnout zvukové efekty' : 'Zapnout zvukové efekty';
    }
  }
  function toggleSfx() {
    soundOn = !soundOn;
    try { localStorage.setItem('spaceco-sfx', soundOn ? 'on' : 'off'); } catch (_) {}
    updateSoundButton();
    if (soundOn) playSfx('on');
  }

  // rozměry a tvar lodi podle Mk (1–15); nos směřuje do +x
  function dims(mk, capital) {
    if (capital === 'prometheus') return {mk, k:8.5, t:6, v:0, L:94, W:58, eng:4, capital};
    if (capital === 'odyssey') return {mk, k:12, t:7, v:1, L:142, W:88, eng:6, capital};
    mk = Math.max(1, Math.min(15, mk || 1));
    const k = 1 + (mk - 1) * .06, t = Math.ceil(mk / 3), v = (mk - 1) % 3;
    return {mk, k, t, v, L: 16 * k, W: 9 * k, eng: t <= 1 ? 1 : t <= 3 ? 2 : 3};
  }
  function muzzles(d, twin) { // místa, odkud vycházejí lasery (lokální souřadnice lodi)
    if (d.lasers === 5) return Array.from({length:5}, () => [d.L * .70, 0]);
    return twin ? [[d.L * .45, -d.W * .72], [d.L * .45, d.W * .72]] : [[d.L, 0]];
  }
  function shipPath(d) {
    const {L, W, t, v} = d;
    if (d.capital === 'prometheus') {
      // Prometheus: dlouhý centrální trup se dvěma širokými šípovitými křídly a bočními gondolami.
      ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(L * .7, -W * .23); ctx.lineTo(L * .38, -W * .31); ctx.lineTo(L * .08, -W * .3); ctx.lineTo(-L * .7, -W * .28); ctx.lineTo(-L, 0); ctx.lineTo(-L * .7, W * .28); ctx.lineTo(L * .08, W * .3); ctx.lineTo(L * .38, W * .31); ctx.lineTo(L * .7, W * .23); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * .08, s * W * .28); ctx.lineTo(-L * .28, s * W * 1.05); ctx.lineTo(-L * .62, s * W * .94); ctx.lineTo(-L * .42, s * W * .22); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.rect(-L * .72, s * W * .72 - W * .1, L * .42, W * .2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = d.color||SPACECO_THEME.accent; ctx.fillRect(L * .28, -W * .13, L * .24, W * .26);
      for(const s of [-1,1]) for(let i=0;i<2;i++){const y=s*W*(.55+i*.26);ctx.beginPath();ctx.rect(-L*.79,y-W*.12,L*.48,W*.24);ctx.fill();ctx.stroke();}
      return [-W * .81,-W*.54,W*.54,W*.81];
    }
    if (d.capital === 'odyssey') {
      // Odyssey: široká mateřská loď se dvěma podélnými palubami a šesti motory.
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * .74, s * W * .12); ctx.lineTo(L * .28, s * W * .3); ctx.lineTo(-L * .68, s * W * .26); ctx.lineTo(-L, s * W * .14); ctx.lineTo(-L * .82, s * W * .06); ctx.lineTo(L * .24, s * W * .08); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L * .06, s * W * .22); ctx.lineTo(-L * .05, s * W * 1.05); ctx.lineTo(-L * .5, s * W * .92); ctx.lineTo(-L * .3, s * W * .2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.rect(-L * .92, s * W * .58 - W * .09, L * .35, W * .18); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(L * .64, -W * .32); ctx.lineTo(L * .28, -W * .36); ctx.lineTo(-L * .5, -W * .27); ctx.lineTo(-L * .72, 0); ctx.lineTo(-L * .5, W * .27); ctx.lineTo(L * .28, W * .36); ctx.lineTo(L * .64, W * .32); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = d.color||SPACECO_THEME.accent; ctx.fillRect(L * .18, -W * .13, L * .24, W * .26);
      ctx.fillStyle='#111';ctx.strokeStyle='#fff';
      for(const s of [-1,1]) for(let i=0;i<3;i++){const y=s*W*(.49+i*.20);ctx.beginPath();ctx.rect(-L*.89,y-W*.105,L*.52,W*.21);ctx.fill();ctx.stroke();}
      return [-W*.89,-W*.69,-W*.49,W*.49,W*.69,W*.89];
    }
    // trup
    ctx.beginPath(); ctx.moveTo(L, 0);
    ctx.lineTo(L * .15, -W * (.62 + .08 * v)); ctx.lineTo(-L * .7, -W * .5); ctx.lineTo(-L * .55, 0);
    ctx.lineTo(-L * .7, W * .5); ctx.lineTo(L * .15, W * (.62 + .08 * v)); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // křídla (od 2. třídy), rozpětí roste s Mk
    if (t >= 2 || v >= 1) {
      const sp = W * (1.05 + .3 * t + .12 * v);
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * .12, s * W * .55); ctx.lineTo(-L * .45, s * sp); ctx.lineTo(-L * .75, s * sp * .88); ctx.lineTo(-L * .5, s * W * .45); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }
    // pancéřové linie na těžších lodích
    if (t >= 3) { ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = '#777'; ctx.beginPath(); ctx.moveTo(L * .55, 0); ctx.lineTo(-L * .35, 0);
      ctx.moveTo(L * .1, -W * .3); ctx.lineTo(-L * .3, -W * .3); ctx.moveTo(L * .1, W * .3); ctx.lineTo(-L * .3, W * .3); ctx.stroke(); ctx.restore(); }
    // gondoly motorů
    const ys = d.eng === 1 ? [0] : d.eng === 2 ? [-W * .38, W * .38] : [-W * .55, 0, W * .55];
    for (const y of ys) { ctx.beginPath(); ctx.rect(-L * .85, y - W * .13, L * .3, W * .26); ctx.fill(); ctx.stroke(); }
    return ys;
  }
  function drawShip(d, twin, thrust) {
    const paint=d.color||SPACECO_THEME.accent;
    ctx.fillStyle = '#000'; ctx.strokeStyle = '#fff'; ctx.lineWidth = d.capital?3:2;
    if (d.t >= 5) { ctx.shadowColor = paint; ctx.shadowBlur = 10; }
    const ys = shipPath(d); ctx.shadowBlur = 0;
    // plamen z motorů
    if (thrust > 20) { ctx.fillStyle = paint;
      for (const y of ys) { const len = (6 + Math.random() * 7) * d.k * Math.min(1, thrust / 150);
        ctx.beginPath(); ctx.moveTo(-d.L * .85, y - d.W * .1); ctx.lineTo(-d.L * .85 - len, y); ctx.lineTo(-d.L * .85, y + d.W * .1); ctx.fill(); } }
    // Vestavěné prvky mateřské lodi: štítové emitory a nákladní moduly.
    if(d.capital && d.shieldMod){ctx.save();ctx.strokeStyle='#68d9ff';ctx.globalAlpha=.35+Math.min(.4,d.shieldMod*.045);ctx.lineWidth=1.5+Math.min(3,d.shieldMod*.2);ctx.beginPath();ctx.ellipse(0,0,d.L*1.04,d.W*1.17,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
    if(d.capital && d.cargoMod){const count=Math.min(5,1+Math.ceil(d.cargoMod/2));ctx.save();ctx.fillStyle='#17120d';ctx.strokeStyle='#ffb347';ctx.lineWidth=2;for(const side of [-1,1])for(let i=0;i<count;i++){const x=-d.L*.54+i*d.L*.17,y=side*d.W*.48;ctx.fillRect(x-d.L*.055,y-d.W*.09,d.L*.11,d.W*.18);ctx.strokeRect(x-d.L*.055,y-d.W*.09,d.L*.11,d.W*.18);ctx.beginPath();ctx.moveTo(x-d.L*.04,y);ctx.lineTo(x+d.L*.04,y);ctx.stroke();}ctx.restore();}
    // Kokpit; zbraňový modul se projeví pěti výstřely, bez viditelných hlavní na trupu.
    ctx.fillStyle = paint; ctx.fillRect(d.L * .2, -d.W * .16, d.L * .28, d.W * .32);
    if(!d.capital) for (const [x, y] of muzzles(d, twin)) { if (!twin) break; ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, y - 2, 8 + d.k * 2, 4); ctx.fillStyle = paint; ctx.fillRect(x + 4 + d.k * 2, y - 1.5, 2.5, 3); }
    if(d.ornament==='stripe'){ctx.save();ctx.strokeStyle=paint;ctx.globalAlpha=.8;ctx.lineWidth=Math.max(2,d.W*.025);ctx.beginPath();ctx.moveTo(-d.L*.52,-d.W*.13);ctx.lineTo(d.L*.52,-d.W*.13);ctx.moveTo(-d.L*.52,d.W*.13);ctx.lineTo(d.L*.52,d.W*.13);ctx.stroke();ctx.restore();}
    else if(d.ornament==='halo'){ctx.save();ctx.strokeStyle=paint;ctx.globalAlpha=.9;ctx.lineWidth=Math.max(2,d.W*.025);ctx.beginPath();ctx.arc(-d.L*.12,0,d.W*.38,0,Math.PI*2);ctx.stroke();ctx.restore();}
    else if(d.ornament==='antenna'){ctx.save();ctx.strokeStyle=paint;ctx.lineWidth=Math.max(2,d.W*.018);ctx.beginPath();ctx.moveTo(-d.L*.28,0);ctx.lineTo(-d.L*.48,-d.W*.48);ctx.lineTo(-d.L*.48,-d.W*.7);ctx.stroke();ctx.beginPath();ctx.arc(-d.L*.48,-d.W*.72,Math.max(3,d.W*.04),0,Math.PI*2);ctx.fillStyle=paint;ctx.fill();ctx.restore();}
    if(d.lights){const pulse=.55+.45*Math.sin(performance.now()/210);const points=d.capital==='prometheus'?[[-.62,-.94],[-.62,.94],[.62,-.24],[.62,.24]]:d.capital==='odyssey'?[[-.72,-.9],[-.72,.9],[.62,-.34],[.62,.34]]:[[-.58,-.75],[-.58,.75],[.58,0]];ctx.save();ctx.fillStyle=paint;ctx.shadowColor=paint;ctx.shadowBlur=8;ctx.globalAlpha=.45+.55*pulse;for(const [x,y] of points){ctx.beginPath();ctx.arc(d.L*x,d.W*y,Math.max(2,d.W*.035),0,Math.PI*2);ctx.fill();}ctx.restore();}
  }

  let sd = dims(1), twin = false;
  function haulWeight() {
    let w = 0;
    for (const k in haul) w += haul[k] * ITEMS[k].w;
    return w;
  }
  function say(t) { msg = t; msgT = 2.5; $('#mMsg').textContent = t; }

  function pickRock() {
    const tot = ROCKS.reduce((a, r) => a + r.wt, 0);
    let x = Math.random() * tot;
    for (const r of ROCKS) { if ((x -= r.wt) <= 0) return r; }
    return ROCKS[0];
  }
  function spawnRock(nearShip) {
    const r = pickRock();
    const size = rnd(r.sz[0], r.sz[1]);
    let x, y, tries = 0;
    do {
      x = rnd(80, WORLD - 80); y = rnd(80, WORLD - 80); tries++;
    } while (nearShip && tries < 20 && Math.hypot(x - ship.x, y - ship.y) < 600);
    const n = 9, v = [];
    for (let i = 0; i < n; i++) v.push(rnd(.72, 1.1));
    const tot = Math.max(1, Math.round(size * r.k));
    return {t: r.id, x, y, s: size, v, rot: rnd(0, 6.28), vr: rnd(-.25, .25),
      hp: size * 3 * r.hard, max: size * 3 * r.hard, tot, given: 0,
      dx: rnd(-6, 6), dy: rnd(-6, 6)};
  }

  function start(stats, name, onExit) {
    st = stats; cb = onExit; haul = {}; tokens = 0;
    cv = $('#mc'); ctx = cv.getContext('2d');
    $('#mine').hidden = false;
    playSfx('start');
    $('#mShip').textContent = name;
    resize();
    sd = dims(stats.mk, stats.capital); twin = (stats.weaponMod || 0) > 0;
    sd.lasers = twin ? (sd.capital ? 5 : 2) : 1;
    sd.weaponMod=stats.weaponMod||0;sd.shieldMod=stats.shieldMod||0;sd.cargoMod=stats.cargoMod||0;
    sd.color=stats.appearance?.color;sd.lights=stats.appearance?.lights!==false;sd.ornament=stats.appearance?.ornament||'none';
    ship = {x: WORLD / 2, y: WORLD / 2, vx: 0, vy: 0, a: -Math.PI / 2, tgt: null, tgt2: null};
    ast = []; for (let i = 0; i < 70; i++) ast.push(spawnRock(true));
    stars = []; for (let i = 0; i < 160; i++) stars.push({x: Math.random(), y: Math.random(), z: rnd(.15, .8), s: rnd(.6, 1.8)});
    sparks = []; pops = []; laser = false; joy.on = false;
    say('Táhni vlevo = pohyb · drž TĚŽIT u asteroidu');
    uiHud();
    running = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function stop() {
    if (!running) return;
    playSfx('stop');
    running = false; cancelAnimationFrame(raf);
    $('#mine').hidden = true; laser = false;
    const h = haul, t = tokens;
    haul = {}; tokens = 0;
    cb && cb(h, t);
  }
  function resize() {
    if (!cv) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
  }

  function uiHud() {
    const w = haulWeight(), cap = st.cap;
    $('#mFill').style.width = Math.min(100, w / cap * 100) + '%';
    $('#mCap').textContent = Math.round(w) + ' / ' + Math.round(cap) + ' kg';
    $('#mHaul').innerHTML = Object.keys(haul).filter(k => haul[k] > 0)
      .map(k => `<b style="color:${ITEMS[k].c}">${ITEMS[k].k} ${haul[k]}</b>`).join('') +
      (tokens ? `<b style="color:var(--or)">◈ ${tokens}</b>` : '');
  }

  // jeden laser zasáhne asteroid; vrací false, když je plný náklad nebo asteroid už neexistuje
  function mineHit(a, dps, dt) {
    if (a.hp <= 0 || ast.indexOf(a) < 0) return false;
    if (haulWeight() + ITEMS[a.t].w > st.cap + 1e-6) {
      if (msgT <= 0 || msg !== 'NÁKLADNÍ PROSTOR PLNÝ') { playSfx('blocked'); say('NÁKLADNÍ PROSTOR PLNÝ'); }
      msgT = 1; return false;
    }
    a.hp -= dps * dt;
    if (Math.random() < dt * 40) sparks.push({x: a.x + rnd(-a.s * .5, a.s * .5), y: a.y + rnd(-a.s * .5, a.s * .5),
      vx: rnd(-60, 60), vy: rnd(-60, 60), l: .5, c: ITEMS[a.t].c});
    const should = Math.min(a.tot, Math.floor(a.tot * (1 - Math.max(0, a.hp) / a.max) + 1e-6));
    while (a.given < should) {
      const room = Math.floor((st.cap - haulWeight() + 1e-6) / ITEMS[a.t].w);
      if (room < 1) break;
      const qty = Math.min(room, Math.random() < (st.doubleOre || 0) ? 2 : 1);
      a.given++; haul[a.t] = (haul[a.t] || 0) + qty;
      pops.push({x: a.x, y: a.y - a.s, t: '+' + qty + ' ' + ITEMS[a.t].k, c: ITEMS[a.t].c, l: 1});
      if (performance.now() - lastCollectSfx > 110) { playSfx('collect'); lastCollectSfx = performance.now(); }
      uiHud();
    }
    if (a.hp <= 0) {
      playSfx('break');
      if (a.t === 'ropadium' && Math.random() < .3) { tokens++; playSfx('rare'); say('◈ NALEZEN VZÁCNÝ TOKEN!'); pops.push({x: a.x, y: a.y, t: '+1 ◈', c: SPACECO_THEME.accent, l: 1.6}); uiHud(); }
      for (let i = 0; i < 14; i++) sparks.push({x: a.x, y: a.y, vx: rnd(-120, 120), vy: rnd(-120, 120), l: .8, c: ITEMS[a.t].c});
      ast[ast.indexOf(a)] = spawnRock(true);
      if (ship.tgt === a) ship.tgt = null; if (ship.tgt2 === a) ship.tgt2 = null;
    }
    return true;
  }

  function update(dt) {
    // vstup
    let ix = 0, iy = 0;
    if (joy.on) {
      let dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy);
      const m = Math.min(1, d / 55);
      if (d > 4) { ix = dx / d * m; iy = dy / d * m; }
    }
    if (keys.ArrowLeft || keys.a) ix -= 1;
    if (keys.ArrowRight || keys.d) ix += 1;
    if (keys.ArrowUp || keys.w) iy -= 1;
    if (keys.ArrowDown || keys.s) iy += 1;
    const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
    const maxV = 150 + st.spd * 45, acc = 420 + st.spd * 60;
    ship.vx += ix * acc * dt; ship.vy += iy * acc * dt;
    const drag = Math.pow(il > .05 ? .92 : .85, dt * 60);
    ship.vx *= drag; ship.vy *= drag;
    const sp = Math.hypot(ship.vx, ship.vy);
    if (sp > maxV) { ship.vx *= maxV / sp; ship.vy *= maxV / sp; }
    ship.x += ship.vx * dt; ship.y += ship.vy * dt;
    ship.x = Math.max(20, Math.min(WORLD - 20, ship.x));
    ship.y = Math.max(20, Math.min(WORLD - 20, ship.y));
    if (sp > 12) {
      let ta = Math.atan2(ship.vy, ship.vx), da = ta - ship.a;
      while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
      ship.a += da * (1 - Math.exp(-9 * dt));
    }
    // asteroidy
    for (const a of ast) { a.x += a.dx * dt; a.y += a.dy * dt; a.rot += a.vr * dt;
      if (a.x < 40 || a.x > WORLD - 40) a.dx *= -1; if (a.y < 40 || a.y > WORLD - 40) a.dy *= -1;
      // kolize s lodí – jemné odrazení
      const d = Math.hypot(a.x - ship.x, a.y - ship.y), rr = a.s * .85 + 10 * sd.k;
      if (d < rr && d > 0) { const nx = (ship.x - a.x) / d, ny = (ship.y - a.y) / d;
        ship.x += nx * (rr - d); ship.y += ny * (rr - d); ship.vx += nx * 40; ship.vy += ny * 40; }
    }
    // laser (s modulem zbraně druhý laser na druhý nejbližší asteroid)
    ship.tgt = null; ship.tgt2 = null;
    const range = 170 + st.mine * 8;
    let best = 1e9, best2 = 1e9;
    for (const a of ast) {
      const d = Math.hypot(a.x - ship.x, a.y - ship.y) - a.s * .8;
      if (d >= range) continue;
      if (d < best) { best2 = best; ship.tgt2 = ship.tgt; best = d; ship.tgt = a; }
      else if (d < best2) { best2 = d; ship.tgt2 = a; }
    }
    if (twin && !ship.tgt2) ship.tgt2 = ship.tgt; // jediný asteroid v dosahu – oba lasery na něj
    if (laser && ship.tgt) {
      if (performance.now() - lastLaserSfx > 170) { playSfx('laser'); lastLaserSfx = performance.now(); }
      const t1 = ship.tgt, t2 = ship.tgt2;
      if (sd.lasers === 5) {
        for (let i = 0; i < 5; i++) mineHit(i % 2 && t2 ? t2 : t1, 22 * st.mine, dt);
      } else {
        mineHit(t1, 22 * st.mine, dt);
        if (twin && t2) mineHit(t2, 22 * st.mine * .6, dt);
      }
    }
    for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; }
    sparks = sparks.filter(s => s.l > 0);
    for (const p of pops) { p.y -= 30 * dt; p.l -= dt; }
    pops = pops.filter(p => p.l > 0);
    if (msgT > 0) { msgT -= dt; if (msgT <= 0) { msg = ''; $('#mMsg').textContent = ''; } }
    tAcc += dt; if (tAcc > .25) { tAcc = 0; uiHud(); }
  }

  function poly(a) {
    ctx.beginPath();
    const n = a.v.length;
    for (let i = 0; i < n; i++) {
      const ang = a.rot + i / n * 6.283, r = a.s * a.v[i];
      const x = a.x + Math.cos(ang) * r - cam.x, y = a.y + Math.sin(ang) * r - cam.y;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  function draw(tm) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    cam.x = ship.x - W / 2; cam.y = ship.y - H / 2 - 30;
    // hvězdy (parallax)
    for (const s of stars) {
      const x = ((s.x * W - cam.x * s.z) % W + W) % W, y = ((s.y * H - cam.y * s.z) % H + H) % H;
      ctx.fillStyle = `rgba(255,255,255,${.25 + s.z * .7})`; ctx.fillRect(x, y, s.s, s.s);
    }
    // hranice světa
    ctx.strokeStyle = SPACECO_THEME.rgba(.5); ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
    ctx.strokeRect(-cam.x, -cam.y, WORLD, WORLD); ctx.setLineDash([]);
    // mřížka
    ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1;
    const g = 200, ox = -((cam.x % g) + g) % g, oy = -((cam.y % g) + g) % g;
    ctx.beginPath();
    for (let x = ox; x < W; x += g) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = oy; y < H; y += g) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    // asteroidy
    for (const a of ast) {
      const sx = a.x - cam.x, sy = a.y - cam.y;
      if (sx < -90 || sx > W + 90 || sy < -90 || sy > H + 90) continue;
      const it = ITEMS[a.t], rare = it.r >= 6;
      poly(a);
      ctx.fillStyle = '#0b0b0b'; ctx.fill();
      ctx.lineWidth = rare ? 2.5 : 1.6; ctx.strokeStyle = it.c;
      if (rare) { ctx.shadowColor = it.c; ctx.shadowBlur = 14 + Math.sin(tm / 200) * 6; }
      ctx.stroke(); ctx.shadowBlur = 0;
      // šrafy (ruda uvnitř)
      ctx.fillStyle = it.c; ctx.globalAlpha = .22 + .5 * (a.hp / a.max) * .3;
      for (let i = 0; i < 4; i++) { const ang = a.rot * 1.3 + i * 1.7; ctx.fillRect(sx + Math.cos(ang) * a.s * .35 - 2, sy + Math.sin(ang) * a.s * .35 - 2, 4, 4); }
      ctx.globalAlpha = 1;
      if (a.hp < a.max) { ctx.fillStyle = '#222'; ctx.fillRect(sx - 18, sy + a.s + 8, 36, 3); ctx.fillStyle = SPACECO_THEME.accent; ctx.fillRect(sx - 18, sy + a.s + 8, 36 * Math.max(0, a.hp / a.max), 3); }
      if (a === ship.tgt) {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; const r = a.s + 12;
        ctx.strokeRect(sx - r, sy - r, r * 2, r * 2);
        ctx.fillStyle = '#fff'; ctx.font = '10px ui-monospace,monospace'; ctx.fillText(it.n.toUpperCase(), sx - r, sy - r - 4);
      }
    }
    // lasery – vycházejí z hlavní lodi (jeden z přídě, s modulem zbraně dva z křídel)
    const shx = ship.x - cam.x, shy = ship.y - cam.y, ca = Math.cos(ship.a), sa = Math.sin(ship.a);
    if (laser && ship.tgt) {
      const ms = muzzles(sd, twin), tg = sd.lasers === 5 ? ms.map((_, i) => i % 2 && ship.tgt2 ? ship.tgt2 : ship.tgt) : [ship.tgt, twin ? ship.tgt2 : null];
      ms.forEach(([mx, my], i) => {
        const a = tg[i]; if (!a || a.hp <= 0 || haulWeight() + ITEMS[a.t].w > st.cap + 1e-6) return;
        const ox = shx + ca * mx - sa * my, oy = shy + sa * mx + ca * my;
        const spread = sd.lasers === 5 ? (i - 2) * 2 : 0;
        const dx = a.x - cam.x - ox, dy = a.y - cam.y - oy, len = Math.hypot(dx, dy) || 1;
        const tx = a.x - cam.x - dy / len * spread, ty = a.y - cam.y + dx / len * spread;
        ctx.strokeStyle = SPACECO_THEME.accent; ctx.lineWidth = (i ? 2.2 : 3) + Math.sin(tm / 40 + i) * 1; ctx.shadowColor = SPACECO_THEME.accent; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(tx, ty); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
      });
    }
    for (const s of sparks) { ctx.fillStyle = s.c; ctx.globalAlpha = Math.max(0, s.l * 2); ctx.fillRect(s.x - cam.x, s.y - cam.y, 2.5, 2.5); }
    ctx.globalAlpha = 1;
    // loď podle Mk
    ctx.save(); ctx.translate(shx, shy); ctx.rotate(ship.a);
    drawShip(sd, twin, Math.hypot(ship.vx, ship.vy));
    ctx.restore();
    // popy
    ctx.font = 'bold 12px ui-monospace,monospace';
    for (const p of pops) { ctx.globalAlpha = Math.min(1, p.l); ctx.fillStyle = p.c; ctx.fillText(p.t, p.x - cam.x - 12, p.y - cam.y); }
    ctx.globalAlpha = 1;
    // joystick
    if (joy.on) {
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 55, 0, 6.283); ctx.stroke();
      let dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy); if (d > 55) { dx *= 55 / d; dy *= 55 / d; }
      ctx.fillStyle = SPACECO_THEME.accent; ctx.beginPath(); ctx.arc(joy.ox + dx, joy.oy + dy, 24, 0, 6.283); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.arc(90, H - 110, 55, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    }
    // radar
    const rx = W - 56, ry = 128 + 0, rr = 44;
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.strokeStyle = '#444'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(rx, ry, rr, 0, 6.283); ctx.fill(); ctx.stroke();
    for (const a of ast) {
      const dx = (a.x - ship.x) / 1500 * rr, dy = (a.y - ship.y) / 1500 * rr;
      if (dx * dx + dy * dy > rr * rr) continue;
      const it = ITEMS[a.t];
      ctx.fillStyle = it.c; const z = it.r >= 6 ? 3.5 : 1.8; ctx.fillRect(rx + dx - z / 2, ry + dy - z / 2, z, z);
    }
    ctx.fillStyle = '#fff'; ctx.fillRect(rx - 2, ry - 2, 4, 4);
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    update(dt); draw(now);
    raf = requestAnimationFrame(loop);
  }

  // ovládání
  function bind() {
    const jz = $('#joyzone'), lb = $('#lasbtn');
    for (const b of [$('#soundbtn'), $('#sfxToggle')]) if (b) b.addEventListener('click', toggleSfx);
    updateSoundButton();
    window.SPACECO_SFX = {play: playSfx, toggle: toggleSfx, get enabled() { return soundOn; }};
    jz.addEventListener('pointerdown', e => {
      if (joy.on) return; joy.on = true; joy.id = e.pointerId; joy.ox = joy.x = e.clientX; joy.oy = joy.y = e.clientY;
      jz.setPointerCapture(e.pointerId); e.preventDefault();
    });
    jz.addEventListener('pointermove', e => { if (joy.on && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; } });
    const jend = e => { if (e.pointerId === joy.id) { joy.on = false; joy.id = null; } };
    jz.addEventListener('pointerup', jend); jz.addEventListener('pointercancel', jend);
    const lon = e => { laser = true; lb.classList.add('on'); lb.setPointerCapture && lb.setPointerCapture(e.pointerId); e.preventDefault(); };
    const loff = () => { laser = false; lb.classList.remove('on'); };
    lb.addEventListener('pointerdown', lon); lb.addEventListener('pointerup', loff); lb.addEventListener('pointercancel', loff);
    lb.addEventListener('contextmenu', e => e.preventDefault());
    $('#mBack').addEventListener('click', stop);
    addEventListener('keydown', e => { if (!running) return; keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true; if (e.code === 'Space') { laser = true; lb.classList.add('on'); e.preventDefault(); } });
    addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; if (e.code === 'Space') loff(); });
    addEventListener('resize', resize);
  }
  document.addEventListener('DOMContentLoaded', bind);

  return {start, stop, get running() { return running; }, _dbg: () => ({ship, ast, haul, st})};
})();
