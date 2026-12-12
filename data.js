/* SPACE.CO – herní data */
const ITEMS = {
  // rudy (k)=kód ikony, v=základní cena $, w=váha kg, r=vzácnost (ovlivňuje dobu tisku)
  stone:    {n:'Kámen',    k:'ST', c:'#9aa0a6', v:6,    w:2.5, r:1, t:'ruda'},
  coal:     {n:'Uhlí',     k:'UH', c:'#8a7f78', v:10,   w:2.5, r:1, t:'ruda'},
  ice:      {n:'Led',      k:'LD', c:'#bfefff', v:12,   w:2,   r:1, t:'ruda'},
  iron:     {n:'Železo',   k:'FE', c:'#c7ccd4', v:14,   w:3,   r:1, t:'ruda'},
  copper:   {n:'Měď',      k:'CU', c:'#ff9b5e', v:22,   w:3,   r:2, t:'ruda'},
  aluminum: {n:'Hliník',   k:'AL', c:'#b8d4e8', v:28,   w:1.5, r:2, t:'ruda'},
  silicon:  {n:'Křemík',   k:'SI', c:'#d6d0c0', v:38,   w:2,   r:2, t:'ruda'},
  titanium: {n:'Titan',    k:'TI', c:'#6fc3ff', v:55,   w:2,   r:3, t:'ruda'},
  lithium:  {n:'Lithium',  k:'LI', c:'#ffb0c8', v:70,   w:1,   r:3, t:'ruda'},
  obsidian: {n:'Obsidián', k:'OB', c:'#a45cff', v:80,   w:3.5, r:4, t:'ruda'},
  gold:     {n:'Zlato',    k:'AU', c:'#ffd04a', v:110,  w:6,   r:4, t:'ruda'},
  platinum: {n:'Platina',  k:'PT', c:'#e4e8ff', v:190,  w:5,   r:5, t:'ruda'},
  diamond:  {n:'Diamant',  k:'DI', c:'#5ff2ff', v:280,  w:1.5, r:6, t:'ruda'},
  uranium:  {n:'Uran',     k:'UR', c:'#9dff3a', v:380,  w:4,   r:7, t:'ruda'},
  helium3:  {n:'Hélium-3', k:'HE', c:'#8affd9', v:520,  w:0.4, r:8, t:'ruda'},
  ropadium: {n:'Ropadium', k:'RP', c:'#ff3d6e', v:700,  w:0.5, r:9, t:'ruda'},
  cobalt:   {n:'Kobalt',   k:'CO', c:'#4c91ff', v:92,   w:2.2, r:4, t:'ruda'},
  nickel:   {n:'Nikl',     k:'NI', c:'#c5d0c9', v:68,   w:2.7, r:3, t:'ruda'},
  tungsten: {n:'Wolfram',  k:'WF', c:'#8f83a8', v:155,  w:5.5, r:5, t:'ruda'},
  graphite: {n:'Grafit',   k:'GR', c:'#747b84', v:42,   w:1.2, r:2, t:'ruda'},
  cryonite: {n:'Kryonit',  k:'KY', c:'#75eaff', v:185,  w:2.0, r:5, t:'ruda'},
  xenon:    {n:'Xenon',    k:'XE', c:'#a28dff', v:265,  w:0.4, r:6, t:'ruda'},
  iridium:  {n:'Iridium',  k:'IR', c:'#b5a4d8', v:310,  w:4.0, r:6, t:'ruda'},
  osmium:   {n:'Osmium',   k:'OS', c:'#d0a6ff', v:470,  w:6.5, r:7, t:'ruda'},
  // vyrobené
  water:    {n:'Voda',      k:'VO', c:'#4da3ff', v:18,   w:1,   r:1, t:'výrobek'},
  food:     {n:'Jídlo',     k:'JD', c:'#ffe28a', v:16,   w:0.5, r:1, t:'výrobek'},
  fuel:     {n:'Palivo',    k:'PA', c:'#c6ff4d', v:32,   w:1.5, r:2, t:'výrobek'},
  iron_plate:{n:'Železný plát', k:'PL', c:'#e6e9ee', v:40,  w:4,   r:2, t:'výrobek'},
  steel:    {n:'Ocel',      k:'OC', c:'#aab3c2', v:45,   w:3.5, r:2, t:'výrobek'},
  cable:    {n:'Kabel',     k:'KB', c:'#ffb36b', v:34,   w:0.5, r:2, t:'výrobek'},
  chip:     {n:'Čip',       k:'CP', c:'#6bffb0', v:85,   w:0.3, r:3, t:'výrobek'},
  alloy:    {n:'Lehká slitina', k:'SL', c:'#9fe3d0', v:78, w:1.5, r:3, t:'výrobek'},
  medkit:   {n:'Lékárnička', k:'LK', c:'#ff5a5a', v:130,  w:0.5, r:3, t:'výrobek'},
  battery:  {n:'Baterka',   k:'BT', c:'#7dff8a', v:160,  w:1,   r:3, t:'výrobek'},
  tool:     {n:'Nářadí',    k:'NR', c:'#ffffff', v:190,  w:2.5, r:3, t:'výrobek'},
  solar:    {n:'Solární panel', k:'SP', c:'#6b8cff', v:280, w:2, r:4, t:'výrobek'},
  li_battery:{n:'Li-baterie', k:'LB', c:'#ff6bb5', v:320, w:1,   r:5, t:'výrobek'},
  jewel:    {n:'Šperk',     k:'SK', c:'#ffe6a8', v:560,  w:0.3, r:6, t:'výrobek'},
  fuel_rod: {n:'Uranový článek', k:'UC', c:'#b8ff4d', v:640, w:3, r:7, t:'výrobek'},
  cpu:      {n:'Procesor',  k:'PR', c:'#00e0a0', v:780,  w:0.3, r:6, t:'výrobek'},
  polymer:  {n:'Polymer',   k:'PY', c:'#d8a56a', v:38,   w:1.1, r:2, t:'výrobek'},
  glass:    {n:'Kosmické sklo', k:'KS', c:'#a9f4ff', v:52, w:1.4, r:2, t:'výrobek'},
  composite:{n:'Kompozitní plát', k:'KP', c:'#8fd5c4', v:145, w:2.0, r:4, t:'výrobek'},
  coolant:  {n:'Chladicí směs', k:'CH', c:'#50cfff', v:112,  w:1.2, r:4, t:'výrobek'},
  oxygen:   {n:'Kyslíková náplň', k:'O2', c:'#d8f6ff', v:34, w:0.5, r:2, t:'výrobek'},
  circuit_board:{n:'Obvodová deska', k:'OD', c:'#60e6ae', v:230, w:0.8, r:4, t:'výrobek'},
  nanofiber:{n:'Nanovlákno', k:'NV', c:'#da9cff', v:275, w:0.4, r:5, t:'výrobek'},
  capacitor:{n:'Kondenzátor', k:'KD', c:'#ffcf69', v:185, w:0.8, r:4, t:'výrobek'},
  servo:    {n:'Servomotor', k:'SM', c:'#ff9868', v:340, w:3.2, r:5, t:'výrobek'},
  isotope_cell:{n:'Izotopový článek', k:'IC', c:'#b4ff72', v:620, w:1.8, r:7, t:'výrobek'},
  iridium_wire:{n:'Iridiový vodič', k:'IV', c:'#d1bcff', v:540, w:0.6, r:7, t:'výrobek'},
  cryo_gel: {n:'Kryogel',   k:'KG', c:'#7cecff', v:360, w:1.1, r:6, t:'výrobek'},
  // stroje
  drill:    {n:'Vrták',     k:'VR', c:'#ff8a3d', v:420,  w:12,  r:5, t:'stroj'},
  generator:{n:'Generátor', k:'GN', c:'#ffd400', v:780,  w:16,  r:6, t:'stroj'},
  mlaser:   {n:'Těžební laser', k:'TL', c:'#ff7a3d', v:1050, w:8, r:6, t:'stroj'},
  hydro:    {n:'Hydroponie', k:'HY', c:'#5dff6a', v:1100, w:15,  r:6, t:'stroj'},
  reactor:  {n:'Fúzní reaktor',k:'RX', c:'#ff5a00', v:1150, w:20, r:8, t:'stroj'},
  shield:   {n:'Štítový generátor', k:'SG', c:'#5aa8ff', v:1200, w:10, r:7, t:'stroj'},
  robot:    {n:'Robot',     k:'RB', c:'#d0d0ff', v:1350, w:14,  r:7, t:'stroj'},
  warp:     {n:'Warp cívka', k:'WC', c:'#c06bff', v:2400, w:18,  r:9, t:'stroj'},
  qcore:    {n:'Kvantové jádro',k:'QC', c:'#ff5a00', v:0, w:0.5, r:0, t:'vzácné', noPrint:true}
};

