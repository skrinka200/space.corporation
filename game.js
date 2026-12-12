/* SPACE.CO – hlavní logika a UI */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sfx = kind => { if (window.SPACECO_SFX) window.SPACECO_SFX.play(kind); };
const SAVE = 'spaceco_v1', SAVES = 'spaceco_saves_v1', MAX_SAVES = 8;
const ONE_TIME_CODE_WORDS=['NOVA','ORBIT','LUNA','MARS','COMET','NEBULA','PULSAR','COSMO','ASTRO','QUASAR','VEGA','KEPLER','TITAN','ZENITH','AURORA','GALAXY','ROCKET','METEOR','HELIOS','ECHO','VORTEX','SOLAR','DRACO','LYRA','CYGNUS','APOLLO','RANGER','FALCON','VECTOR','QUARK','PROTON','SIRIUS','NEXUS','POLARIS','ECLIPSE','ASTRAL','COSMIC','THRUST','GRAVITY','CRATER'];
function createOneTimeCodes(){
  let seed=0x5acec0de;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
  const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',seen=new Set(),codes=[];
  while(codes.length<100){const word=ONE_TIME_CODE_WORDS[next()%ONE_TIME_CODE_WORDS.length],max=Math.min(4,10-word.length),length=2+(next()%(max-1));let suffix='';
    for(let i=0;i<length;i++)suffix+=chars[next()%chars.length];const code=word+suffix;if(!seen.has(code)){seen.add(code);codes.push(code);}}
  return codes;
}
const ONE_TIME_CODES=createOneTimeCodes();
const ONE_TIME_MATERIALS=['stone','coal','ice','iron','copper','aluminum','silicon','titanium','lithium','obsidian','gold','platinum','diamond','uranium','helium3','ropadium','water','food','fuel','iron_plate','steel','cable','chip','alloy','medkit','battery','tool','solar','li_battery','jewel','fuel_rod','cpu','drill','generator','mlaser','hydro','reactor','shield','robot','warp'];
const ONE_TIME_REWARDS=Object.fromEntries(ONE_TIME_CODES.map((code,i)=>[code.toLowerCase(),{
  money:100+i*50,item:ONE_TIME_MATERIALS[i%ONE_TIME_MATERIALS.length],qty:1+(i%8)
}]));
let activeSaveId = null;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const money = n => '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const kg = n => (Math.round(n * 10) / 10) + ' kg';
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

/* ---------------- stav ---------------- */
let S, ui = {screen: 'map', shop: 'ships', work: 'craft', sel: null, fleet: null, filter: null, shipRole:'cargo', ready: false};
let menuIdleTimer=null,menuStarFrame=0,menuStars=[],menuStarW=0,menuStarH=0,menuStarTime=0;

function hideMainMenu(){
  const menu=$('#mainMenu');if(menu)menu.hidden=true;
  document.body.classList.remove('menu-idle');clearTimeout(menuIdleTimer);menuIdleTimer=null;
}
function resetMainMenuIdle(){
  if($('#mainMenu')?.hidden)return;
  document.body.classList.remove('menu-idle');clearTimeout(menuIdleTimer);
  menuIdleTimer=setTimeout(()=>document.body.classList.add('menu-idle'),10000);
}
function drawMenuStars(now){
  if($('#mainMenu')?.hidden){menuStarFrame=0;menuStarTime=0;return;}
  const canvas=$('#menuStars');if(!canvas){menuStarFrame=0;return;}
  const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(!width||!height){menuStarFrame=requestAnimationFrame(drawMenuStars);return;}
  const count=Math.min(170,Math.max(55,Math.floor(width*height/9500)));
  if(width!==menuStarW||height!==menuStarH){
    menuStarW=width;menuStarH=height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    menuStars=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,size:.45+Math.random()*1.35,
      speed:.45+Math.random()*2.2,drift:-.35+Math.random()*.7,tail:3+Math.random()*11,phase:Math.random()*6.28,twinkle:.5+Math.random()*1.5}));
  }
  const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#030509';ctx.fillRect(0,0,width,height);
  const dt=menuStarTime?Math.min(3,(now-menuStarTime)/16.67):1;menuStarTime=now;
  for(const s of menuStars){
    s.y+=s.speed*dt;s.x+=s.drift*dt;
    if(s.y>height+s.tail||s.x<-5||s.x>width+5){s.y=-s.tail;s.x=Math.random()*width;}
    const alpha=.42+.48*(.5+.5*Math.sin(now*.001*s.twinkle+s.phase));
    ctx.strokeStyle=`rgba(255,255,255,${alpha*.56})`;ctx.lineWidth=s.size*.75;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.drift*2,s.y-s.tail);ctx.stroke();
    ctx.fillStyle=`rgba(255,255,255,${alpha})`;ctx.fillRect(s.x-s.size/2,s.y-s.size/2,s.size,s.size);
  }
  menuStarFrame=requestAnimationFrame(drawMenuStars);
}
function showMainMenu(){
  if(S&&activeSaveId)save();S=null;activeSaveId=null;ui.screen='main';
  $('#nav').style.display='none';$('#gearButton').hidden=true;$('#view').innerHTML='';
  $('#mainMenu').hidden=false;resetMainMenuIdle();menuStarTime=0;
  if(!menuStarFrame)menuStarFrame=requestAnimationFrame(drawMenuStars);
}
function openMainSettings(){
  hideMainMenu();ui.screen='settings';$('#nav').style.display='none';$('#gearButton').hidden=true;render();$('#view').scrollTop=0;
}
function exitGame(){
  try{window.close();}catch(e){}
  setTimeout(()=>{if(!document.hidden){showMainMenu();toast('Zavři kartu nebo okno pro ukončení hry.','bad');}},300);
}

function newShip(mk, id, role='cargo') {
  const s = {id, mk, role, hp: 0, shieldHp: 0, modules:{shield:null,cargo:null,weapon:null}, up: {eng: 0, cargo: 0, armor: 0, weap: 0}, appearance:{color:'#ff5a00',lights:true,ornament:'none'}, m: null};
  s.hp = stats(s).hullMax; s.shieldHp=stats(s).shieldMax; return s;
}
function newState() {
  const s = {v: 1, money: 1000, tokens: 5, inv: {iron: 40, stone: 30, food: 6}, ships: [], orders: [], usedCodes:[], nid: 4,
    printers: [{job: null}], pspd: 0, tech: {contracts: 0, fleetSpeed: 0, doubleOre: 0}, log: [], tip: true, stats: {delivered: 0, earned: 0, kills: 0, mined: 0}};
  s.ships.push(newShip(1,1,'cargo'),newShip(1,2,'defense'),newShip(1,3,'mining'));
  return s;
}
function load() {
  try { const t = localStorage.getItem(SAVE); if (t) { const o = JSON.parse(t); if (o && o.v === 1) return o; } } catch (e) {}
  return null;
}
function readSaveSlots() {
  try {
    const raw = localStorage.getItem(SAVES);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(x => x && x.id && x.state && x.state.v === 1).slice(0, MAX_SAVES) : [];
    }
  } catch (e) { return []; }
  const legacy = load();
  if (!legacy) return [];
  const migrated = [{id: 'legacy', name: 'Pozice 1', created: Date.now(), updated: Date.now(), state: legacy}];
  try { localStorage.setItem(SAVES, JSON.stringify(migrated)); } catch (e) {}
  return migrated;
}
function writeSaveSlots(slots) { try { localStorage.setItem(SAVES, JSON.stringify(slots.slice(0, MAX_SAVES))); } catch (e) {} }
function save() {
  if (!S || !activeSaveId) return;
  try {
    const slots = readSaveSlots(), slot = slots.find(x => x.id === activeSaveId);
    if (slot) { slot.state = S; slot.updated = Date.now(); writeSaveSlots(slots); }
    localStorage.setItem(SAVE, JSON.stringify(S));
  } catch (e) {}
}
function showSaveSlots() {
  if (S && activeSaveId) save();
  hideMainMenu();
  S = null; activeSaveId = null;
  $('#nav').style.display = 'none';
  $('#gearButton').hidden = true;
  const slots = readSaveSlots();
  let html = `<div class="hd"><div><h1>Uložené hry</h1><div class="sub">VYBER POZICI NEBO ZAČNI NOVOU HRU · MAX ${MAX_SAVES}</div></div><button class="btn sm ghost" data-act="mainMenu">← MENU</button></div>`;
  if (slots.length) {
    html += slots.map((slot, i) => `<div class="card save-slot"><div class="row sp"><div><h2>${slot.name || 'Pozice ' + (i + 1)}</h2><div class="sub">${money(slot.state.money || 0)} · ${slot.state.ships.length} lodí · uloženo ${new Date(slot.updated || slot.created || Date.now()).toLocaleString('cs-CZ')}</div></div><div class="btns"><button class="btn or sm" data-save-action="load" data-id="${slot.id}">Načíst</button><button class="btn ghost sm" data-save-action="delete" data-id="${slot.id}">Smazat</button></div></div></div>`).join('');
  } else {
    html += `<div class="card save-empty">Zatím nemáš žádnou uloženou hru. Vytvoř si pozici a tvůj postup se bude ukládat automaticky.</div>`;
  }
  html += `<div class="card save-new"><button class="btn or" data-save-action="new" ${slots.length >= MAX_SAVES ? 'disabled' : ''}>＋ Nová hra</button><p>${slots.length}/${MAX_SAVES} uložených pozic</p></div>`;
  $('#view').innerHTML = html;
}
function normalizeState() {
  S.usedCodes=Array.isArray(S.usedCodes)?S.usedCodes:[];
  const mig = o => { if (o && !o.items) { o.items = [{item: o.item, qty: o.qty}]; delete o.item; delete o.qty; } };
  S.orders.forEach(mig); S.ships.forEach(sh => {
    mig(sh.m); sh.role=sh.role||'cargo'; sh.modules=Object.assign({shield:null,cargo:null,weapon:null},sh.modules);
    sh.shieldHp=Number.isFinite(sh.shieldHp)?sh.shieldHp:0; sh.up=Object.assign({eng:0,cargo:0,armor:0,weap:0},sh.up);
    sh.appearance=Object.assign({color:'#ff5a00',lights:true,ornament:'none'},sh.appearance);
    if(!SHIP_PAINTS.some(x=>x[0]===sh.appearance.color))sh.appearance.color='#ff5a00';
    if(!['none','stripe','halo','antenna'].includes(sh.appearance.ornament))sh.appearance.ornament='none';
  });
  const motherShips=new Map();
  S.ships=S.ships.filter(sh=>{
    if(!isCapital(sh)) return true;
    const kept=motherShips.get(sh.mk);
    if(!kept){motherShips.set(sh.mk,sh);sh.role='cargo';return true;}
    for(const slot of ['shield','cargo','weapon']){
      const mod=sh.modules[slot]; if(!mod) continue;
      if(!kept.modules[slot]) kept.modules[slot]=mod; else invAdd(mod,1);
    }
    for(const k of Object.keys(kept.up)) kept.up[k]=Math.max(kept.up[k]||0,sh.up[k]||0);
    if(!kept.m&&sh.m) kept.m=sh.m; if(!kept.auto&&sh.auto) kept.auto=sh.auto;
    kept.hp=Math.max(kept.hp||0,sh.hp||0); kept.shieldHp=Math.max(kept.shieldHp||0,sh.shieldHp||0);
    return false;
  });
  for (const role of ['cargo','defense','mining']) if (!S.ships.some(sh=>sh.role===role||isCapital(sh))) S.ships.push(newShip(1,S.nid++,role));
  S.ships.forEach(sh=>{ sh.shieldHp=Math.min(sh.shieldHp,stats(sh).shieldMax); if(sh.shieldHp===0 && stats(sh).shieldMax>0) sh.shieldHp=stats(sh).shieldMax; });
  S.stats = Object.assign({delivered: 0, earned: 0, kills: 0, mined: 0}, S.stats);
  S.tech = Object.assign({contracts: 0, fleetSpeed: 0, doubleOre: 0}, S.tech);
  S.ships.forEach(sh => { const a = sh.auto; if (a && (sh.role !== 'mining'&&!isCapital(sh) || !autoRock(a.ore))) sh.auto = null; else if (a) { a.t = Number.isFinite(a.t) ? a.t : Date.now(); a.carry = Number(a.carry) || 0; a.tripEnd = Number(a.tripEnd) || 0; } });
}
function startSave(slot) {
  hideMainMenu();
  activeSaveId = slot.id; S = slot.state; normalizeState();
  ui.screen = 'map'; ui.sel = null; ui.fleet = null;
  $('#nav').style.display = ''; $('#gearButton').hidden = false;
  tickShips(); tickAuto(); tickPrint(); tickOrders(); render(); save();
}
function createSave() {
  const slots = readSaveSlots();
  if (slots.length >= MAX_SAVES) { toast('Můžeš mít nejvýše ' + MAX_SAVES + ' uložených her.', 'bad'); return; }
  const now = Date.now(), slot = {id: now.toString(36) + Math.random().toString(36).slice(2, 7), name: 'Pozice ' + (slots.length + 1), created: now, updated: now, state: newState()};
  slots.push(slot); writeSaveSlots(slots); startSave(slot);
}
function deleteSave(id) {
  if (!confirm('Opravdu smazat tuto uloženou pozici?')) return;
  writeSaveSlots(readSaveSlots().filter(x => x.id !== id)); showSaveSlots();
}