const RECIPES = {
  water:     {out:3, in:{ice:3}},
  food:      {out:2, in:{stone:2, iron:1}},
  fuel:      {out:2, in:{coal:2, ice:2}},
  iron_plate:{out:1, in:{iron:2}},
  steel:     {out:2, in:{iron:3, coal:2}},
  cable:     {out:4, in:{gold:1, stone:1}},
  chip:      {out:2, in:{silicon:2, copper:2}},
  alloy:     {out:2, in:{aluminum:2, titanium:1}},
  medkit:    {out:1, in:{food:2, aluminum:1, cable:1}},
  battery:   {out:1, in:{iron_plate:1, cable:2, stone:1}},
  tool:      {out:1, in:{iron_plate:2, titanium:1}},
  solar:     {out:1, in:{silicon:3, aluminum:2, cable:1}},
  li_battery:{out:1, in:{lithium:2, aluminum:1, cable:2}},
  jewel:     {out:1, in:{gold:2, platinum:1}},
  fuel_rod:  {out:2, in:{uranium:2, steel:2, lithium:1}},
  cpu:       {out:1, in:{chip:3, platinum:1, gold:1}},
  drill:     {out:1, in:{iron_plate:3, cable:2, battery:1}},
  generator: {out:1, in:{iron_plate:4, battery:2, cable:3, titanium:1}},
  mlaser:    {out:1, in:{chip:2, platinum:1, li_battery:1, steel:2}},
  hydro:     {out:1, in:{water:4, solar:2, steel:3, chip:1}},
  reactor:   {out:1, in:{titanium:3, battery:2, cable:4, diamond:1}},
  shield:    {out:1, in:{chip:2, alloy:3, battery:2, lithium:2}},
  robot:     {out:1, in:{chip:4, steel:4, battery:2, tool:1}},
  warp:      {out:1, in:{helium3:2, platinum:2, chip:3, alloy:2}},
  polymer:   {out:3, in:{coal:2, water:1}},
  glass:     {out:2, in:{silicon:2, stone:1}},
  composite: {out:1, in:{alloy:2, polymer:3, glass:1}},
  coolant:   {out:2, in:{water:3, ice:2, xenon:1}},
  oxygen:    {out:3, in:{ice:3}},
  circuit_board:{out:1, in:{chip:2, copper:3, glass:2}},
  nanofiber: {out:1, in:{polymer:2, graphite:3, aluminum:1}},
  capacitor: {out:2, in:{copper:3, nickel:2, glass:1}},
  servo:     {out:1, in:{iron_plate:2, cable:2, nickel:1, cobalt:1}},
  isotope_cell:{out:1, in:{uranium:1, graphite:3, steel:1}},
  iridium_wire:{out:2, in:{iridium:1, copper:2}},
  cryo_gel:  {out:1, in:{cryonite:2, coolant:1, polymer:1}}
};