/* ---------------- pomocné herní funkce ---------------- */
function stats(s, role=s.role) {
  const b = shipConfig(s, role), u = s.up, mod=slot=>MODULES[s.modules?.[slot]]?.level||0, shield=mod('shield'), cargo=mod('cargo'), weapon=mod('weapon');
  return {mk: s.mk, name: b.n, capital:b.capital||null, appearance:s.appearance||{color:'#ff5a00',lights:true,ornament:'none'}, shieldMod:shield, cargoMod:cargo, spd: b.spd * (1 + .12 * u.eng) * (1 + .06 * (S?.tech?.fleetSpeed || 0)), fuel: b.fuel * (1 - .07 * u.eng),
    cap: Math.round(b.cap * (1 + .15 * u.cargo) * (1 + cargo*.18)), hullMax: Math.round(b.hull * (1 + .12 * u.armor)),
    shieldMax:shield*35, arm: b.arm + 2 * u.armor + shield*7, atk: b.atk * (1 + .15 * u.weap) * (1 + weapon*.13), mine: (1 + (b.mk - 1) * .4)*(1+weapon*.05), doubleOre: Math.min(.4, .08 * (S?.tech?.doubleOre || 0)), weaponMod: weapon};
}
// prodej lodí: 50 % ceny × stav trupu (60–100 %), polovina tokenů zpět
function shipSellValue(s) { const c = shipConfig(s), st = stats(s); return {money: Math.round(c.price * .5 * (.6 + .4 * Math.max(0, Math.min(1, s.hp / st.hullMax)))), tok: Math.floor(c.tok * .5)}; }
function shipSellBlock(s) {
  if (s.m) return s.m.escortOf ? 'Loď doprovází konvoj – nelze prodat' : 'Loď je na cestě – nelze prodat';
  if (s.auto) return 'Loď těží sama – nejdřív ji zastav';
  if (S.ships.filter(x => x.role === s.role).length <= 1) return 'Nemůžeš prodat poslední loď této role';
  return '';
}
function shipConfig(s, role=s.role) { const universal=SHIPS.some(b=>b.mk===s.mk&&b.capital); return SHIPS.find(b=>b.mk===s.mk && b.role===(universal?role:(s.role||'cargo'))) || SHIPS.find(b=>b.mk===s.mk && b.role==='cargo') || SHIPS[0]; }
const isCapital = s => SHIPS.some(b=>b.mk===s.mk&&b.capital);
const contractReward = o => Math.round(o.reward * (1 + .10 * (S?.tech?.contracts || 0)));
const shipName = s => isCapital(s) ? `${shipConfig(s).n.toUpperCase()} #${s.id}` : `Mk${s.mk} ${shipConfig(s).n.toUpperCase()} #${s.id}`;
const inv = id => S.inv[id] || 0;
function invAdd(id, n) { S.inv[id] = inv(id) + n; if (S.inv[id] <= 0) delete S.inv[id]; }
function hasAll(need, mul = 1) { return Object.keys(need).every(k => inv(k) >= need[k] * mul); }
function takeAll(need, mul = 1) { for (const k in need) invAdd(k, -need[k] * mul); }
const weightOf = (id, n) => ITEMS[id].w * n;
const itemsWeight = its => its.reduce((a, x) => a + weightOf(x.item, x.qty), 0);
const itemsHave = its => its.every(x => inv(x.item) >= x.qty);
const itemsText = its => its.map(x => `${x.qty}× ${ITEMS[x.item].n}`).join(', ');
function log(t) { S.log.unshift({t: Date.now(), x: t}); if (S.log.length > 30) S.log.length = 30; }

const travelMs = (p, st) => p.r * 18 / st.spd * 1000;
const fuelCost = (p, st) => Math.round(p.r * 2 * 14 * st.fuel);
const pEnc = p => Math.min(.8, p.d * .14);
const orderEncChance = o => o.hazardous ? .9 : pEnc(PLANETS[o.p]);
function enemyFor(d) {
  const tier = clamp(d - 1 + (Math.random() < .35 ? 1 : 0), 0, 4), e = ENEMIES[tier], k = rnd(.85, 1.2);
  return {tier, n: e.n, hp: e.hp * k, atk: e.atk * k, bounty: Math.round(e.bounty * k)};
}
function contractEnemyFor(d) {
  const e=enemyFor(d); return {...e,n:'Pirát kontraktových tras',hp:e.hp*2.4,atk:e.atk*1.7,bounty:Math.round(e.bounty*1.8)};
}
function simCombat(st, hp, en, shieldHp=0) {
  let e = en.hp, h = hp, sh=shieldHp, r = 0;
  while (e > 0 && h > 0 && r < 80) {
    e -= st.atk * rnd(.85, 1.15); if (e <= 0) break;
    let hit=Math.max(1, en.atk * rnd(.85, 1.15) - st.arm * .6); const absorbed=Math.min(sh,hit); sh-=absorbed; hit-=absorbed; h-=hit; r++;
  }
  return {win: e <= 0, hpLeft: Math.max(0, h),shieldLeft:Math.max(0,sh)};
}
function winChance(st, hp, d, shield=0, enemyFactory=enemyFor) {
  let w = 0; const n = 50;
  for (let i = 0; i < n; i++) if (simCombat(st, hp, enemyFactory(d),shield).win) w++;
  return w / n;
}

/* trh */
function noise(id, slot) {
  let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  h = Math.imul(h ^ slot, 2654435761); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return ((h >>> 0) % 1000) / 1000;
}
function mktMul(id) {
  const T = 90000, t = Date.now() / T, s = Math.floor(t), f = t - s;
  const a = noise(id, s), b = noise(id, s + 1), x = a + (b - a) * (f * f * (3 - 2 * f));
  return .8 + .4 * x;
}
const buyPrice = id => Math.max(1, Math.round(ITEMS[id].v * mktMul(id) * 1.2));
const sellPrice = id => Math.max(1, Math.round(ITEMS[id].v * mktMul(id) * .6));

/* tisk */
const printTime = (id, n) => (6 + 8 * Math.pow(ITEMS[id].r, 1.75)) * n * (n > 1 ? .9 : 1) * (1 - .1 * S.pspd) * 1000;
const printCost = (id, n) => Math.round(ITEMS[id].v * n * 1.6);
const pspdCost = () => 1500 * Math.pow(3, S.pspd);
const slotCost = () => 8 + (S.printers.length - 1) * 7;

/* upgrady */
const upMats = (kind, lvl) => Object.assign({}, UPG[kind].mats[lvl - 1], lvl === 5 ? {qcore: 1} : {});
const upMoney = (s, lvl) => Math.round(300 * lvl * lvl * (1 + s.mk * .6));

/* zakázky */
function genHazardContract() {
  const p=pick(PLANETS.filter(x=>x.d===5));
  const packs=[
    [{item:'iron',qty:100},{item:'gold',qty:50}],
    [{item:'titanium',qty:80},{item:'battery',qty:45}],
    [{item:'obsidian',qty:70},{item:'cable',qty:100}]
  ];
  const items=pick(packs).map(x=>({...x}));
  const value=items.reduce((sum,x)=>sum+x.qty*ITEMS[x.item].v,0);
  return {id:S.nid++,p:p.id,items,reward:Math.round(value*(2.5+rnd(0,.7))/5)*5,tok:ri(2,5),
    exp:Date.now()+rnd(45,75)*60000,hazardous:true,client:pick(['Vzdálené těžařské konsorcium','Nouzová kolonie','Kapitán Rhea','Svaz pohraničních stanic'])};
}
function genOrder(easy) {
  if(!easy&&Math.random()<.12)return genHazardContract();
  let p, lines = [];
  if (easy) { p = PLANETS[0]; lines = [{item: pick(['iron', 'stone']), qty: ri(12, 24)}]; }
  else {
    const w = PLANETS.map(x => 1 / (1 + x.r * .18)), tot = w.reduce((a, b) => a + b, 0);
    let r = Math.random() * tot, i = 0; while ((r -= w[i]) > 0 && i < w.length - 1) i++;
    p = PLANETS[i];
    const x = Math.random(), n = Math.min(p.wants.length, x < .5 ? 1 : x < .82 ? 2 : 3);
    const pool = p.wants.slice();
    for (let k = 0; k < n; k++) {
      const it = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], q = QTY[it];
      let qty = ri(q[0], q[1]); if (n > 1) qty = Math.max(q[0], Math.round(qty * .65));
      lines.push({item: it, qty});
    }
  }
  const mult = 1.4 + rnd(0, .55) + p.d * .07 + (lines.length - 1) * .06;
  const reward = Math.round(lines.reduce((a, l) => a + l.qty * ITEMS[l.item].v, 0) * mult / 5) * 5;
  let tok = 0;
  if (p.d >= 3 && Math.random() < .3) tok = 1;
  if (p.d >= 4 && Math.random() < .2) tok = 2;
  if (Math.random() < .04) tok = Math.max(tok, 1);
  return {id: S.nid++, p: p.id, items: lines, reward, tok, exp: Date.now() + rnd(7, 16) * 60000, hazardous:false};
}
function tickOrders() {
  const now = Date.now(); let ch = false;
  const n0 = S.orders.length;
  S.orders = S.orders.filter(o => o.exp > now);
  if (S.orders.length !== n0) ch = true;
  while (S.orders.length < 7) { S.orders.push(genOrder(S.stats.delivered === 0 && S.orders.length < 2)); ch = true; }
  return ch;
}