// Vybavení lodí: deset úrovní štítů, nákladních prostorů a zbraní.
const MODULES = {};
const MODULE_RECIPES = {
  shield: [
    {iron_plate:4,battery:1},{iron_plate:6,cable:3,battery:2},{steel:6,titanium:3,battery:3},
    {steel:8,shield:1,titanium:5},{alloy:8,shield:2,generator:1},{alloy:12,li_battery:2,obsidian:5},
    {titanium:12,reactor:1,shield:3},{platinum:8,reactor:1,diamond:2},{warp:1,platinum:12,uranium:4,iridium_wire:2},
    {warp:2,reactor:2,qcore:1,ropadium:6}
  ],
  cargo: [
    {iron_plate:4,tool:1},{iron_plate:8,steel:3},{steel:8,titanium:3,tool:2},
    {alloy:8,titanium:6,drill:1},{alloy:12,drill:2,generator:1},{titanium:12,robot:2,li_battery:2},
    {platinum:8,robot:3,reactor:1,composite:4},{platinum:12,warp:1,diamond:3},{warp:2,platinum:16,ropadium:4},
    {warp:3,qcore:1,reactor:2,ropadium:8}
  ],
  weapon: [
    {iron_plate:4,cable:2},{battery:3,cable:6,titanium:2},{steel:6,mlaser:1,chip:2},
    {alloy:8,mlaser:2,generator:1},{obsidian:8,diamond:2,mlaser:2},{titanium:12,reactor:1,mlaser:3},
    {platinum:8,reactor:1,uranium:3},{warp:1,platinum:12,mlaser:4,capacitor:3},{warp:2,diamond:6,uranium:6},
    {warp:3,qcore:1,reactor:2,ropadium:8}
  ]
};
for (const [slot, prefix, color, icon, value] of [
  ['shield','Štít','#68d9ff','▣',120],['cargo','Nákladní prostor','#ffb347','▤',120],['weapon','Zbraň','#ff6b6b','✦',150]
]) for (let level=1; level<=10; level++) {
  const id=`${slot}_l${level}`;
  ITEMS[id]={n:`${prefix} úroveň ${level}`,k:icon,c:color,v:value*level*level,w:5+level*2,r:Math.min(5,Math.ceil(level/2)),t:'modul'};
  RECIPES[id]={out:1,in:MODULE_RECIPES[slot][level-1]}; MODULES[id]={slot,level};
}

// co lze koupit na trhu za $
const MARKET = ['stone','coal','ice','iron','copper','aluminum','silicon','titanium','lithium','obsidian','gold','platinum','diamond','cobalt','nickel','tungsten','graphite','cryonite','xenon','iridium','osmium'];

// co lze koupit za vzácné tokeny
const TOKEN_SHOP = [
  {id:'t_qcore', n:'Kvantové jádro ×1', d:'Potřeba na upgrade úrovně 5.', cost:6, give:{qcore:1}},
  {id:'t_rop',   n:'Ropadium ×3',      d:'Nejsilnější a nejlehčí ruda.',  cost:4, give:{ropadium:3}},
  {id:'t_dia',   n:'Diamant ×10',      d:'Svazek čistých diamantů.',      cost:3, give:{diamond:10}},
  {id:'t_reac',  n:'Fúzní reaktor ×1', d:'Hotový stroj, bez craftění.',   cost:5, give:{reactor:1}},
  {id:'t_he3',   n:'Hélium-3 ×4',      d:'Palivo pro warp cívky.',         cost:4, give:{helium3:4}},
  {id:'t_urn',   n:'Uran ×6',          d:'Radioaktivní svazek.',          cost:3, give:{uranium:6}},
  {id:'t_warp',  n:'Warp cívka ×1',    d:'Hotový stroj nejvyšší třídy.',  cost:7, give:{warp:1}},
  {id:'t_slot',  n:'3D tiskárna – další slot', d:'Tiskni více věcí najednou.', cost:null, slot:true}
];