/* mise */
function dispatch(oid, sid, escortIds=[]) {
  const o = S.orders.find(x => x.id === oid), s = S.ships.find(x => x.id === sid);
  if (!o || !s || s.m || (s.role!=='cargo'&&!isCapital(s))) return;
  const escorts=escortIds.map(id=>S.ships.find(x=>x.id===id)).filter(x=>x&&x.id!==s.id&&(x.role==='defense'||isCapital(x))&&!x.m);
  const p = PLANETS[o.p], st = stats(s,'cargo');
  const miss = o.items.find(x => inv(x.item) < x.qty);
  if (miss) return toast('Nemáš dost: ' + ITEMS[miss.item].n, 'bad');
  if (itemsWeight(o.items) > st.cap) return toast('Loď to neunese', 'bad');
  if (s.hp < st.hullMax * .3) return toast('Loď je příliš poškozená – oprav ji', 'bad');
  const fuel = fuelCost(p, st);
  if (S.money < fuel) return toast('Nemáš na palivo ' + money(fuel), 'bad');
  sfx('dispatch'); S.money -= fuel; o.items.forEach(x => invAdd(x.item, -x.qty));
  const t = travelMs(p, st), now = Date.now();
  s.m = {p: o.p, role:'cargo', items: o.items, reward: contractReward(o), tok: o.tok, t0: now, tOut: now + t, tBack: now + t * 2, fuel, escortIds:escorts.map(x=>x.id),
    encOut: Math.random() < (o.hazardous ? 0.9 : pEnc(p)) ? (o.hazardous?contractEnemyFor(p.d):enemyFor(p.d)) : null,
    encBack: Math.random() < (o.hazardous ? 0.9 : pEnc(p)) ? (o.hazardous?contractEnemyFor(p.d):enemyFor(p.d)) : null, hazardous:!!o.hazardous, outDone: false};
  escorts.forEach(x=>{x.m={escortOf:s.id,role:'defense'};});
  S.orders = S.orders.filter(x => x.id !== oid);
  log(`<b>${shipName(s)}</b> vyrazila k ${p.n} (${itemsText(o.items)})${escorts.length?' s '+escorts.length+' obrannou lodí/loďmi':''}`);
  closeModal(); toast('Loď vyslána k ' + p.n+(escorts.length?' s doprovodem':''), 'ok'); render();
}
function convoyCombat(cargo,m,st,enemy) {
  const escorts=(m.escortIds||[]).map(id=>S.ships.find(x=>x.id===id)).filter(Boolean);
  const es=escorts.map(x=>stats(x,'defense'));
  const total={atk:st.atk+es.reduce((a,x)=>a+x.atk*.75,0),arm:st.arm+es.reduce((a,x)=>a+x.arm*.35,0)};
  let hp=cargo.hp+escorts.reduce((a,x)=>a+x.hp,0), shield=(cargo.shieldHp||0)+escorts.reduce((a,x)=>a+(x.shieldHp||0),0);
  const r=simCombat(total,hp,enemy,shield), maxHp=st.hullMax+escorts.reduce((a,x,i)=>a+es[i].hullMax,0), maxShield=st.shieldMax+escorts.reduce((a,x,i)=>a+es[i].shieldMax,0);
  const hullLeft=Math.max(0,r.hpLeft), shieldLeft=Math.max(0,r.shieldLeft);
  // Damage first depletes escort ships, leaving the cargo ship protected.
  let left=hullLeft;
  for(let i=escorts.length-1;i>=0;i--){const x=escorts[i],cap=es[i].hullMax;x.hp=Math.min(cap,left);left-=x.hp;}
  cargo.hp=Math.min(st.hullMax,left);
  let sh=shieldLeft; for(let i=escorts.length-1;i>=0;i--){const x=escorts[i],cap=es[i].shieldMax;x.shieldHp=Math.min(cap,sh);sh-=x.shieldHp;}
  cargo.shieldHp=Math.min(st.shieldMax,sh);
  return {...r,hpLeft:cargo.hp,shieldLeft:cargo.shieldHp,crewDown:hullLeft<maxHp*.3};
}
function tickShips() {
  const now = Date.now(); let ch = false;
  for (const s of S.ships) {
    const m = s.m; if (!m || m.escortOf) continue; const st = stats(s,m.role||s.role), p = PLANETS[m.p];
    if (!m.outDone && now >= m.tOut) {
      m.outDone = true; ch = true; let lost = false;
      if (m.encOut) {
        const r = convoyCombat(s,m,st,m.encOut);
        if (r.win) { sfx('combatWin'); s.hp = Math.max(1, Math.round(r.hpLeft)); S.money += m.encOut.bounty; S.stats.kills++;
          log(`<b>${shipName(s)}</b> porazila: ${m.encOut.n} (+${money(m.encOut.bounty)})`); toast(`Souboj vyhrán: ${m.encOut.n} +${money(m.encOut.bounty)}`, 'ok'); }
        else { sfx('combatFail'); s.hp = Math.max(1, Math.ceil(st.hullMax * .1)); lost = true;
          log(`<b>${shipName(s)}</b> prohrála souboj (${m.encOut.n}) – náklad ztracen`); toast(`${shipName(s)}: napadena! Náklad ztracen`, 'bad'); }
      }
      if (!lost) {
        sfx('delivery');
        S.money += m.reward; S.tokens += m.tok; S.stats.delivered++; S.stats.earned += m.reward;
        log(`<b>${p.n}</b>: doručeno ${itemsText(m.items)} → +${money(m.reward)}${m.tok ? ' +' + m.tok + '◈' : ''}`);
        toast(`${p.n}: +${money(m.reward)}${m.tok ? ' +' + m.tok + ' ◈' : ''}`, 'ok');
      }
    }
    if (m.outDone && now >= m.tBack) {
      ch = true;
      if (m.encBack) {
        const r = convoyCombat(s,m,st,m.encBack);
        if (r.win) { s.hp = Math.max(1, Math.round(r.hpLeft)); S.money += m.encBack.bounty; S.stats.kills++;
          log(`<b>${shipName(s)}</b> cestou zpět porazila: ${m.encBack.n} (+${money(m.encBack.bounty)})`); }
        else { s.hp = Math.max(1, Math.ceil(st.hullMax * .1)); log(`<b>${shipName(s)}</b> byla cestou zpět těžce poškozena`); }
      }
      s.shieldHp=stats(s,m.role||s.role).shieldMax;
      for(const id of m.escortIds||[]){const e=S.ships.find(x=>x.id===id);if(e){e.m=null;e.shieldHp=stats(e).shieldMax;}}
      s.m = null; sfx('return'); toast(shipName(s) + ' je zpět v hangáru');
    }
  }
  return ch;
}
/* automatická těžba těžebních lodí */
const AUTO_EFF = .08, AUTO_OFFLINE_MAX = 12 * 3600 * 1000; // výkon oproti ručnímu laseru; max. započtený čas offline
const autoRock = id => ROCKS.find(r => r.id === id);
const autoRate = (st, id) => { const r = autoRock(id); return 60 * 22 * st.mine * r.k / (3 * r.hard) * AUTO_EFF * (1 + (st.doubleOre || 0)); }; // ks / min
const autoTripMs = st => 15000 / st.spd;
const autoCapUnits = (st, id) => Math.max(1, Math.floor(st.cap / ITEMS[id].w));
function updateAuto(s, now) {
  const a = s.auto; if (!a) return 0;
  const st = stats(s,'mining'), rate = autoRate(st, a.ore) / 60000, capU = autoCapUnits(st, a.ore), trip = autoTripMs(st);
  let t = Math.max(a.t, now - AUTO_OFFLINE_MAX), got = 0, guard = 0;
  while (t < now && guard++ < 4000) {
    if (a.tripEnd) { if (now >= a.tripEnd) { t = Math.max(t, a.tripEnd); a.tripEnd = 0; } else break; }
    else {
      const tFill = (capU - a.carry) / rate;
      if (t + tFill <= now) { t += tFill; invAdd(a.ore, capU); S.stats.mined += capU; got += capU; a.carry = 0; a.tripEnd = t + trip; }
      else { a.carry += rate * (now - t); t = now; }
    }
  }
  a.t = now; a.total = (a.total || 0) + got;
  return got;
}
function tickAuto() {
  const now = Date.now(); let ch = false;
  for (const s of S.ships) if (s.auto) {
    const n = updateAuto(s, now);
    if (n > 0) { ch = true; const nm = ITEMS[s.auto.ore].n; log(`<b>${shipName(s)}</b> vyložila ${n}× ${nm}`); toast(`${shipName(s)}: vyloženo ${n}× ${nm}`, 'ok'); sfx('collect'); }
  }
  return ch;
}
function tickPrint() {
  let ch = false; const now = Date.now();
  for (const pr of S.printers) if (pr.job && now >= pr.job.t1) {
    invAdd(pr.job.item, pr.job.qty); sfx('complete'); toast(`Vytištěno: ${pr.job.qty}× ${ITEMS[pr.job.item].n}`, 'ok');
    log(`3D tisk dokončen: <b>${pr.job.qty}× ${ITEMS[pr.job.item].n}</b>`); pr.job = null; ch = true;
  }
  return ch;
}

/* ---------------- UI základy ---------------- */
const icon = (id, sm) => { const it = ITEMS[id]; return `<div class="ic${sm ? ' sm' : ''}" style="color:${it.c};border-color:${it.c}">${it.k}</div>`; };
const dng = d => `<span class="dng">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= d ? 'on' : ''}"></i>`).join('')}</span>`;
function toast(t, cls) {
  const e = document.createElement('div'); e.className = 'toast ' + (cls || ''); e.textContent = t;
  $('#toasts').appendChild(e); setTimeout(() => e.remove(), 3200);
  while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove();
}
function openModal(html) { const m = $('#modal'); m.innerHTML = `<div class="sheet">${html}</div>`; m.hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
function needHtml(need, mul = 1) {
  return `<div class="need">${Object.keys(need).map(k => { const n = need[k] * mul, ok = inv(k) >= n;
    return `<span class="${ok ? 'ok' : 'bad'}">${ITEMS[k].n} ${inv(k)}/${n}</span>`; }).join('')}</div>`;
}
function moduleSlotHtml(s,slot) {
  const installed=s.modules?.[slot], options=Object.keys(MODULES).filter(id=>MODULES[id].slot===slot && (inv(id)>0 || id===installed));
  const title={shield:'Štít',cargo:'Nákladní prostor',weapon:'Zbraň'}[slot];
  return `<div class="module-slot"><div class="module-slot-title"><span class="module-dot">${installed?'●':'○'}</span><b>${title}</b><span class="module-current">${installed?ITEMS[installed].n:'PRÁZDNÝ SLOT'}</span></div>
    <details class="module-picker"><summary><span>${installed?'Změnit modul':'Vybrat modul'}</span><span class="picker-arrow">▾</span></summary>
      <div class="module-options">${options.length?options.map(id=>`<button class="module-option ${id===installed?'equipped':''}" data-act="moduleEquip" data-id="${s.id}" data-slot="${slot}" data-module="${id}"><span class="module-option-name">${ITEMS[id].n}</span><span class="module-option-count">MÁŠ ${inv(id)}${id===installed?' · NASAZENO':''}</span></button>`).join(''):'<div class="module-empty">Nemáš vyrobené moduly tohoto typu.</div>'}
      ${installed?`<button class="module-option module-remove" data-act="moduleEquip" data-id="${s.id}" data-slot="${slot}" data-module="">Odebrat modul</button>`:''}</div>
    </details></div>`;
}
const SHIP_PAINTS=[['#ff5a00','Oranžová'],['#22d3ee','Azurová'],['#4d8dff','Modrá'],['#a45cff','Fialová'],['#ff4fa3','Růžová'],['#7dff8a','Zelená'],['#ffd400','Žlutá'],['#ffffff','Bílá']];
function appearanceHtml(s){const a=s.appearance||{color:'#ff5a00',lights:true,ornament:'none'};const ornaments=[['none','Bez ozdoby'],['stripe','Pruh'],['halo','Prstenec'],['antenna','Anténa']];
  return `<div class="ship-appearance"><div class="module-slot-title"><b>Vzhled lodi</b><span class="module-current">ULOŽÍ SE AUTOMATICKY</span></div>
    <div class="appearance-line"><span class="mut">BARVA</span><div class="ship-paints">${SHIP_PAINTS.map(([c,n])=>`<button class="swatch ${a.color===c?'on':''}" style="background:${c}" title="${n}" aria-label="${n}" data-act="shipStyle" data-id="${s.id}" data-key="color" data-value="${c}"></button>`).join('')}</div></div>
    <div class="appearance-line"><span class="mut">SVĚTLA</span><button class="btn sm ${a.lights?'or':'ghost'}" data-act="shipStyle" data-id="${s.id}" data-key="lights" data-value="${!a.lights}">${a.lights?'Zapnuta':'Vypnuta'}</button></div>
    <div class="appearance-line"><span class="mut">OZDOBY</span><div class="btns">${ornaments.map(([id,n])=>`<button class="btn sm ${a.ornament===id?'or':'ghost'}" data-act="shipStyle" data-id="${s.id}" data-key="ornament" data-value="${id}">${n}</button>`).join('')}</div></div></div>`;
}

/* ---------------- obrazovky ---------------- */
const SCREENS = {};

const ACCENTS = [['#ff5a00', 'Oranžová (výchozí)'], ['#ff3d3d', 'Červená'], ['#ffd400', 'Žlutá'], ['#7dff8a', 'Zelená'], ['#22d3ee', 'Azurová'], ['#4d8dff', 'Modrá'], ['#a45cff', 'Fialová'], ['#ff4fa3', 'Růžová'], ['#ffffff', 'Bílá']];
SCREENS.settings = v => {
  const soundOn = window.SPACECO_SFX ? window.SPACECO_SFX.enabled : true;
  v.innerHTML = `<div class="hd"><div><h1>Nastavení</h1><div class="sub">ZVUK, POSTUP A TAJNÉ KÓDY</div></div>${S?'':'<button class="btn sm ghost" data-act="mainMenu">← MENU</button>'}</div>
    <div class="card settings-card"><div class="row sp"><div><h2>Zvukové efekty</h2><p>Zapni nebo vypni herní zvuky. Volba se uloží.</p></div>
    <button class="btn ${soundOn ? 'or' : 'ghost'}" data-act="sfxToggle">${soundOn ? 'SFX zapnuto' : 'SFX vypnuto'}</button></div></div>
    <div class="card settings-card"><h2>Vzhled hry</h2><p>Vyber tmavý nebo světlý režim. Volba zůstane uložená i po zavření hry.</p>
    <div class="theme-options"><button class="btn ${SPACECO_THEME.mode==='dark'?'or':'ghost'}" data-act="themeMode" data-mode="dark" aria-pressed="${SPACECO_THEME.mode==='dark'}">☾ Tmavý</button>
    <button class="btn ${SPACECO_THEME.mode==='light'?'or':'ghost'}" data-act="themeMode" data-mode="light" aria-pressed="${SPACECO_THEME.mode==='light'}">☀ Světlý</button></div></div>
    <div class="card settings-card"><h2>Barva rozhraní</h2><p>Výchozí je oranžová. Vyber si vlastní barvu nebo zvol libovolnou přes paletu.</p>
    <div class="swatches">${ACCENTS.map(([c, n]) => `<button class="swatch ${SPACECO_THEME.accent === c ? 'on' : ''}" style="background:${c}" title="${n}" aria-label="${n}" data-act="accent" data-c="${c}"></button>`).join('')}
    <input type="color" id="accentPick" class="swatch-custom ${ACCENTS.some(a => a[0] === SPACECO_THEME.accent) ? '' : 'on'}" value="${SPACECO_THEME.accent}" title="Vlastní barva" aria-label="Vlastní barva"></div></div>
    <div class="card settings-card changelog-card"><div class="row sp"><div><h2>Changelog</h2><p>Poslední novinky a změny ve hře.</p></div><span class="tag">NOVINKY</span></div>
    <div class="changelog-list">
      <div class="changelog-entry"><span class="changelog-label">SUROVINY</span><div><b>Nové minerály a výrobky</b><p>Přibyly nové těžitelné suroviny a recepty do dílny. Některé využiješ také na moduly a zakázky.</p></div></div>
      <div class="changelog-entry"><span class="changelog-label">VZHLED</span><div><b>Tmavý a světlý režim</b><p>Vzhled si můžeš přepnout v nastavení. Volba se ukládá.</p></div></div>
      <div class="changelog-entry"><span class="changelog-label">BONUSY</span><div><b>Jednorázové odměny</b><p>Nové bonusy přidávají rozdílné částky peněz a suroviny.</p></div></div>
      <div class="changelog-entry"><span class="changelog-label">KONTRAKTY</span><div><b>Nebezpečné zakázky</b><p>Velké dodávky na vzdálené planety mohou přilákat silnější piráty. Obranný doprovod se hodí.</p></div></div>
      <div class="changelog-entry"><span class="changelog-label">FLOTILA</span><div><b>Nákladní, obranné a těžební lodě</b><p>Vyráběj deset úrovní štítů, nákladních prostorů a zbraní a vybavuj jimi lodě.</p></div></div>
      <div class="changelog-entry"><span class="changelog-label">ULOŽENÍ</span><div><b>Až osm pozic</b><p>Vytvoř si více uložených her a mezi nimi přepínej v nastavení.</p></div></div>
    </div></div>
    <div class="card settings-card"><div class="row sp"><div><h2>Uložené pozice</h2><p>Vytvoř a načti až osm různých herních pozic.</p></div>
    <button class="btn ghost" data-act="saveMenu">Zobrazit pozice</button></div></div>
    <div class="card settings-card"><div class="row sp"><div><h2>Smazat postup</h2><p>Smaže všechny uložené pozice. Tuto akci nelze vrátit.</p></div>
    <button class="btn ghost" data-act="reset">Smazat postup</button></div></div>
    <div class="card settings-card"><h2>Tajný kód</h2><p>Kód můžeš použít opakovaně. Odměna se přidá do hry hned po zadání.</p>
    <div class="code-entry"><input id="secretCode" type="text" maxlength="64" placeholder="Zadej tajný kód" autocomplete="off" autocapitalize="off" spellcheck="false">
    <button class="btn or" data-act="redeemCode">Použít</button></div>
</div>`;
};

SCREENS.map = v => {
  const p = ui.sel != null ? PLANETS[ui.sel] : null;
  let h = `<div class="hd"><div><h1>Sluneční<br>soustava</h1><div class="sub">${PLANETS.length} OBYDLENÝCH PLANET · ZÁKLADNA SPACE.CO</div></div><span class="tag">LIVE</span></div>`;
  if (S.tip) h += `<div class="card"><div class="row sp"><h2>Jak začít</h2><button class="btn sm ghost" data-act="tipOff">OK</button></div>
    <div class="log" style="margin-top:6px"><div>1 · <b>TĚŽBA</b> – vyleť, joystickem lítej a laserem těž rudy.</div>
    <div>2 · <b>ZAKÁZKY</b> – přijmi objednávku od NPC a vyšli loď s nákladem.</div>
    <div>3 · <b>DÍLNA</b> – craftuj věci nebo je vytiskni na 3D tiskárně.</div>
    <div>4 · <b>OBCHOD</b> – kupuj lepší lodě Mk1–Mk10 a upgrady.</div></div></div>`;
  h += `<div id="mapwrap"><canvas id="mapc"></canvas><i class="cross" style="left:6px;top:6px"></i><i class="cross" style="right:6px;top:6px"></i><i class="cross" style="left:6px;bottom:6px"></i><i class="cross" style="right:6px;bottom:6px"></i></div>`;
  if (p) {
    const nOrd = S.orders.filter(o => o.p === p.id).length, best = S.ships.map(stats).sort((a, b) => b.spd - a.spd)[0];
    h += `<div class="card sel" style="margin-top:10px"><div class="row sp"><div><h2>${p.n}</h2><div class="sub">${p.sp.toUpperCase()}${p.sp === 'Člověk' ? '' : ' · MIMOZEMŠŤANÉ'}</div></div>
      <div style="text-align:right"><div class="mut" style="font-size:9px;letter-spacing:.12em">NEBEZPEČÍ</div>${dng(p.d)}</div></div>
      <div class="row sp" style="margin-top:8px;font-size:11px"><span class="mut">VZDÁLENOST <b style="color:var(--fg)">${p.r.toFixed(1)} AU</b></span><span class="mut">LET <b style="color:var(--fg)">${mmss(travelMs(p, best))}</b></span><span class="mut">ZAKÁZKY <b class="or">${nOrd}</b></span></div>
      <div class="mut" style="font-size:10px;margin-top:6px">POPTÁVKA: ${p.wants.map(w => ITEMS[w].n).join(', ')}</div>
      <div class="btns" style="margin-top:8px"><button class="btn or sm" data-act="filterPlanet" data-id="${p.id}">Zakázky pro tuto planetu</button></div></div>`;
  } else h += `<div class="sub" style="margin:8px 0 0;text-align:center">DOTKNI SE PLANETY PRO DETAIL</div>`;
  h += `<div class="sec">Flotila</div>`;
  for (const s of S.ships) {
    const st = stats(s); let status, bar = '';
    if (s.m) { const mission=s.m.escortOf?S.ships.find(x=>x.id===s.m.escortOf)?.m:s.m;
      if(s.m.escortOf) status=`<span class="or">DOPROVÁZÍ NÁKLADNÍ LOĎ #${s.m.escortOf}</span>`;
      else if(mission) {const p2=PLANETS[mission.p];
      if (!mission.outDone) { status = `<span class="or">→ ${p2.n}</span> <span class="mut">dorazí za</span> <span data-cd="${mission.tOut}" class="mono"></span>`; bar = `<div class="bar" style="margin-top:6px"><i data-pr="${mission.t0},${mission.tOut}"></i></div>`; }
      else { status = `<span class="or">← návrat</span> <span class="mut">za</span> <span data-cd="${mission.tBack}" class="mono"></span>`; bar = `<div class="bar w" style="margin-top:6px"><i data-pr="${mission.tOut},${mission.tBack}"></i></div>`; } }
    } else status = s.auto ? `<span class="or">AUTO TĚŽBA · ${ITEMS[s.auto.ore].n}</span>` : `<span class="ok">V HANGÁRU</span>`;
    const hpPct = s.hp / st.hullMax * 100, dmg = st.hullMax - s.hp;
    h += `<div class="card ${s.m ? '' : 'dim'}"><div class="row sp"><div class="grow"><div class="big">${shipName(s)}</div><div style="font-size:11px;margin-top:3px">${status}</div></div>
      ${dmg > 0 && !s.m ? `<button class="btn sm or" data-act="repair" data-id="${s.id}">Opravit ${money(Math.ceil(dmg * 1.5))}</button>` : ''}</div>${bar}
      <div class="row sp" style="margin-top:6px;font-size:10px"><span class="mut">TRUP</span><div class="bar grow" style="${hpPct < 35 ? '' : ''}"><i style="width:${hpPct}%;background:${hpPct < 35 ? 'var(--bad)' : '#fff'}"></i></div><span class="mono">${Math.round(s.hp)}/${st.hullMax}</span></div></div>`;
  }
  h += `<div class="sec">Záznamy</div><div class="log">${S.log.slice(0, 8).map(l => `<div>${l.x}</div>`).join('') || '<div class="mut">Žádné záznamy.</div>'}</div>`;
  v.innerHTML = h;
};

SCREENS.orders = v => {
  const now = Date.now();
  let list = S.orders.slice();
  if (ui.filter != null) list = list.filter(o => o.p === ui.filter);
  const can = o => itemsHave(o.items);
  list.sort((a, b) => (can(b) - can(a)) || (PLANETS[a.p].r - PLANETS[b.p].r));
  let h = `<div class="hd"><div><h1>Objednávky</h1><div class="sub">BĚŽNÉ OBJEDNÁVKY · NEBEZPEČNÉ KONTRAKTY</div></div><span class="tag">${S.orders.length}</span></div>`;
  if (ui.filter != null) h += `<div class="row" style="margin-bottom:10px"><span class="tag w">PLANETA: ${PLANETS[ui.filter].n}</span><button class="btn sm ghost" data-act="filterPlanet" data-id="">Zrušit filtr ✕</button></div>`;
  if (!list.length) h += `<div class="empty">Pro tuto planetu teď nejsou žádné zakázky.<br>Nové přibývají průběžně.</div>`;
  for (const o of list) {
    const p = PLANETS[o.p], ok = can(o), w = itemsWeight(o.items);
    h += `<div class="card ${ok ? '' : 'dim'}">${o.hazardous?`<div class="row sp" style="margin-bottom:8px"><span class="tag r">NEBEZPEČNÝ KONTRAKT</span><span class="mut" style="font-size:9px">${o.client||'Vzdálený zadavatel'}</span></div>`:''}<div class="row sp" style="align-items:flex-start"><div class="grow">${o.items.map(x => orderItemHtml(x, o.id)).join('')}</div>
      <div class="big or" style="text-align:right;padding-left:8px">${money(contractReward(o))}${o.tok ? `<div style="font-size:12px">+${o.tok}◈</div>` : ''}</div></div>
      <div class="row sp" style="font-size:10px;margin-top:2px"><span class="mut">${p.n} · ${p.sp.toUpperCase()}</span>${dng(p.d)}</div>
      <div class="row sp" style="margin-top:8px"><div style="font-size:10px"><span class="mut">${o.items.length > 1 ? o.items.length + ' DRUHY · ' : ''}${kg(w)} · vyprší </span><span class="mono" data-cd="${o.exp}"></span></div>
      <button class="btn sm ${ok ? 'or' : 'off'}" data-act="orderGo" data-id="${o.id}">${ok ? 'Přijmout' : 'Chybí zboží'}</button></div></div>`;
  }
  v.innerHTML = h;
};

function craftOrderItem(oid, itemId, batches) {
  const order = S.orders.find(x => x.id === oid), recipe = RECIPES[itemId];
  if (!order || !recipe || !Number.isInteger(batches) || batches < 1 || !hasAll(recipe.in, batches)) return;
  takeAll(recipe.in, batches);
  invAdd(itemId, recipe.out * batches);
  save(); sfx('craft');
  toast(`Vyrobeno ${recipe.out * batches}× ${ITEMS[itemId].n}`, 'ok');
  render(); orderModal(oid);
}
function orderItemHtml(x, oid) {
  const have = inv(x.item), missing = Math.max(0, x.qty - have), recipe = RECIPES[x.item];
  let craftButton = '';
  if (!recipe) {
    craftButton = '<button class="btn sm off" type="button" disabled title="Tuto surovinu nelze vyrobit">Vyrobit</button>';
  } else if (missing <= 0) {
    craftButton = '<button class="btn sm off" type="button" disabled title="Potřebné množství už máš">Vyrobit</button>';
  } else {
    const batches = Math.ceil(missing / recipe.out);
    if (hasAll(recipe.in, batches)) craftButton = `<button class="btn sm or" data-act="craftOrderItem" data-o="${oid}" data-id="${x.item}" data-n="${batches}">Vyrobit ${recipe.out * batches}×</button>`;
    else craftButton = '<button class="btn sm off" type="button" disabled title="Chybí suroviny na výrobu">Vyrobit</button>';
  }
  return `<div class="order-item">${icon(x.item, true)}<div class="grow"><div>${x.qty}× ${ITEMS[x.item].n.toUpperCase()}</div><div class="sub">Máš ${have} / ${x.qty}</div></div>${craftButton}</div>`;
}
function orderModal(oid) {
  const o = S.orders.find(x => x.id === oid); if (!o) return;
  const p = PLANETS[o.p], w = itemsWeight(o.items);
  let h = `<div class="row sp"><h1>Vyber loď</h1><button class="btn sm ghost" data-act="close">✕</button></div>
    <div class="card">${o.hazardous?`<div class="tag r" style="margin-bottom:7px">NEBEZPEČNÝ KONTRAKT</div><div class="bad" style="font-size:10px;line-height:1.6;margin-bottom:8px">90 % šance na přepadení při každém letu. Čekají tě silnější piráti; obranný doprovod důrazně doporučujeme.</div>`:''}<div class="big">→ ${p.n}</div>${o.items.map(x => orderItemHtml(x, o.id)).join("")}<div class="sub">${kg(w)} · odměna ${money(contractReward(o))}${o.tok?` · +${o.tok} tokenů`:''} · nebezpečí ${dng(p.d)}</div></div>`;
  const idle = S.ships.filter(s => (s.role==='cargo'||isCapital(s))&&!s.m);
  const escortShips=S.ships.filter(s=>(s.role==='defense'||isCapital(s))&&!s.m);
  if (!idle.length) h += `<div class="empty">Nemáš volnou nákladní loď.</div>`;
  if(escortShips.length) h+=`<div class="sec">Obranný doprovod (nepovinný)</div><div class="card escort-list">${escortShips.map(x=>`<label><input type="checkbox" data-escort value="${x.id}"> ${shipName(x)} · útok ${stats(x,'defense').atk.toFixed(0)} · štít ${Math.round(x.shieldHp||0)}/${stats(x,'defense').shieldMax}</label>`).join('')}</div>`;
  for (const s of idle) {
    const st = stats(s,'cargo'), t = travelMs(p, st) * 2, fuel = fuelCost(p, st);
    const fits = w <= st.cap, hpOk = s.hp >= st.hullMax * .3, fOk = S.money >= fuel;
    const availableEscorts=escortShips.filter(x=>x.id!==s.id),escortPower=availableEscorts.reduce((a,x)=>a+stats(x,'defense').atk*.75,0),encounter=orderEncChance(o),factory=o.hazardous?contractEnemyFor:enemyFor;
    let chance = 1; if (encounter > 0) chance = 1 - encounter * (1 - winChance({...st,atk:st.atk+escortPower,arm:st.arm+availableEscorts.reduce((a,x)=>a+stats(x,'defense').arm*.35,0)}, s.hp+availableEscorts.reduce((a,x)=>a+x.hp,0), p.d,(s.shieldHp||0)+availableEscorts.reduce((a,x)=>a+(x.shieldHp||0),0),factory));
    const col = chance > .85 ? 'ok' : chance > .55 ? 'or' : 'bad';
    const good = fits && hpOk && fOk;
    h += `<div class="card ${good ? '' : 'dim'}"><div class="row sp"><div class="big">${shipName(s)}</div><button class="btn sm ${good ? 'or' : 'off'}" data-act="dispatch" data-o="${o.id}" data-s="${s.id}">Vyslat</button></div>
      <div class="row sp" style="margin-top:6px;font-size:10px;flex-wrap:wrap"><span class="${fits ? 'mut' : 'bad'}">NOSNOST ${st.cap} kg</span><span class="mut">OKRUH <b style="color:var(--fg)">${mmss(t)}</b></span><span class="${fOk ? 'mut' : 'bad'}">PALIVO ${money(fuel)}</span>
      <span class="${col}">DORUČENÍ ${Math.round(chance * 100)} %</span></div>${!hpOk ? '<div class="bad" style="font-size:10px;margin-top:4px">Trup pod 30 % – nejdřív oprav.</div>' : ''}</div>`;
  }
  openModal(h);
}