const SHIP_LEVELS = [
  {mk:1, n:'Kurýr',    spd:1.00, cap:150,  hull:100,  arm:0,  atk:5,   fuel:1.00, price:0,        tok:0},
  {mk:2, n:'Nosič',    spd:1.25, cap:260,  hull:140,  arm:2,  atk:8,   fuel:0.95, price:2500,     tok:0},
  {mk:3, n:'Skokan',   spd:1.55, cap:420,  hull:200,  arm:4,  atk:13,  fuel:0.90, price:9000,     tok:0},
  {mk:4, n:'Strážce',  spd:1.90, cap:650,  hull:280,  arm:7,  atk:20,  fuel:0.86, price:25000,    tok:0},
  {mk:5, n:'Meteor',   spd:2.35, cap:950,  hull:380,  arm:10, atk:30,  fuel:0.82, price:65000,    tok:0},
  {mk:6, n:'Titán',    spd:2.90, cap:1400, hull:520,  arm:14, atk:44,  fuel:0.78, price:150000,   tok:0},
  {mk:7, n:'Komodor',  spd:3.60, cap:2000, hull:700,  arm:19, atk:62,  fuel:0.74, price:340000,   tok:0},
  {mk:8, n:'Pulsar',   spd:4.40, cap:2900, hull:950,  arm:25, atk:85,  fuel:0.70, price:750000,   tok:5},
  {mk:9, n:'Kvazar',   spd:5.40, cap:4200, hull:1300, arm:32, atk:115, fuel:0.66, price:1600000,  tok:12},
  {mk:10,n:'Monolit',  spd:6.80, cap:6000, hull:1800, arm:40, atk:160, fuel:0.60, price:3500000,  tok:25},
  {mk:11,n:'Obsidian',   spd:8.40, cap:8000,  hull:2400, arm:48, atk:210, fuel:0.57, price:7000000,   tok:30},
  {mk:12,n:'Fénix',      spd:10.20,cap:10500, hull:3200, arm:58, atk:280, fuel:0.54, price:16000000,  tok:45},
  {mk:13,n:'Hyperion',   spd:12.50,cap:14000, hull:4300, arm:70, atk:370, fuel:0.51, price:36000000,  tok:65},
  {mk:14,n:'Astra',      spd:15.30,cap:19000, hull:5800, arm:84, atk:490, fuel:0.48, price:80000000,  tok:90},
  {mk:15,n:'Nekonečno',  spd:18.80,cap:26000, hull:7800, arm:100,atk:650, fuel:0.44, price:160000000, tok:120},
  {mk:16,n:'Prometheus', capital:'prometheus',spd:21.5,cap:52000,hull:18000,arm:180,atk:1250,fuel:.40,price:850000000,tok:350},
  {mk:17,n:'Odyssey',capital:'odyssey',spd:23.5,cap:90000,hull:28000,arm:260,atk:1900,fuel:.35,price:1800000000,tok:700}
];
const SHIP_ROLES = {
  cargo:{n:'Nákladní',slots:['shield','cargo'],spd:1,cap:1.35,hull:1,arm:1,atk:.65,fuel:1},
  defense:{n:'Obranná',slots:['shield','weapon'],spd:.9,cap:.35,hull:1.45,arm:1.55,atk:1.5,fuel:1.15},
  mining:{n:'Těžební',slots:['cargo','weapon'],spd:1.05,cap:.8,hull:.95,arm:1,atk:1.2,fuel:.95}
};
const SHIPS = SHIP_LEVELS.flatMap(base => Object.entries(SHIP_ROLES).map(([role, cfg]) => ({
  ...base, role, roleName:base.capital?'Mateřská':cfg.n, slots:base.capital?['shield','cargo','weapon']:cfg.slots, n:base.capital?base.n:`${cfg.n} ${base.n}`,
  spd:+(base.spd*cfg.spd).toFixed(2), cap:Math.round(base.cap*cfg.cap),
  hull:Math.round(base.hull*cfg.hull), arm:Math.round(base.arm*cfg.arm), atk:+(base.atk*cfg.atk).toFixed(1), fuel:+(base.fuel*cfg.fuel).toFixed(2),
  price:base.mk===1?0:Math.round(base.price*(role==='cargo'?1:role==='defense'?1.1:.95)), tok:base.tok
})));