SCREENS.mine = v => {
  let h = `<div class="hd"><div><h1>Těžba</h1><div class="sub">VOLNÝ LET · JOYSTICK + LASER</div></div><span class="tag">RUDY</span></div>
    <div class="card dim"><div class="log"><div><b>Levý palec</b> – joystick, loď se řídí táhnutím.</div><div><b>TĚŽIT</b> – drž u asteroidu (laser míří na nejbližší).</div>
    <div>Rudy: ${Object.keys(ITEMS).filter(k => ITEMS[k].t === 'ruda').map(k => `<span style="color:${ITEMS[k].c}">${ITEMS[k].n}</span>`).join(' · ')}</div>
    <div>Platina, diamant, uran, hélium-3 a hlavně <b>ropadium</b> jsou vzácné – hledej je na radaru. Ropadium má šanci dát token ◈.</div></div></div><div class="sec">Vyber loď</div>`;
  const miners = S.ships.filter(s => (s.role === 'mining'||isCapital(s)) && !s.m);
  if (!miners.length) h += `<div class="empty">Nemáš žádnou volnou těžební loď.</div>`;
  const now = Date.now();
  for (const s of miners) {
    const st = stats(s,'mining');
    if (s.auto) {
      updateAuto(s, now);
      const a = s.auto, it = ITEMS[a.ore], capU = autoCapUnits(st, a.ore), rate = autoRate(st, a.ore), trip = a.tripEnd > 0;
      h += `<div class="card sel"><div class="row">${icon(a.ore)}<div class="grow"><div class="row sp"><div class="big">${shipName(s)}</div><span class="tag">AUTO</span></div>
        <div class="sub">${trip ? 'VOZÍ NÁKLAD NA ZÁKLADNU' : 'TĚŽÍ'} · ${it.n.toUpperCase()} · ${rate.toFixed(1)} ks/min</div></div></div>
        <div class="bar" style="margin:8px 0"><i style="width:${trip ? 100 : Math.min(100, a.carry / capU * 100)}%${trip ? ';background:var(--highlight)' : ''}"></i></div>
        <div class="row sp"><span class="mut" style="font-size:10px">${trip ? 'zpět za ' : 'v nákladu '}${trip ? `<span class="mono" data-cd="${a.tripEnd}"></span>` : `${Math.floor(a.carry)} / ${capU} ks`} · celkem vytěženo ${a.total || 0} ks</span>
        <button class="btn sm ghost" data-act="autoStop" data-id="${s.id}">Zastavit</button></div></div>`;
    } else {
      h += `<div class="card"><div class="row sp"><div><div class="big">${shipName(s)}</div><div class="sub">NOSNOST ${st.cap} kg · RYCHLOST ×${st.spd.toFixed(2)} · LASER ×${st.mine.toFixed(1)}</div></div></div>
        <div class="btns" style="margin-top:8px"><button class="btn or" data-act="mineGo" data-id="${s.id}">Vyletět ▸</button><button class="btn" data-act="autoOpen" data-id="${s.id}">Auto těžba</button></div></div>`;
    }
  }
  h += `<div class="sub" style="margin-top:6px">AUTO TĚŽBA: loď těží vybranou rudu sama, plný náklad sama odveze na základnu a pokračuje – i když je hra zavřená (max. 12 h). Jen těžební lodě.</div>`;
  v.innerHTML = h;
};

SCREENS.ships = v => {
  const labels={cargo:'Nákladní lodě',defense:'Obranné lodě',mining:'Těžební lodě'};
  let h=`<div class="hd"><div><h1>Lodě</h1><div class="sub">FLOTILA · SLOTY · MODULY</div></div><span class="tag">17 MK · 3 ROLE</span></div>`;
  for(const role of ['cargo','defense','mining']){
    const list=S.ships.filter(s=>s.role===role&&!isCapital(s));h+=`<div class="sec">${labels[role]} · ${list.length}</div>`;
    for(const s of list){const st=stats(s),slots=shipConfig(s).slots;
      h+=`<div class="card"><div class="row sp"><div><div class="big">${shipName(s)}</div><div class="sub">${s.m?(s.m.escortOf?'DOPROVOD':'NA CESTĚ'):s.auto?'AUTO TĚŽBA':'V HANGÁRU'} · TRUP ${Math.round(s.hp)}/${st.hullMax} · RYCHLOST ×${st.spd.toFixed(2)}</div></div><span class="tag">${isCapital(s)?'MATEŘSKÁ · VŠECHNY ROLE':shipConfig(s).roleName}</span></div>
        ${isCapital(s)?'<div class="sub" style="margin-top:5px">Jedna loď pro přepravu na zakázky, obranný doprovod i těžbu. Každý úkol ji dočasně přepne do příslušné role.</div>':''}
        <div class="sub" style="margin-top:6px">${isCapital(s)?`PŘEPRAVA ${stats(s,'cargo').cap} kg · OBRANA ÚTOK ${stats(s,'defense').atk.toFixed(0)} · TĚŽBA ${stats(s,'mining').cap} kg · LASER ×${stats(s,'mining').mine.toFixed(1)} · ŠTÍT ${Math.round(s.shieldHp||0)}/${stats(s,'defense').shieldMax}`:role==='cargo'?`NÁKLAD ${st.cap} kg · ŠTÍT ${Math.round(s.shieldHp||0)}/${st.shieldMax}`:role==='defense'?`ÚTOK ${st.atk.toFixed(0)} · ŠTÍT ${Math.round(s.shieldHp||0)}/${st.shieldMax}`:`NÁKLAD ${st.cap} kg · LASER ×${st.mine.toFixed(1)}`}</div>
        ${slots.map(slot=>moduleSlotHtml(s,slot)).join('')}
        ${appearanceHtml(s)}
        <div class="row sp" style="margin-top:8px"><span class="mut" style="font-size:10px">VÝKUPNÍ CENA</span><button class="btn sm ghost" data-act="sellShip" data-id="${s.id}">Prodat · ${money(shipSellValue(s).money)}${shipSellValue(s).tok ? ' + ' + shipSellValue(s).tok + ' ◈' : ''}</button></div></div>`;
    }
  }
  const mothers=S.ships.filter(isCapital);
  h+=`<div class="sec">Mateřské lodě · ${mothers.length}</div>`;
  if(!mothers.length) h+=`<div class="empty">Zatím nemáš mateřskou loď.</div>`;
  for(const s of mothers){const st=stats(s),slots=shipConfig(s).slots;
    h+=`<div class="card capital-card"><div class="row sp"><div><div class="big">${shipName(s)}</div><div class="sub">${s.m?(s.m.escortOf?'OBRANNÝ DOPROVOD':'NA ZAKÁZCE'):s.auto?'AUTO TĚŽBA':'V HANGÁRU'} · TRUP ${Math.round(s.hp)}/${st.hullMax}</div></div><span class="tag">MATEŘSKÁ LOĎ</span></div>
      <div class="sub" style="margin-top:7px">Jedna loď pro zakázky, obranný doprovod i ruční a automatickou těžbu.</div>
      <div class="sub" style="margin-top:6px">PŘEPRAVA ${stats(s,'cargo').cap} kg · OBRANA ÚTOK ${stats(s,'defense').atk.toFixed(0)} · TĚŽBA ${stats(s,'mining').cap} kg · LASER ×${stats(s,'mining').mine.toFixed(1)} · ŠTÍT ${Math.round(s.shieldHp||0)}/${stats(s,'defense').shieldMax}</div>
      ${slots.map(slot=>moduleSlotHtml(s,slot)).join('')}
      ${appearanceHtml(s)}
      <div class="row sp" style="margin-top:8px"><span class="mut" style="font-size:10px">VÝKUPNÍ CENA</span><button class="btn sm ghost" data-act="sellShip" data-id="${s.id}">Prodat · ${money(shipSellValue(s).money)}${shipSellValue(s).tok ? ' + ' + shipSellValue(s).tok + ' ◈' : ''}</button></div></div>`;
  }
  v.innerHTML=h;
};

SCREENS.fleet = v => {
  const now=Date.now(); for(const s of S.ships) if(s.auto) updateAuto(s,now);
  const escorts=S.ships.filter(s=>s.m?.escortOf).length, missions=S.ships.filter(s=>s.m&&!s.m.escortOf).length;
  const miners=S.ships.filter(s=>s.auto).length, idle=S.ships.filter(s=>!s.m&&!s.auto).length;
  let h=`<div class="hd"><div><h1>Přehled flotily</h1><div class="sub">POLOHA A STAV VŠECH LODÍ</div></div><span class="tag">${S.ships.length} LODÍ</span></div>
    <div id="mapwrap"><canvas id="mapc"></canvas><i class="cross" style="left:6px;top:6px"></i><i class="cross" style="right:6px;top:6px"></i><i class="cross" style="left:6px;bottom:6px"></i><i class="cross" style="right:6px;bottom:6px"></i></div>
    <div class="fleet-legend"><span><i class="fleet-dot route"></i>Na cestě</span><span><i class="fleet-dot mining"></i>Těží</span><span><i class="fleet-dot idle"></i>V hangáru</span></div>
    <div class="fleet-counts"><div class="card"><b>${missions}</b><span>na zakázce</span></div><div class="card"><b>${escorts}</b><span>v doprovodu</span></div><div class="card"><b>${miners}</b><span>automaticky těží</span></div><div class="card"><b>${idle}</b><span>v hangáru</span></div></div>
    <div class="sec">Stav jednotlivých lodí</div>`;
  for(const s of S.ships){
    let tag='V HANGÁRU',detail='Připravená k vyslání',progress='';
    if(s.m?.escortOf){const leader=S.ships.find(x=>x.id===s.m.escortOf),m=leader?.m;
      tag='OBRANNÝ DOPROVOD';detail=leader?`Chrání loď ${shipName(leader)}${m?` · ${PLANETS[m.p].n} · ${m.outDone?'návrat':'let tam'}`:''}`:'Doprovází konvoj';
      if(m)progress=`<div class="bar"><i data-pr="${m.outDone?m.tOut:m.t0},${m.outDone?m.tBack:m.tOut}"></i></div><div class="mut fleet-timer">${m.outDone?'Zpět za':'Dorazí za'} <span class="mono" data-cd="${m.outDone?m.tBack:m.tOut}"></span></div>`;
    }else if(s.m){const m=s.m,p=PLANETS[m.p];tag='NA ZAKÁZCE';detail=`${m.outDone?'Vrací se':'Letí do cíle'} · ${p.n} · náklad ${itemsText(m.items)}`;
      progress=`<div class="bar ${m.outDone?'w':''}"><i data-pr="${m.outDone?m.tOut:m.t0},${m.outDone?m.tBack:m.tOut}"></i></div><div class="mut fleet-timer">${m.outDone?'Zpět za':'Dorazí za'} <span class="mono" data-cd="${m.outDone?m.tBack:m.tOut}"></span></div>`;
    }else if(s.auto){const a=s.auto;tag=a.tripEnd?'VOZÍ NÁKLAD':'AUTOMATICKÁ TĚŽBA';detail=`${ITEMS[a.ore].n} · ${Math.floor(a.carry)} ks v nákladovém prostoru · celkem vytěženo ${a.total||0} ks`;if(a.tripEnd)progress=`<div class="bar w"><i style="width:${Math.max(0,Math.min(100,(1-(a.tripEnd-now)/autoTripMs(stats(s,'mining')))*100))}%"></i></div><div class="mut fleet-timer">Návrat za <span class="mono" data-cd="${a.tripEnd}"></span></div>`;
    }
    const cls=s.m?'route':s.auto?'mining':'idle',color=s.appearance?.color||'#ff5a00';
    h+=`<div class="card fleet-ship"><div class="row sp"><div class="grow"><div class="big">${shipName(s)}</div><div class="sub">${detail}</div></div><span class="tag ${cls}" style="--ship-color:${color}">${tag}</span></div>${progress}</div>`;
  }
  v.innerHTML=h;
};

SCREENS.work = v => {
  const busy = S.printers.filter(p => p.job).length;
  let h = `<div class="hd"><div><h1>Dílna</h1><div class="sub">CRAFT · 3D TISK</div></div><span class="tag">${busy}/${S.printers.length} TISK</span></div>
    <div class="tabs"><button class="${ui.work === 'craft' ? 'on' : ''}" data-act="tab" data-k="work" data-v="craft">Craft</button><button class="${ui.work === 'modules' ? 'on' : ''}" data-act="tab" data-k="work" data-v="modules">Moduly lodí</button><button class="${ui.work === 'print' ? 'on' : ''}" data-act="tab" data-k="work" data-v="print">3D tiskárny</button></div>`;
  if (ui.work === 'craft') {
    let lastT = '';
    for (const id of Object.keys(RECIPES).filter(id=>!MODULES[id])) {
      const r = RECIPES[id], it = ITEMS[id], can = hasAll(r.in), max = Math.min(...Object.keys(r.in).map(k => Math.floor(inv(k) / r.in[k])));
      if (it.t !== lastT) { lastT = it.t; h += `<div class="sec">${it.t}</div>`; }
      h += `<div class="card ${can ? '' : 'dim'}"><div class="row">${icon(id)}<div class="grow"><div class="row sp"><div class="big">${it.n.toUpperCase()}</div><span class="mut" style="font-size:10px">máš ${inv(id)}</span></div>
        <div class="sub">VÝSTUP ${r.out}× · ${it.t} · ${money(it.v)}/ks</div></div></div>
        <div class="row sp" style="margin-top:8px">${needHtml(r.in)}<div class="btns" style="flex:none"><button class="btn sm ${can ? 'or' : 'off'}" data-act="craft" data-id="${id}" data-n="1">×1</button>
        <button class="btn sm ${max >= 2 ? '' : 'off'}" data-act="craft" data-id="${id}" data-n="${Math.max(1, max)}">MAX ${max > 0 ? max : ''}</button></div></div></div>`;
    }
  } else if(ui.work==='modules') {
    h+=`<div class="sub" style="margin-bottom:10px">Vyrob moduly a nasaď je na lodi v záložce LODĚ. Každý typ má 10 úrovní.</div>`;
    for(const id of Object.keys(MODULES)){const r=RECIPES[id],it=ITEMS[id],can=hasAll(r.in);const kind=MODULES[id].slot;
      h+=`<div class="card ${can?'':'dim'}"><div class="row">${icon(id)}<div class="grow"><div class="big">${it.n.toUpperCase()}</div><div class="sub">${{shield:'Zvyšuje štít a odolnost',cargo:'Zvyšuje nákladní prostor',weapon:'Zvyšuje útok a těžební výkon'}[kind]} · máš ${inv(id)}</div></div></div>
      <div class="row sp" style="margin-top:8px">${needHtml(r.in)}<button class="btn sm ${can?'or':'off'}" data-act="craft" data-id="${id}" data-n="1">Vyrobit</button></div></div>`;
    }
  } else {
    S.printers.forEach((pr, i) => {
      if (pr.job) { const j = pr.job, rem = j.t1 - Date.now(), tk = Math.max(1, Math.ceil(rem / 300000));
        h += `<div class="card"><div class="row">${icon(j.item)}<div class="grow"><div class="row sp"><div class="big">TISKÁRNA ${i + 1}</div><span class="tag">TISKNE</span></div>
          <div class="sub">${j.qty}× ${ITEMS[j.item].n.toUpperCase()} · zbývá <span data-cd="${j.t1}" class="mono"></span></div></div></div>
          <div class="bar" style="margin:8px 0"><i data-pr="${j.t0},${j.t1}"></i></div>
          <button class="btn sm ghost" data-act="finishPrint" data-i="${i}" data-c="${tk}">Dokončit hned · ${tk} ◈</button></div>`;
      } else h += `<div class="card dim"><div class="row sp"><div class="big">TISKÁRNA ${i + 1}</div><span class="tag d">VOLNÁ</span></div></div>`;
    });
    h += `<div class="card dim"><div class="row sp"><div><h2>Rychlost tisku</h2><div class="sub">ÚROVEŇ ${S.pspd}/5 · −10 % času / úroveň</div></div>
      <button class="btn sm ${S.pspd < 5 && S.money >= pspdCost() ? 'or' : 'off'}" data-act="pspd">${S.pspd < 5 ? 'Upgrade ' + money(pspdCost()) : 'MAX'}</button></div></div>`;
    h += `<div class="sec">Tisk věcí · cena 1.6× hodnota</div>`;
    let lastP = '';
    for (const id of Object.keys(ITEMS)) {
      const it = ITEMS[id]; if (it.noPrint) continue;
      if (it.t !== lastP) { lastP = it.t; h += `<div class="sec">${it.t}</div>`; }
      h += `<div class="card"><div class="row">${icon(id)}<div class="grow"><div class="big">${it.n.toUpperCase()}</div>
        <div class="sub">VZÁCNOST ${it.r} · ${mmss(printTime(id, 1))}/ks · ${money(printCost(id, 1))}/ks</div></div></div>
        <div class="btns" style="margin-top:8px">${[1, 5, 10].map(n => `<button class="btn sm ${S.money >= printCost(id, n) ? '' : 'off'}" data-act="print" data-id="${id}" data-n="${n}">${n}× · ${money(printCost(id, n))} · ${mmss(printTime(id, n))}</button>`).join('')}</div></div>`;
    }
  }
  v.innerHTML = h;
};

SCREENS.shop = v => {
  let h = `<div class="hd"><div><h1>Obchod</h1><div class="sub">LODĚ · UPGRADY · TRH · TOKENY</div></div></div>
    <div class="tabs">${[['ships', 'Lodě'], ['upg', 'Upgrady'], ['mkt', 'Trh'], ['tok', 'Tokeny'], ['tech', 'Technologie']].map(([k, n]) => `<button class="${ui.shop === k ? 'on' : ''}" data-act="tab" data-k="shop" data-v="${k}">${n}</button>`).join('')}</div>`;
  if (ui.shop === 'ships') {
    h+=`<div class="tabs">${[['cargo','Nákladní'],['defense','Obranné'],['mining','Těžební'],['mothership','Mateřské lodě']].map(([r,n])=>`<button class="${ui.shipRole===r?'on':''}" data-act="tab" data-k="shipRole" data-v="${r}">${n}</button>`).join('')}</div>`;
    for (const b of SHIPS.filter(x=>x.capital?ui.shipRole==='mothership'&&x.role==='cargo':x.role===ui.shipRole)) {
      const own = b.capital ? S.ships.filter(s=>s.mk===b.mk).length : S.ships.filter(s => s.mk === b.mk&&s.role===b.role).length, can = S.money >= b.price && S.tokens >= b.tok&&!own;
      h += `<div class="card ${can || b.price === 0 ? '' : 'dim'}"><div class="row"><div class="ic" style="width:46px;height:46px;font-size:15px;color:var(--or);border-color:var(--or)">Mk${b.mk}</div>
        <div class="grow"><div class="row sp"><div class="big">${b.n.toUpperCase()}</div>${own ? `<span class="tag w">MÁŠ ${own}×</span>` : ''}</div>
        <div class="sub" style="line-height:1.6">RYCHLOST ×${b.spd.toFixed(2)} · NOSNOST ${b.cap} kg<br>TRUP ${b.hull} · ODOLNOST ${b.arm} · ÚTOK ${b.atk} · PALIVO ×${b.fuel.toFixed(2)}</div></div></div>
      <div class="row sp" style="margin-top:8px"><b class="big">${b.price ? money(b.price) : 'ZDARMA'}${b.tok ? ` <span class="or">+ ${b.tok}◈</span>` : ''}</b>
        <button class="btn sm ${b.price === 0 ? 'off' : can ? 'or' : 'off'}" data-act="buyShip" data-mk="${b.mk}" data-role="${b.capital?'cargo':b.role}">${b.price === 0 ? 'Startovní' : own ? 'Zakoupeno' : 'Koupit'}</button></div></div>`;
    }
  } else if (ui.shop === 'upg') {
    if (ui.fleet == null || !S.ships.find(s => s.id === ui.fleet)) ui.fleet = S.ships[0].id;
    const s = S.ships.find(x => x.id === ui.fleet), st = stats(s);
    h += `<div class="btns" style="margin-bottom:10px">${S.ships.map(x => `<button class="btn sm ${x.id === ui.fleet ? '' : 'ghost'}" data-act="fleet" data-id="${x.id}">${shipName(x)}</button>`).join('')}</div>
      <div class="card sel"><div class="big">${shipName(s)}</div><div class="sub" style="line-height:1.6">RYCHLOST ×${st.spd.toFixed(2)} · NOSNOST ${st.cap} kg · PALIVO ×${st.fuel.toFixed(2)}<br>TRUP ${st.hullMax} · ODOLNOST ${st.arm} · ÚTOK ${st.atk.toFixed(0)}</div>
      ${s.m ? '<div class="or" style="font-size:10px;margin-top:6px">Loď je na cestě – upgrade po návratu.</div>' : ''}</div>`;
    for (const k of Object.keys(UPG)) {
      const u = UPG[k], lvl = s.up[k], max = lvl >= UPG_MAX;
      let body = '';
      if (!max) { const need = upMats(k, lvl + 1), cost = upMoney(s, lvl + 1), ok = hasAll(need) && S.money >= cost && !s.m;
        body = `<div class="row sp" style="margin-top:8px">${needHtml(need)}<button class="btn sm ${ok ? 'or' : 'off'}" data-act="upgrade" data-k="${k}">${money(cost)}</button></div>`; }
      h += `<div class="card dim"><div class="row sp"><div><h2>${u.n}</h2><div class="sub">${u.d}</div></div><div class="big ${max ? 'or' : ''}">${max ? 'MAX' : lvl + '/' + UPG_MAX}</div></div>
        <div class="bar" style="margin-top:8px"><i style="width:${lvl / UPG_MAX * 100}%"></i></div>${body}</div>`;
    }
  } else if (ui.shop === 'tech') {
    h += `<div class="sub" style="margin-bottom:10px">TECHNOLOGIE PLATÍ PRO CELOU FLOTILU. Každou lze vylepšit ${TECH_MAX}×.</div>`;
    for (const k of Object.keys(TECH)) {
      const t = TECH[k], lvl = S.tech[k] || 0, max = lvl >= TECH_MAX;
      let body = '';
      if (!max) {
        const cost = t.cost[lvl], mats = t.mats[lvl], can = S.money >= cost && hasAll(mats);
        body = `<div class="row sp" style="margin-top:8px;align-items:flex-start">${needHtml(mats)}<button class="btn sm ${can ? 'or' : 'off'}" data-act="techUpgrade" data-k="${k}">${money(cost)}</button></div>`;
      }
      h += `<div class="card dim"><div class="row sp"><div><h2>${t.n}</h2><div class="sub">${t.d}</div></div><div class="big ${max ? 'or' : ''}">${max ? 'MAX' : lvl + '/' + TECH_MAX}</div></div><div class="bar" style="margin-top:8px"><i style="width:${lvl / TECH_MAX * 100}%"></i></div>${body}</div>`;
    }  } else if (ui.shop === 'mkt') {
    h += `<div class="sub" style="margin-bottom:10px">CENY KOLÍSAJÍ. PRODEJ ZBOŽÍ V SEKCI SKLAD.</div>`;
    for (const id of MARKET) {
      const it = ITEMS[id], mul = mktMul(id), bp = buyPrice(id);
      h += `<div class="card"><div class="row">${icon(id)}<div class="grow"><div class="row sp"><div class="big">${it.n.toUpperCase()}</div><div class="big">${money(bp)}</div></div>
        <div class="row sp" style="font-size:10px;margin-top:3px"><span class="mut">máš ${inv(id)} · ${it.w} kg/ks</span><span class="${mul > 1 ? 'bad' : 'ok'}">${mul > 1 ? '▲' : '▼'} ${Math.round((mul - 1) * 100)} %</span></div></div></div>
        <div class="btns" style="margin-top:8px">${[1, 10, 50].map(n => `<button class="btn sm ${S.money >= bp * n ? '' : 'off'}" data-act="buy" data-id="${id}" data-n="${n}">+${n}</button>`).join('')}</div></div>`;
    }
  } else {
    h += `<div class="sub" style="margin-bottom:10px">VZÁCNÉ TOKENY ◈ – ZÍSKÁŠ JE ZA RIZIKOVÉ ZAKÁZKY A OBČAS PŘI TĚŽBĚ ROPADIA.</div>`;
    for (const t of TOKEN_SHOP) {
      const cost = t.slot ? slotCost() : t.cost, can = S.tokens >= cost && !(t.slot && S.printers.length >= 4);
      h += `<div class="card"><div class="row sp"><div class="grow"><div class="big">${t.n.toUpperCase()}</div><div class="sub">${t.d}${t.slot ? ` · máš ${S.printers.length}/4` : ''}</div></div>
        <button class="btn sm ${can ? 'or' : 'off'}" data-act="tokBuy" data-id="${t.id}">${t.slot && S.printers.length >= 4 ? 'MAX' : cost + ' ◈'}</button></div></div>`;
    }
  }
  v.innerHTML = h;
};

SCREENS.inv = v => {
  const ids = Object.keys(ITEMS); let val = 0, wt = 0;
  for (const k of ids) { val += inv(k) * ITEMS[k].v; wt += inv(k) * ITEMS[k].w; }
  let h = `<div class="hd"><div><h1>Sklad</h1><div class="sub">HODNOTA ${money(val)} · ${kg(wt)}</div></div><span class="tag">${ids.filter(k => inv(k)).length}/${ids.length}</span></div><div class="grid">`;
  let lastI = '';
  for (const k of ids) {
    const it = ITEMS[k], n = inv(k);
    if (it.t !== lastI) { lastI = it.t; h += `<div class="sec" style="grid-column:1/-1">${it.t}</div>`; }
    h += `<div class="cell ${n ? '' : 'zero'}"><div class="row">${icon(k, true)}<div class="grow"><div class="nm">${it.n.toUpperCase()}</div><div class="mut" style="font-size:9px">${it.t} · ${it.w} kg</div></div></div>
      <div class="row sp"><div class="ct">${n}</div><div class="mut" style="font-size:10px">${it.v ? money(sellPrice(k)) + '/ks' : '—'}</div></div>
      ${n && it.v ? `<div class="btns"><button class="btn sm ghost" data-act="sell" data-id="${k}" data-n="1">Prodat 1</button><button class="btn sm ghost" data-act="sell" data-id="${k}" data-n="${n}">Vše</button></div>` : ''}</div>`;
  }
  h += `</div><div class="sec">Statistiky</div><div class="log"><div>Doručeno zakázek: <b>${S.stats.delivered}</b></div><div>Vyděláno z objednávek: <b>${money(S.stats.earned)}</b></div><div>Sestřelených nepřátel: <b>${S.stats.kills}</b></div><div>Vytěženo jednotek: <b>${S.stats.mined}</b></div></div>
    <div class="btns" style="margin-top:14px"><button class="btn sm ghost" data-act="reset">Smazat postup</button></div>
    <div class="sub" style="margin-top:10px">SPACE.CO · hra se ukládá automaticky v telefonu</div>`;
  v.innerHTML = h;
};