// upgrady lodí: 5 úrovní, každá potřebuje materiály ($ se škáluje podle Mk lodi)
const UPG = {
  eng:   {n:'Motor',   d:'+12 % rychlost, −7 % palivo / úroveň',
          mats:[{iron_plate:4,battery:1},{iron_plate:6,battery:2,titanium:2},{generator:1,titanium:6,fuel:4},{generator:2,gold:6,li_battery:2},{reactor:1,diamond:2,fuel_rod:2}]},
  cargo: {n:'Nákladní prostor', d:'+15 % nosnost / úroveň',
          mats:[{iron_plate:5},{iron_plate:8,tool:1},{titanium:8,tool:2,steel:4},{drill:1,titanium:10,alloy:4},{drill:2,titanium:12,robot:1}]},
  armor: {n:'Pancíř',  d:'+12 % trup, +2 odolnost / úroveň',
          mats:[{iron_plate:6},{iron_plate:10,titanium:3},{titanium:8,obsidian:4,steel:6},{titanium:12,obsidian:8,tool:2,alloy:6},{obsidian:15,diamond:3,shield:1}]},
  weap:  {n:'Zbraně',  d:'+15 % útok / úroveň',
          mats:[{iron_plate:4,battery:1},{battery:3,cable:6,titanium:2},{generator:1,obsidian:4,chip:4},{generator:2,diamond:2,obsidian:6,cpu:1},{reactor:1,diamond:4,uranium:3}]}
};
const UPG_MAX = 5;

// Globální technologie, které se vztahují na celou flotilu.
const TECH_MAX = 5;
const TECH = {
  contracts: {n:'Obchodní síť', d:'+10 % odměna ze zakázek / úroveň', cost:[2000,8000,25000,80000,250000], mats:[{cable:6,iron_plate:4},{steel:8,chip:4},{gold:8,cpu:1,battery:6},{jewel:2,cpu:3,steel:15},{warp:1,cpu:5,platinum:15}]},
  fleetSpeed: {n:'Synchronizované motory', d:'+6 % rychlost všech lodí / úroveň', cost:[3000,10000,35000,100000,300000], mats:[{battery:8,cable:8},{generator:1,titanium:8},{li_battery:2,alloy:8,chip:5},{reactor:1,diamond:2,li_battery:3},{warp:1,helium3:4,cpu:3}]},
  doubleOre: {n:'Dvojitý sběr', d:'+8 % šance vytěžit 2 kusy místo 1 / úroveň', cost:[4000,15000,45000,140000,400000], mats:[{drill:1,battery:4},{mlaser:1,titanium:8},{mlaser:2,diamond:2,chip:6},{reactor:1,uranium:4,helium3:2},{warp:1,ropadium:6,platinum:8}]}
};

// nepřátelé podle tieru
const ENEMIES = [
  {n:'Šrotový dron',        hp:30,   atk:6,   bounty:60},
  {n:'Vesmírný pirát',      hp:90,   atk:14,  bounty:200},
  {n:'Nájezdník',           hp:220,  atk:28,  bounty:600},
  {n:'Válečná loď Tharnů',  hp:520,  atk:55,  bounty:1800},
  {n:'Dreadnought',         hp:1200, atk:110, bounty:6000}
];

// planety: r = vzdálenost od základny, d = nebezpečí 0–5
const PLANETS = [
  {id:0, n:'AURELIA',      sp:'Člověk',     r:1.0,  a:20,  d:0, c:'#9ec9ff', wants:['stone','iron','food','iron_plate','coal','water','copper','graphite','nickel']},
  {id:1, n:'KEPLER PRIME', sp:'Člověk',     r:1.6,  a:110, d:0, c:'#9ec9ff', wants:['food','iron_plate','cable','tool','medkit','water','steel','polymer','glass','oxygen']},
  {id:2, n:'ZYX-9',        sp:'Zorgové',    r:2.1,  a:200, d:0, c:'#8dff7a', wants:['iron','titanium','battery','copper','aluminum','solar','cobalt','nickel','circuit_board']},
  {id:3, n:'NOVÁ PRAHA',   sp:'Člověk',     r:2.6,  a:300, d:0, c:'#9ec9ff', wants:['food','tool','battery','iron','water','medkit','steel','solar','polymer','glass','capacitor']},
  {id:4, n:'VORLAX',       sp:'Vorlaxané',  r:3.2,  a:55,  d:1, c:'#ff9bd6', wants:['titanium','gold','cable','lithium','jewel','tungsten','cobalt','composite']},
  {id:5, n:'HELIOS PORT',  sp:'Člověk',     r:3.7,  a:160, d:1, c:'#9ec9ff', wants:['drill','generator','iron_plate','food','steel','robot','fuel','servo','coolant']},
  {id:6, n:'QUOR',         sp:'Quorijci',   r:4.2,  a:245, d:1, c:'#ffcf6b', wants:['obsidian','battery','tool','lithium','li_battery','chip','cryonite','nanofiber','iridium_wire']},
  {id:7, n:'MIRA',         sp:'Lumijci',    r:4.7,  a:340, d:1, c:'#fff27a', wants:['gold','cable','diamond','platinum','jewel','solar','glass','composite']},
  {id:8, n:'KRYOS',        sp:'Kryosané',   r:5.2,  a:85,  d:2, c:'#7ae7ff', wants:['titanium','generator','tool','ice','fuel','alloy','cryonite','xenon','coolant','cryo_gel']},
  {id:9, n:'TERRA NOVA',   sp:'Člověk',     r:5.7,  a:190, d:2, c:'#9ec9ff', wants:['food','drill','generator','water','hydro','medkit','polymer','coolant','servo']},
  {id:10,n:'THARN',        sp:'Tharnové',   r:6.2,  a:275, d:2, c:'#ff6b4a', wants:['obsidian','drill','battery','steel','uranium','robot','tungsten','cobalt','isotope_cell']},
  {id:11,n:'ODIN STATION', sp:'Člověk',     r:6.7,  a:15,  d:2, c:'#9ec9ff', wants:['tool','generator','iron_plate','steel','chip','robot','circuit_board','nanofiber','capacitor']},
  {id:12,n:'SYL',          sp:'Sylfidi',    r:7.2,  a:130, d:3, c:'#c59bff', wants:['diamond','gold','cable','platinum','jewel','cpu','iridium','xenon','iridium_wire']},
  {id:13,n:'BRAXIS',       sp:'Braxové',    r:7.7,  a:225, d:3, c:'#ff8a3d', wants:['obsidian','reactor','drill','uranium','shield','mlaser','osmium','iridium','isotope_cell','cryo_gel']},
  {id:14,n:'ELYSIUM',      sp:'Člověk',     r:8.2,  a:320, d:3, c:'#9ec9ff', wants:['food','battery','generator','solar','hydro','li_battery','oxygen','composite','coolant']},
  {id:15,n:'NYX-3',        sp:'Nyxové',     r:8.7,  a:70,  d:3, c:'#9a7bff', wants:['titanium','diamond','generator','cpu','platinum','helium3','xenon','iridium','cryonite']},
  {id:16,n:'OMEGA PRIME',  sp:'Člověk',     r:9.3,  a:170, d:4, c:'#9ec9ff', wants:['generator','reactor','tool','shield','cpu','fuel_rod','isotope_cell','circuit_board','servo']},
  {id:17,n:'VEGA-K',       sp:'Vegané',     r:9.8,  a:255, d:4, c:'#7affc4', wants:['ropadium','diamond','helium3','platinum','tungsten','osmium','nanofiber']},
  {id:18,n:'UR-LUMA',      sp:'Urlumové',   r:10.4, a:35,  d:4, c:'#ffe27a', wants:['ropadium','reactor','obsidian','uranium','helium3','iridium','isotope_cell','iridium_wire']},
  {id:19,n:'SHADE',        sp:'Stínové',    r:10.9, a:145, d:5, c:'#b0b0c8', wants:['ropadium','reactor','diamond','warp','helium3','osmium','xenon','cryo_gel']},
  {id:20,n:'ZENITH',       sp:'Člověk',     r:11.5, a:300, d:5, c:'#9ec9ff', wants:['reactor','generator','ropadium','warp','fuel_rod','shield','isotope_cell','coolant']},
  {id:21,n:'HORIZON',      sp:'Horizontci', r:12.0, a:215, d:5, c:'#ff3d6e', wants:['ropadium','reactor','diamond','warp','helium3','cpu','osmium','iridium_wire','cryo_gel']}
];