/* ---------------- akce ---------------- */
const ACT = {
  nav: d => { ui.screen = d.s; render(); $('#view').scrollTop = 0; },
  mainMenu: () => showMainMenu(),
  tab: d => { ui[d.k] = d.v; render(); },
  fleet: d => { ui.fleet = +d.id; render(); },
  close: () => closeModal(),
  tipOff: () => { S.tip = false; render(); },
  filterPlanet: d => { ui.filter = d.id === '' ? null : +d.id; ui.screen = 'orders'; render(); $('#view').scrollTop = 0; },
  orderGo: d => orderModal(+d.id),
  dispatch: d => dispatch(+d.o, +d.s, $$('#modal [data-escort]:checked').map(x=>+x.value)),
  craftOrderItem: d => craftOrderItem(+d.o, d.id, +d.n),
  repair: d => { const s = S.ships.find(x => x.id === +d.id), st = stats(s), c = Math.ceil((st.hullMax - s.hp) * 1.5);
    if (S.money < c) return toast('Nemáš ' + money(c), 'bad'); S.money -= c; s.hp = st.hullMax; sfx('repair'); toast('Loď opravena', 'ok'); render(); },
  craft: d => { const r = RECIPES[d.id], n = +d.n; if (!hasAll(r.in, n)) return; takeAll(r.in, n); invAdd(d.id, r.out * n); sfx('craft'); toast(`Vyrobeno ${r.out * n}× ${ITEMS[d.id].n}`, 'ok'); render(); },
  print: d => { const n = +d.n, c = printCost(d.id, n), pr = S.printers.find(p => !p.job);
    if (!pr) return toast('Všechny tiskárny jsou obsazené', 'bad'); if (S.money < c) return toast('Nemáš ' + money(c), 'bad');
    S.money -= c; const now = Date.now(); pr.job = {item: d.id, qty: n, t0: now, t1: now + printTime(d.id, n)}; sfx('print'); toast('Tisk zahájen', 'ok'); render(); },
  finishPrint: d => { const pr = S.printers[+d.i], c = +d.c; if (!pr || !pr.job) return; if (S.tokens < c) return toast('Chybí tokeny ◈', 'bad');
    S.tokens -= c; pr.job.t1 = Date.now(); tickPrint(); render(); },
  pspd: () => { if (S.pspd >= 5 || S.money < pspdCost()) return; S.money -= pspdCost(); S.pspd++; sfx('upgrade'); toast('Tiskárny zrychleny', 'ok'); render(); },
  buyShip: d => { const b = SHIPS.find(x=>x.mk===+d.mk&&x.role===d.role); if (!b||!b.price) return; if (b.capital&&S.ships.some(s=>s.mk===b.mk)) return toast('Tuhle mateřskou loď už máš', 'bad'); if (S.money < b.price || S.tokens < b.tok) return toast('Nemáš dost prostředků', 'bad');
    S.money -= b.price; S.tokens -= b.tok; S.ships.push(newShip(b.mk, S.nid++,b.role)); sfx('purchase'); toast(`Koupena loď Mk${b.mk} ${b.n}`, 'ok'); log(`Koupena loď <b>Mk${b.mk} ${b.n}</b>`); render(); },
  moduleEquip: d => {const s=S.ships.find(x=>x.id===+d.id),slot=d.slot,id=d.module||null;if(!s||s.m||!shipConfig(s).slots.includes(slot))return;
    if(id&&(!MODULES[id]||MODULES[id].slot!==slot||inv(id)<1))return toast('Modul nelze nasadit','bad');const old=s.modules[slot];if(old===id)return;
    if(id)invAdd(id,-1);if(old)invAdd(old,1);s.modules[slot]=id;
    if(slot==='shield'){const before=stats(s).shieldMax;s.shieldHp=Math.min(before,(s.shieldHp||0)+(before-(MODULES[old]?.level||0)*35));}
    save();sfx('upgrade');toast(id?'Modul nasazen':'Modul odebrán','ok');render();},
  shipStyle: d => {const s=S.ships.find(x=>x.id===+d.id),key=d.key,value=d.value;if(!s||!['color','lights','ornament'].includes(key))return;
    s.appearance=Object.assign({color:'#ff5a00',lights:true,ornament:'none'},s.appearance);
    if(key==='color'&&SHIP_PAINTS.some(x=>x[0]===value))s.appearance.color=value;
    else if(key==='lights')s.appearance.lights=value==='true';
    else if(key==='ornament'&&['none','stripe','halo','antenna'].includes(value))s.appearance.ornament=value;
    save();render();},
  upgrade: d => { const s = S.ships.find(x => x.id === ui.fleet); if (!s || s.m) return; const k = d.k, lvl = s.up[k]; if (lvl >= UPG_MAX) return;
    const need = upMats(k, lvl + 1), c = upMoney(s, lvl + 1); if (!hasAll(need) || S.money < c) return toast('Chybí materiál nebo peníze', 'bad');
    const before = stats(s).hullMax; takeAll(need); S.money -= c; s.up[k]++; sfx('upgrade'); s.hp += stats(s).hullMax - before; toast(UPG[k].n + ' → úroveň ' + s.up[k], 'ok'); render(); },
  techUpgrade: d => {
    const t = TECH[d.k], lvl = S.tech[d.k] || 0;
    if (!t || lvl >= TECH_MAX) return;
    const cost = t.cost[lvl], mats = t.mats[lvl];
    if (S.money < cost || !hasAll(mats)) return toast('Chybí materiál nebo peníze', 'bad');
    takeAll(mats); S.money -= cost; S.tech[d.k] = lvl + 1;
    save(); sfx('upgrade'); toast(t.n + ' vylepšeno na úroveň ' + (lvl + 1), 'ok'); render();
  },  buy: d => { const n = +d.n, c = buyPrice(d.id) * n; if (S.money < c) return toast('Nemáš ' + money(c), 'bad'); S.money -= c; invAdd(d.id, n); sfx('purchase'); render(); },
  sell: d => { const n = Math.min(+d.n, inv(d.id)); if (!n) return; const g = sellPrice(d.id) * n; S.money += g; invAdd(d.id, -n); sfx('sale'); toast(`Prodáno za ${money(g)}`, 'ok'); render(); },
  tokBuy: d => { const t = TOKEN_SHOP.find(x => x.id === d.id), c = t.slot ? slotCost() : t.cost;
    if (t.slot && S.printers.length >= 4) return; if (S.tokens < c) return toast('Nemáš dost tokenů ◈', 'bad');
    S.tokens -= c; sfx('purchase'); if (t.slot) S.printers.push({job: null}); else for (const k in t.give) invAdd(k, t.give[k]); toast('Koupeno: ' + t.n, 'ok'); render(); },
  autoOpen: d => { const s = S.ships.find(x => x.id === +d.id); if (!s || s.m || s.auto || (s.role !== 'mining'&&!isCapital(s))) return; const st = stats(s,'mining');
    openModal(`<div class="row sp"><h1>Auto těžba</h1><button class="btn sm ghost" data-act="close">✕</button></div><div class="sub" style="margin-bottom:10px">${shipName(s)} · vyber rudu, kterou bude loď těžit sama.</div>` +
      ROCKS.map(r => { const rt = autoRate(st, r.id); return `<div class="card"><div class="row sp"><div class="row grow">${icon(r.id)}<div><div class="big">${ITEMS[r.id].n.toUpperCase()}</div><div class="sub">${rt.toFixed(1)} ks/min · ~${money(rt * ITEMS[r.id].v)}/min</div></div></div>
        <button class="btn sm or" data-act="autoStart" data-id="${s.id}" data-ore="${r.id}">Spustit</button></div></div>`; }).join('')); },
  autoStart: d => { const s = S.ships.find(x => x.id === +d.id); if (!s || s.m || s.auto || (s.role !== 'mining'&&!isCapital(s)) || !autoRock(d.ore)) return;
    s.auto = {ore: d.ore, t: Date.now(), carry: 0, tripEnd: 0, total: 0}; sfx('dispatch'); log(`<b>${shipName(s)}</b> začala sama těžit: ${ITEMS[d.ore].n}`);
    closeModal(); toast('Loď těží sama', 'ok'); render(); },
  autoStop: d => { const s = S.ships.find(x => x.id === +d.id); if (!s || !s.auto) return; updateAuto(s, Date.now());
    const a = s.auto, n = Math.floor(a.carry); if (n > 0) { invAdd(a.ore, n); S.stats.mined += n; } s.auto = null;
    toast(n > 0 ? `Loď zastavena, vyloženo ${n}× ${ITEMS[a.ore].n}` : 'Loď zastavena', 'ok'); render(); },
  mineGo: d => { const s = S.ships.find(x => x.id === +d.id); if (!s || s.m || s.auto || (s.role!=='mining'&&!isCapital(s))) return;
    Mining.start(stats(s,'mining'), shipName(s), (haul, tok) => {
      let n = 0, parts = [];
      for (const k in haul) { invAdd(k, haul[k]); n += haul[k]; parts.push(haul[k] + '× ' + ITEMS[k].n); }
      S.tokens += tok; S.stats.mined += n;
      if (n || tok) { toast('Přivezeno: ' + (parts.join(', ') || '') + (tok ? ' +' + tok + ' ◈' : ''), 'ok'); log('Těžba: <b>' + (parts.join(', ') || '—') + '</b>'); }
      render(); }); },
  sellShip: d => { const s = S.ships.find(x => x.id === +d.id); if (!s) return; const why = shipSellBlock(s); if (why) return toast(why, 'bad');
    const v = shipSellValue(s), mods = Object.values(s.modules || {}).filter(Boolean);
    if (!confirm(`Prodat ${shipName(s)} za ${money(v.money)}${v.tok ? ' + ' + v.tok + ' ◈' : ''}?\nUpgrady lodi se ztratí, nasazené moduly se vrátí do skladu.`)) return;
    mods.forEach(id => invAdd(id, 1)); S.ships = S.ships.filter(x => x !== s); if (ui.fleet === s.id) ui.fleet = null;
    S.money += v.money; S.tokens += v.tok; sfx('sale'); log(`Prodána loď <b>${shipName(s)}</b> za ${money(v.money)}`); toast(`Prodáno: ${shipName(s)} · +${money(v.money)}${v.tok ? ' +' + v.tok + ' ◈' : ''}`, 'ok'); render(); },
  accent: d => { SPACECO_THEME.set(d.c); sfx('ui'); render(); },
  themeMode: d => { SPACECO_THEME.setMode(d.mode); sfx('ui'); render(); },
  sfxToggle: () => { if (window.SPACECO_SFX) window.SPACECO_SFX.toggle(); render(); },
  redeemCode: () => redeemSecretCode(),
  saveMenu: () => showSaveSlots(),
  reset: () => { if (confirm('Opravdu smazat všechny uložené pozice?')) { try { localStorage.removeItem(SAVE); localStorage.removeItem(SAVES); } catch (e) {} S = null; activeSaveId = null; showSaveSlots(); } }
};
function showCodeList() {
  const chips=(codes,used=false)=>`<div class="code-grid">${codes.map(code=>`<div class="code-pill"><code>${code}</code>${used&&S.usedCodes.includes(code.toLowerCase())?'<small>POUŽITO</small>':''}</div>`).join('')}</div>`;
  const once=`<div class="code-grid once-grid">${ONE_TIME_CODES.map(code=>{const key=code.toLowerCase(),prize=ONE_TIME_REWARDS[key],used=S.usedCodes.includes(key);return `<div class="code-pill"><code>${code}</code><small>${money(prize.money)} + ${prize.qty}× ${ITEMS[prize.item].n}${used?' · POUŽITO':''}</small></div>`;}).join('')}</div>`;
  const shipCodes=['cargo','defense','mining'].flatMap(role=>Array.from({length:15},(_,i)=>`ship${role}${i+1}giveme`));
  const motherCodes=['shipprometheusgiveme','shipodysseygiveme'];
  const oldShips=Array.from({length:15},(_,i)=>`shipmk${i+1}givemeship`);
  const moduleCodes=['shield','cargo','weapon'].flatMap(type=>Array.from({length:10},(_,i)=>`${type}module${i+1}giveme`));
  const materialCodes=Object.keys(ITEMS).filter(id=>ITEMS[id].t==='ruda').map(id=>`material_${id}_giveme`);
  const itemCodes=Object.keys(ITEMS).filter(id=>ITEMS[id].t!=='ruda').map(id=>`item_${id}_giveme`);
  openModal(`<div class="row sp"><div><h1>Seznam kódů</h1><div class="sub">JEDNORÁZOVÉ A OPAKOVATELNÉ KÓDY</div></div><button class="btn sm ghost" data-act="close">✕</button></div>
    <div class="code-help-note">Jednorázové kódy lze použít jen jednou v této uložené pozici. Ostatní kódy lze použít opakovaně. Čísla v hranatých závorkách nahraď vlastním číslem.</div>
    <div class="sec">Jednorázové · každé má vlastní odměnu</div>${once}
    <div class="sec">Peníze a tokeny · opakovaně</div>${chips(['money[částka]givemeusd','token[počet]givemetokens','Příklad: money500givemeusd','Příklad: token100givemetokens'])}
    <div class="sec">Lodě · opakovaně</div><div class="code-help-note">Kódy pro role přijímají úroveň Mk1–Mk15.</div>${chips(shipCodes)}
    <div class="sec">Mateřské lodě · každou lze získat jen jednou</div>${chips(motherCodes)}
    <div class="code-help-note">Starší kód pro nákladní loď Mk1–Mk15:</div>${chips(oldShips)}
    <div class="sec">Moduly · opakovaně</div>${chips(moduleCodes)}
    <div class="sec">Rudy · opakovaně, 10 kusů</div>${chips(materialCodes)}
    <div class="sec">Ostatní předměty · opakovaně, 1 kus</div>${chips(itemCodes)}`);
}
function redeemSecretCode() {
  const input = $('#secretCode');
  if (!input) return;
  if(!S)return toast('Nejprve vyber nebo vytvoř uloženou hru.','bad');
  const code = input.value.trim().toLowerCase();
  if(code==='(codes)'){input.value='';showCodeList();return;}
  let message = '';
  const prize=ONE_TIME_REWARDS[code];
  if(prize){
    if(S.usedCodes.includes(code))return toast('Tento jednorázový kód už byl v této pozici použit.','bad');
    S.usedCodes.push(code);S.money+=prize.money;invAdd(prize.item,prize.qty);message=`+${money(prize.money)} · ${prize.qty}× ${ITEMS[prize.item].n}`;
  }
  else {
    const moneyCode = code.match(/^money([0-9]+)givemeusd$/);
    const amount = moneyCode ? Number(moneyCode[1]) : 0;
    if (moneyCode && Number.isSafeInteger(amount) && amount > 0) { S.money += amount; message = '+' + money(amount); }
    else {
      const tokenCode=code.match(/^token([0-9]+)givemetokens$/), tokenAmount=tokenCode?Number(tokenCode[1]):0;
      if(tokenCode&&Number.isSafeInteger(tokenAmount)&&tokenAmount>0){S.tokens+=tokenAmount;message='+'+tokenAmount+' tokenů';}
    }
  }
  if (!message) {
    const capitalCode=code.match(/^ship(prometheus|odyssey)giveme$/);
    const roleShip=code.match(/^ship(cargo|defense|mining)(1[0-5]|[1-9])giveme$/);
    const ship = code.match(/^shipmk(1[0-5]|[1-9])givemeship$/);
    const module=code.match(/^(shield|cargo|weapon)module(10|[1-9])giveme$/);
    const material = code.match(/^material_([a-z0-9_]+)_giveme$/);
    const item = code.match(/^item_([a-z0-9_]+)_giveme$/);
    if(capitalCode){
      const base=SHIP_LEVELS.find(x=>x.capital===capitalCode[1]);
      if(S.ships.some(s=>s.mk===base.mk))return toast('Tuhle mateřskou loď už máš.','bad');
      S.ships.push(newShip(base.mk,S.nid++,'cargo')); message=`Přidána mateřská loď ${base.n}`;
    } else if(roleShip){
      const role=roleShip[1],mk=Number(roleShip[2]),conf=SHIPS.find(x=>x.role===role&&x.mk===mk);
      S.ships.push(newShip(mk,S.nid++,role));message=`Přidána loď Mk${mk} ${conf.n}`;
    } else if(module){
      const id=`${module[1]}_l${Number(module[2])}`;invAdd(id,1);message=`+1× ${ITEMS[id].n}`;
    } else if (ship) {
      const mk = Number(ship[1]);
      S.ships.push(newShip(mk, S.nid++));
      message = `Přidána loď Mk${mk} ${shipConfig({mk,role:'cargo'}).n}`;
    } else if (material && ITEMS[material[1]] && ITEMS[material[1]].t === 'ruda') {
      invAdd(material[1], 10);
      message = `+10× ${ITEMS[material[1]].n}`;
    } else if (item && ITEMS[item[1]] && ITEMS[item[1]].t !== 'ruda') {
      invAdd(item[1], 1);
      message = `+1× ${ITEMS[item[1]].n}`;
    }
  }
  if (!message) return toast('Tento kód neznám.', 'bad');
  save(); render(); toast('Kód použit: ' + message, 'ok');
}
document.addEventListener('click', e => {
  const menuButton=e.target.closest('[data-main-action]');
  if(menuButton){
    if(menuButton.dataset.mainAction==='play')showSaveSlots();
    else if(menuButton.dataset.mainAction==='settings')openMainSettings();
    else if(menuButton.dataset.mainAction==='exit')exitGame();
    return;
  }
  const sb = e.target.closest('[data-save-action]');
  if (sb) {
    if (sb.dataset.saveAction === 'new') createSave();
    else if (sb.dataset.saveAction === 'load') { const slot = readSaveSlots().find(x => x.id === sb.dataset.id); if (slot) startSave(slot); }
    else if (sb.dataset.saveAction === 'delete') deleteSave(sb.dataset.id);
    return;
  }
  const b = e.target.closest('[data-act]');
  if (b && ACT[b.dataset.act]) { ACT[b.dataset.act](b.dataset, b); return; }
  if (e.target.id === 'modal') closeModal();
});