// množství v objednávkách [min,max]
const QTY = {
  stone:[15,60], coal:[12,50], ice:[12,50], iron:[10,45], copper:[8,36], aluminum:[8,32], silicon:[6,28],
  titanium:[4,20], lithium:[4,16], obsidian:[3,14], gold:[3,14], platinum:[2,10], diamond:[1,6],
  uranium:[1,5], helium3:[1,4], ropadium:[1,3],
  cobalt:[3,15], nickel:[4,18], tungsten:[2,8], graphite:[6,24], cryonite:[2,8], xenon:[1,4], iridium:[1,4], osmium:[1,3],
  water:[10,45], food:[8,40], fuel:[8,30], iron_plate:[4,20], steel:[6,26], cable:[6,30], chip:[4,18], alloy:[4,16],
  medkit:[3,14], battery:[2,10], tool:[2,8], solar:[2,8], li_battery:[2,8], jewel:[1,5], fuel_rod:[2,8], cpu:[1,5],
  drill:[1,4], generator:[1,3], mlaser:[1,3], hydro:[1,3], reactor:[1,2], shield:[1,3], robot:[1,3], warp:[1,2],
  polymer:[4,20], glass:[4,18], composite:[2,10], coolant:[2,8], oxygen:[6,24], circuit_board:[1,6], nanofiber:[1,6],
  capacitor:[2,10], servo:[1,4], isotope_cell:[1,3], iridium_wire:[1,5], cryo_gel:[1,4]
};

// asteroidy při těžbě
const ROCKS = [
  {id:'stone',    wt:24, hard:1.0, k:0.30, sz:[28,60]},
  {id:'coal',     wt:14, hard:1.0, k:0.28, sz:[26,54]},
  {id:'ice',      wt:12, hard:0.8, k:0.28, sz:[26,54]},
  {id:'iron',     wt:22, hard:1.2, k:0.26, sz:[26,56]},
  {id:'copper',   wt:18, hard:1.4, k:0.24, sz:[24,52]},
  {id:'aluminum', wt:14, hard:1.5, k:0.22, sz:[24,50]},
  {id:'silicon',  wt:10, hard:1.7, k:0.20, sz:[22,48]},
  {id:'titanium', wt:12, hard:2.0, k:0.16, sz:[24,50]},
  {id:'lithium',  wt:7,  hard:2.0, k:0.14, sz:[22,44]},
  {id:'gold',     wt:14, hard:2.2, k:0.10, sz:[22,44]},
  {id:'obsidian', wt:10, hard:2.6, k:0.11, sz:[22,46]},
  {id:'platinum', wt:5,  hard:3.2, k:0.09, sz:[20,38]},
  {id:'diamond',  wt:8,  hard:4.0, k:0.08, sz:[18,34]},
  {id:'uranium',  wt:3,  hard:5.0, k:0.07, sz:[18,32]},
  {id:'helium3',  wt:2,  hard:6.0, k:0.07, sz:[16,30]},
  {id:'ropadium', wt:2.4,hard:8.0, k:0.06, sz:[16,28]},
  {id:'cobalt',   wt:8,  hard:2.2, k:0.18, sz:[23,48]},
  {id:'nickel',   wt:11, hard:1.8, k:0.21, sz:[24,52]},
  {id:'tungsten', wt:5,  hard:3.2, k:0.11, sz:[20,40]},
  {id:'graphite', wt:13, hard:1.5, k:0.20, sz:[24,52]},
  {id:'cryonite', wt:4,  hard:3.0, k:0.12, sz:[20,40]},
  {id:'xenon',    wt:2,  hard:5.4, k:0.07, sz:[17,32]},
  {id:'iridium',  wt:3,  hard:4.2, k:0.08, sz:[18,34]},
  {id:'osmium',   wt:1.5,hard:6.2, k:0.055,sz:[16,29]}
];