/* ---------------- vykreslení ---------------- */
function render() {
  if (!S && ui.screen !== 'settings') return;
  const v = $('#view'), st = v.scrollTop;
  SCREENS[ui.screen](v); v.scrollTop = st;
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.s === ui.screen));
  if(S)hud(); updateTimers();
}
function hud() {
  $('#hMoney').textContent = money(S.money); $('#hTok').textContent = '◈ ' + S.tokens;
  const nOrd = S.orders.filter(o => itemsHave(o.items)).length, e1 = $('#bOrd'); e1.textContent = nOrd; e1.style.display = nOrd ? 'block' : 'none';
  const nb = S.printers.filter(p => p.job).length, e2 = $('#bWork'); e2.textContent = nb; e2.style.display = nb ? 'block' : 'none';
}
function updateTimers() {
  const now = Date.now();
  $$('[data-cd]').forEach(e => e.textContent = mmss(+e.dataset.cd - now));
  $$('[data-pr]').forEach(e => { const [a, b] = e.dataset.pr.split(',').map(Number); e.style.width = clamp((now - a) / (b - a) * 100, 0, 100) + '%'; });
}

/* mapa sluneční soustavy */
function drawMap(t) {
  requestAnimationFrame(drawMap);
  const cv = $('#mapc'); if (!cv || !['map','fleet'].includes(ui.screen)) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
  if (!w) return;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = w / 2 - 14, maxR = 12.4;
  const pos = (r, a) => { const d = Math.sqrt(r / maxR) * R, ang = a * Math.PI / 180; return [cx + Math.cos(ang) * d, cy + Math.sin(ang) * d]; };
  c.lineWidth = 1;
  for (const p of PLANETS) { c.strokeStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.arc(cx, cy, Math.sqrt(p.r / maxR) * R, 0, 6.283); c.stroke(); }
  // slunce / základna
  const g = c.createRadialGradient(cx, cy, 2, cx, cy, 30); g.addColorStop(0, SPACECO_THEME.rgba(.9)); g.addColorStop(1, 'rgba(255,90,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, 30, 0, 6.283); c.fill();
  c.fillStyle = SPACECO_THEME.accent; c.beginPath(); c.arc(cx, cy, 8 + Math.sin(t / 500), 0, 6.283); c.fill();
  c.fillStyle = SPACECO_THEME.mode==='light'?'#f4f2ee':'#fff'; c.font = 'bold 8px ui-monospace,monospace'; c.fillText('HQ', cx - 6, cy + 20);
  const now = Date.now();
  // lodě na zakázkách, jejich doprovod a automatické těžařské lodě
  const shipPositions=new Map();
  for (const s of S.ships) if (s.m && !s.m.escortOf) {
    const m = s.m, p = PLANETS[m.p]; let f = !m.outDone ? (now - m.t0) / (m.tOut - m.t0) : 1 - (now - m.tOut) / (m.tBack - m.tOut); f = clamp(f, 0, 1);
    const [px, py] = pos(p.r, p.a), [fx, fy] = pos(p.r * f, p.a);
    shipPositions.set(s.id,[fx,fy]);
    c.strokeStyle = SPACECO_THEME.rgba(.55); c.setLineDash([3, 4]); c.beginPath(); c.moveTo(cx, cy); c.lineTo(px, py); c.stroke(); c.setLineDash([]);
    c.fillStyle = s.appearance?.color||SPACECO_THEME.accent; c.fillRect(fx - 3.5, fy - 3.5, 7, 7); c.strokeStyle = SPACECO_THEME.accent; c.strokeRect(fx - 5.5, fy - 5.5, 11, 11);
  }
  for(const s of S.ships) if(s.m?.escortOf){const [x,y]=shipPositions.get(s.m.escortOf)||[cx,cy];const shift=(s.id%3-1)*8;c.fillStyle=s.appearance?.color||'#ff5a00';c.beginPath();c.arc(x+shift,y+8,2.7,0,6.283);c.fill();}
  for(const s of S.ships) if(s.auto){const a=(s.id*2.399)%6.283,r=24+(s.id%4)*5,fx=cx+Math.cos(a)*r,fy=cy+Math.sin(a)*r;c.fillStyle=s.appearance?.color||'#ff5a00';c.beginPath();c.arc(fx,fy,3,0,6.283);c.fill();c.strokeStyle=s.appearance?.color||'#ff5a00';c.beginPath();c.arc(fx,fy,5.5,0,6.283);c.stroke();}
  // planety
  for (const p of PLANETS) {
    const [x, y] = pos(p.r, p.a), sel = ui.sel === p.id, rad = 4.2 + (p.sp === 'Člověk' ? 0 : 1);
    if (sel) { c.strokeStyle = SPACECO_THEME.accent; c.lineWidth = 1.5; c.strokeRect(x - 11, y - 11, 22, 22); c.lineWidth = 1; }
    c.fillStyle = p.c; c.beginPath(); c.arc(x, y, rad, 0, 6.283); c.fill();
    if (p.sp === 'Člověk') { c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x, y, rad + 2.5, 0, 6.283); c.stroke(); }
    if (S.orders.some(o => o.p === p.id)) { c.fillStyle = SPACECO_THEME.accent; c.fillRect(x + 5, y - 8, 4, 4); }
    if (sel) { c.fillStyle = SPACECO_THEME.mode==='light'?'#f4f2ee':'#fff'; c.font = 'bold 9px ui-monospace,monospace'; const tx = x > w * .6 ? x - 14 - c.measureText(p.n).width : x + 14; c.fillText(p.n, tx, y + 3); }
  }
}
document.addEventListener('click', e => {
  if (e.target.id !== 'mapc') return;
  const cv = e.target, rc = cv.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top, w = rc.width, cx = w / 2, cy = rc.height / 2, R = w / 2 - 14;
  let best = null, bd = 22;
  for (const p of PLANETS) { const d = Math.sqrt(p.r / 12.4) * R, a = p.a * Math.PI / 180, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, dd = Math.hypot(x - mx, y - my);
    if (dd < bd) { bd = dd; best = p; } }
  if (best) { ui.sel = best.id; render(); }
});

/* ---------------- hlavní smyčka ---------------- */
function tick() {
  if (!S) return;
  const a0 = tickAuto(), a = tickShips() || (a0 && ui.screen === 'mine'), b = tickPrint(), c = tickOrders();
  if (ui.screen === 'mine' && !Mining.running && $('#modal').hidden && (ui.dtick = (ui.dtick || 0) + 1) % 4 === 0) render();
  if (a || b || (c && ui.screen === 'orders' && $('#modal').hidden)) { if ($('#modal').hidden || a) render(); }
  else { hud(); updateTimers(); }
}

function boot() {
  const lines = ['SPACE.CO TERMINAL v1.0', 'ESTABLISHING UPLINK ........ OK', 'LOADING FLEET REGISTRY ..... OK', 'SYNCING 22 PLANETARY NODES . OK',
    'CALIBRATING 3D PRINTERS .... OK', 'ENEMY SIGNATURES DETECTED .. WARN', 'READY.'];
  const el = $('#bootlog'), f = $('#bootfill'); let i = 0;
  const iv = setInterval(() => { el.textContent += lines[i++] + '\n'; f.style.width = (i / lines.length * 100) + '%';
    if (i >= lines.length) { clearInterval(iv); setTimeout(() => { $('#boot').classList.add('out'); setTimeout(() => { $('#boot').remove(); resetMainMenuIdle(); }, 600); }, 350); } }, 260);
}

document.addEventListener('input', e => { if (e.target.id === 'accentPick') SPACECO_THEME.set(e.target.value); });
document.addEventListener('change', e => { if (e.target.id === 'accentPick') render(); });
function init() {
  readSaveSlots();
  showMainMenu();
  boot();
  ['pointermove','pointerdown','keydown','touchstart'].forEach(type=>document.addEventListener(type,resetMainMenuIdle,{passive:true}));
  setInterval(tick, 500); setInterval(save, 4000);
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else tick(); });
  requestAnimationFrame(drawMap);
  window.SPACECO = {get state() { return S; }, render, ui};
}
document.addEventListener('DOMContentLoaded', init);
})();
