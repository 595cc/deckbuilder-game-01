// LANTERNFALL — single-file build of src/*.js so the game opens from file:// (ES modules are blocked there).
// Source of truth stays in src/; this file is their concatenation in dependency order with import/export stripped.
(() => {
'use strict';

// ----- src/rng.js -----
// Seeded randomness: every run is reproducible from its seed word.
function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
class Rng {
  constructor(seedText) { this.state = hashSeed(String(seedText)) || 1; }
  next() {
    let t = this.state += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  chance(p) { return this.next() < p; }
}
const SEED_WORDS = ['ember', 'tide', 'brass', 'hollow', 'salt', 'lantern', 'abyss', 'choir', 'rust', 'pearl'];


// ----- src/cards.js -----
// Every card the keeper can carry. Effects are data; combat.js interprets them.
// fx keys: dmg, hits, block, draw, energy, heal, vuln, weak, brine, strength,
// thorns, all (hits every enemy), random (hits random enemies), exhaust, selfHp.
const CARDS = {
  spark_jab:    { name: 'Spark Jab',     cost: 1, type: 'attack', rarity: 'starter', art: 'spark',
                  text: 'Deal <b>6</b> damage.', fx: { dmg: 6 }, up: { dmg: 9 } },
  guard_wick:   { name: 'Guard Wick',    cost: 1, type: 'skill', rarity: 'starter', art: 'shield',
                  text: 'Gain <b>5</b> Block.', fx: { block: 5 }, up: { block: 8 } },
  cinder_arc:   { name: 'Cinder Arc',    cost: 1, type: 'attack', rarity: 'common', art: 'arc',
                  text: 'Deal <b>4</b> damage <b>twice</b>.', fx: { dmg: 4, hits: 2 }, up: { dmg: 6 } },
  harpoon_lunge:{ name: 'Harpoon Lunge', cost: 1, type: 'attack', rarity: 'common', art: 'harpoon',
                  text: 'Deal <b>8</b> damage. Apply <b>1 Vulnerable</b>.', fx: { dmg: 8, vuln: 1 }, up: { dmg: 11 } },
  lantern_swing:{ name: 'Lantern Swing', cost: 1, type: 'attack', rarity: 'common', art: 'lantern',
                  text: 'Deal <b>6</b> damage to <b>ALL</b> enemies.', fx: { dmg: 6, all: true }, up: { dmg: 9 } },
  tide_cutter:  { name: 'Tide Cutter',   cost: 1, type: 'attack', rarity: 'common', art: 'wave',
                  text: 'Deal <b>5</b> damage. Draw <b>1</b> card.', fx: { dmg: 5, draw: 1 }, up: { dmg: 8 } },
  sunken_brand: { name: 'Sunken Brand',  cost: 1, type: 'attack', rarity: 'common', art: 'brand',
                  text: 'Deal <b>5</b> damage. Apply <b>3 Brine</b>.', fx: { dmg: 5, brine: 3 }, up: { brine: 5 } },
  undertow:     { name: 'Undertow',      cost: 1, type: 'attack', rarity: 'common', art: 'undertow',
                  text: 'Deal <b>7</b> damage. Apply <b>1 Weak</b>.', fx: { dmg: 7, weak: 1 }, up: { dmg: 10 } },
  oilskin:      { name: 'Oilskin Coat',  cost: 1, type: 'skill', rarity: 'common', art: 'coat',
                  text: 'Gain <b>8</b> Block.', fx: { block: 8 }, up: { block: 12 } },
  second_wind:  { name: 'Second Wind',   cost: 1, type: 'skill', rarity: 'common', art: 'wind',
                  text: 'Draw <b>2</b> cards.', fx: { draw: 2 }, up: { draw: 3 } },
  trim_wick:    { name: 'Trim the Wick', cost: 0, type: 'skill', rarity: 'common', art: 'wick',
                  text: 'Gain <b>1</b> Energy. Draw <b>1</b>. <b>Exhaust</b>.', fx: { energy: 1, draw: 1, exhaust: true }, up: { energy: 2 } },
  needle_thread:{ name: 'Needle & Thread', cost: 0, type: 'attack', rarity: 'common', art: 'needle',
                  text: 'Deal <b>3</b> damage <b>twice</b>.', fx: { dmg: 3, hits: 2 }, up: { dmg: 4 } },
  ember_rain:   { name: 'Ember Rain',    cost: 1, type: 'attack', rarity: 'uncommon', art: 'rain',
                  text: 'Deal <b>3</b> damage to a <b>random</b> enemy <b>3</b> times.', fx: { dmg: 3, hits: 3, random: true }, up: { hits: 4 } },
  riptide:      { name: 'Riptide Answer', cost: 1, type: 'attack', rarity: 'uncommon', art: 'riptide',
                  text: 'Deal <b>9</b> damage. If the enemy intends to attack, deal <b>6</b> more.', fx: { dmg: 9, bonusVsAttack: 6 }, up: { dmg: 12 } },
  glass_shard:  { name: 'Glass Shard',   cost: 1, type: 'attack', rarity: 'uncommon', art: 'shard',
                  text: 'Deal <b>14</b> damage. Lose <b>2</b> HP.', fx: { dmg: 14, selfHp: 2 }, up: { dmg: 18 } },
  salt_circle:  { name: 'Salt Circle',   cost: 2, type: 'skill', rarity: 'uncommon', art: 'circle',
                  text: 'Gain <b>14</b> Block.', fx: { block: 14 }, up: { block: 19 } },
  mist_veil:    { name: 'Mist Veil',     cost: 1, type: 'skill', rarity: 'uncommon', art: 'mist',
                  text: 'Gain <b>6</b> Block. Apply <b>1 Weak</b> to <b>ALL</b> enemies.', fx: { block: 6, weak: 1, all: true }, up: { block: 9 } },
  deep_breath:  { name: 'Deep Breath',   cost: 1, type: 'skill', rarity: 'uncommon', art: 'breath',
                  text: 'Heal <b>5</b> HP. <b>Exhaust</b>.', fx: { heal: 5, exhaust: true }, up: { heal: 8 } },
  anchor_stance:{ name: 'Anchor Stance', cost: 1, type: 'skill', rarity: 'uncommon', art: 'anchor',
                  text: 'Gain <b>7</b> Block and <b>1 Strength</b>.', fx: { block: 7, strength: 1 }, up: { block: 10 } },
  brass_heart:  { name: 'Brass Heart',   cost: 1, type: 'power', rarity: 'uncommon', art: 'heart',
                  text: 'Gain <b>2 Strength</b>.', fx: { strength: 2, power: true }, up: { strength: 3 } },
  thorn_hull:   { name: 'Thorn Hull',    cost: 1, type: 'power', rarity: 'uncommon', art: 'thorn',
                  text: 'Gain <b>3 Thorns</b>: attackers take 3 back.', fx: { thorns: 3, power: true }, up: { thorns: 5 } },
  bell_strike:  { name: 'Bell Strike',   cost: 2, type: 'attack', rarity: 'rare', art: 'bell',
                  text: 'Deal <b>17</b> damage. Apply <b>2 Vulnerable</b>.', fx: { dmg: 17, vuln: 2 }, up: { dmg: 23 } },
  flare_burst:  { name: 'Flare Burst',   cost: 2, type: 'attack', rarity: 'rare', art: 'flare',
                  text: 'Deal <b>13</b> damage to <b>ALL</b> enemies. <b>Exhaust</b>.', fx: { dmg: 13, all: true, exhaust: true }, up: { dmg: 17 } },
  everburn:     { name: 'Everburn',      cost: 2, type: 'power', rarity: 'rare', art: 'everburn',
                  text: 'At the start of your turn, gain <b>5 Block</b>.', fx: { turnBlock: 5, power: true }, up: { turnBlock: 7 } },
  tide_mind:    { name: 'Tide Mind',     cost: 2, type: 'power', rarity: 'rare', art: 'mind',
                  text: 'Draw <b>1</b> extra card each turn.', fx: { turnDraw: 1, power: true }, up: { cost: 1 } },
  keepers_oath: { name: "Keeper's Oath", cost: 1, type: 'skill', rarity: 'rare', art: 'oath',
                  text: 'Gain <b>1</b> Energy and <b>2 Strength</b>. <b>Exhaust</b>.', fx: { energy: 1, strength: 2, exhaust: true }, up: { strength: 3 } },
};

const STARTER_DECK = [
  'spark_jab', 'spark_jab', 'spark_jab', 'spark_jab',
  'guard_wick', 'guard_wick', 'guard_wick', 'guard_wick',
  'harpoon_lunge', 'lantern_swing',
];

const RELICS = {
  brass_compass: { name: 'Brass Compass', ico: '🧭', text: 'Draw 1 extra card on your first turn of each fight.' },
  salt_locket:   { name: 'Salt Locket', ico: '🐚', text: '+8 Max HP, and heal 8 now.' },
  ember_wick:    { name: 'Ember Wick', ico: '🔥', text: 'Your first Attack each fight deals +4 damage.' },
  tide_pearl:    { name: 'Tide Pearl', ico: '🫧', text: 'Gain 1 extra Energy on your first turn of each fight.' },
  iron_lung:     { name: 'Iron Lung', ico: '🫁', text: 'Heal 3 HP after each fight.' },
  glass_eye:     { name: 'Glass Eye', ico: '👁️', text: 'Enemies start each fight with 1 Vulnerable.' },
  anchor_charm:  { name: 'Anchor Charm', ico: '⚓', text: 'Start each fight with 5 Block.' },
  moth_jar:      { name: 'Moth Jar', ico: '🫙', text: 'Gain a random potion after each elite fight.' },
};

const POTIONS = {
  ember_flask: { name: 'Ember Flask', ico: '🧪', text: 'Deal 14 damage to an enemy.', fx: { dmg: 14 }, targeted: true },
  tonic:       { name: 'Keeper Tonic', ico: '🍶', text: 'Heal 12 HP.', fx: { heal: 12 } },
  surge:       { name: 'Surge Draught', ico: '⚡', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  mist:        { name: 'Mist Phial', ico: '🌫️', text: 'Gain 14 Block.', fx: { block: 14 } },
};

function cardDef(id, upgraded) {
  const base = CARDS[id];
  if (!upgraded) return { id, ...base, upgraded: false };
  const fx = { ...base.fx, ...(base.up || {}) };
  let text = base.text;
  for (const [k, v] of Object.entries(base.up || {})) {
    if (k === 'cost') continue;
    text = text.replace(new RegExp(`<b>${base.fx[k]}</b>`), `<b>${v}</b>`);
  }
  const cost = base.up && base.up.cost !== undefined ? base.up.cost : base.cost;
  return { id, ...base, fx, text, cost, name: base.name + '+', upgraded: true };
}

function rewardPool(rng, count, ownedIds) {
  const pool = Object.entries(CARDS)
    .filter(([, c]) => c.rarity !== 'starter')
    .map(([id, c]) => ({ id, w: c.rarity === 'rare' ? 1 : c.rarity === 'uncommon' ? 3 : 6 }));
  const out = [];
  while (out.length < count && pool.length) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let roll = rng.next() * total;
    let idx = 0;
    while (roll > pool[idx].w) { roll -= pool[idx].w; idx++; }
    out.push(pool.splice(idx, 1)[0].id);
  }
  return out;
}


// ----- src/enemies.js -----
// The drowned things of the tower. Each enemy cycles a pattern of intents;
// the intent bubble always tells the truth about the coming turn.
const ENEMIES = {
  brine_hound: {
    name: 'Brine Hound', hp: [26, 32], art: 'hound', scale: 1,
    pattern: [
      { kind: 'attack', dmg: 7, label: 'Bite' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Snap Snap' },
      { kind: 'buff', strength: 2, label: 'Shake Off' },
    ],
  },
  lantern_moth: {
    name: 'Lantern Moth', hp: [18, 23], art: 'moth', scale: 0.92,
    pattern: [
      { kind: 'attack', dmg: 6, label: 'Wing Buffet' },
      { kind: 'debuff', weak: 1, label: 'Dust Veil' },
      { kind: 'attack', dmg: 9, label: 'Dive' },
    ],
  },
  rust_crab: {
    name: 'Rust Crab', hp: [34, 42], art: 'crab', scale: 1.05,
    pattern: [
      { kind: 'defend', block: 9, label: 'Shell Up' },
      { kind: 'attack', dmg: 10, label: 'Claw Shear' },
      { kind: 'attack', dmg: 7, label: 'Scuttle' },
    ],
  },
  glass_eel: {
    name: 'Glass Eel', hp: [24, 30], art: 'eel', scale: 1,
    pattern: [
      { kind: 'attack', dmg: 4, hits: 3, label: 'Needle Coils' },
      { kind: 'debuff', vuln: 1, label: 'Static Skin' },
      { kind: 'attack', dmg: 11, label: 'Lunge' },
    ],
  },
  salt_wraith: {
    name: 'Salt Wraith', hp: [30, 38], art: 'wraith', scale: 1.02,
    pattern: [
      { kind: 'attack', dmg: 8, label: 'Cold Grasp' },
      { kind: 'defend', block: 7, strength: 1, label: 'Gather Salt' },
      { kind: 'attack', dmg: 13, label: 'Wail' },
    ],
  },
  pale_angler: {
    name: 'Pale Angler', hp: [36, 44], art: 'angler', scale: 1.1,
    pattern: [
      { kind: 'debuff', weak: 1, vuln: 1, label: 'False Light' },
      { kind: 'attack', dmg: 14, label: 'Jaw Snap' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Thrash' },
    ],
  },
  choir_teeth: {
    name: 'Choir of Teeth', hp: [52, 60], art: 'choir', scale: 1.18, elite: true,
    pattern: [
      { kind: 'attack', dmg: 6, hits: 3, label: 'Harmony of Bites' },
      { kind: 'buff', strength: 2, label: 'Crescendo' },
      { kind: 'attack', dmg: 16, label: 'Final Note' },
      { kind: 'defend', block: 12, label: 'Closed Mouths' },
    ],
  },
  bellringer: {
    name: 'Drowned Bellringer', hp: [58, 66], art: 'bellringer', scale: 1.2, elite: true,
    pattern: [
      { kind: 'attack', dmg: 12, label: 'Toll' },
      { kind: 'debuff', weak: 2, label: 'Deafening' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Double Toll' },
      { kind: 'buff', strength: 3, label: 'Pull the Rope' },
    ],
  },
  hollow_keeper: {
    name: 'The Hollow Keeper', hp: [112, 112], art: 'hollow', scale: 1.34, boss: true,
    pattern: [
      { kind: 'attack', dmg: 13, label: 'Extinguish' },
      { kind: 'defend', block: 14, strength: 2, label: 'Raise the Dark' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Three Tolls' },
      { kind: 'debuff', vuln: 2, weak: 1, label: 'Cold Between' },
      { kind: 'attack', dmg: 19, label: 'Last Light' },
    ],
  },
};

function encounterFor(rng, row, kind) {
  if (kind === 'boss') return ['hollow_keeper'];
  if (kind === 'elite') return [rng.pick(['choir_teeth', 'bellringer'])];
  const early = [['brine_hound'], ['lantern_moth', 'lantern_moth'], ['rust_crab'], ['glass_eel'], ['brine_hound', 'lantern_moth']];
  const mid = [['salt_wraith'], ['pale_angler'], ['glass_eel', 'brine_hound'], ['rust_crab', 'lantern_moth'], ['salt_wraith', 'lantern_moth']];
  const late = [['pale_angler', 'glass_eel'], ['salt_wraith', 'brine_hound'], ['pale_angler'], ['rust_crab', 'salt_wraith']];
  if (row <= 2) return rng.pick(early);
  if (row <= 5) return rng.pick(mid);
  return rng.pick(late);
}

function intentText(intent, enemy) {
  const str = enemy.status.strength || 0;
  if (intent.kind === 'attack') {
    let dmg = intent.dmg + str;
    if (enemy.status.weak) dmg = Math.floor(dmg * 0.75);
    return { icon: '⚔️', main: intent.hits > 1 ? `${dmg}×${intent.hits}` : `${dmg}`, sub: intent.label, hostile: true };
  }
  if (intent.kind === 'defend') return { icon: '🛡️', main: `${intent.block}`, sub: intent.label, hostile: false };
  if (intent.kind === 'buff') return { icon: '⬆️', main: `+${intent.strength} Str`, sub: intent.label, hostile: false };
  return { icon: '🌀', main: 'Hex', sub: intent.label, hostile: true };
}


// ----- src/map.js -----
// The tower chart: nine landings from the flooded gate to the Hollow Keeper.
// Rows run bottom (row 0, the gate) to top (row 8, the boss).
const NODE_META = {
  start: { ico: '🚪', label: 'Gate' },
  battle: { ico: '⚔️', label: 'Fight' },
  elite: { ico: '💀', label: 'Elite' },
  rest: { ico: '🏮', label: 'Lantern Rest' },
  shop: { ico: '🪙', label: 'Tide Trader' },
  event: { ico: '❓', label: 'Strange Water' },
  boss: { ico: '🕯️', label: 'The Hollow Keeper' },
};

function generateMap(rng) {
  const rows = [];
  const kindsByRow = [
    ['start'],
    ['battle', 'battle', 'battle'],
    ['battle', 'event', 'battle'],
    ['battle', 'elite', 'shop', 'battle'],
    ['event', 'battle', 'rest', 'battle'],
    ['elite', 'battle', 'battle', 'shop'],
    ['battle', 'event', 'elite', 'battle'],
    ['rest', 'rest'],
    ['boss'],
  ];
  kindsByRow.forEach((kinds, row) => {
    const shuffled = row === 0 || row === 8 ? kinds : rng.shuffle(kinds);
    rows.push(shuffled.map((kind, col) => ({
      id: `${row}-${col}`, row, col, kind,
      x: 0, y: 0, next: [], done: false,
    })));
  });
  // Lay out: x spreads across the board, y climbs. Slight seeded wobble.
  const W = 920, H = 690;
  for (const rowNodes of rows) {
    rowNodes.forEach((node, i) => {
      const spread = rowNodes.length === 1 ? 0.5 : 0.16 + 0.68 * (i / (rowNodes.length - 1));
      node.x = W * spread + (node.row > 0 && node.row < 8 ? rng.int(-26, 26) : 0);
      node.y = H - 68 - node.row * ((H - 120) / 8) + (node.row > 0 && node.row < 8 ? rng.int(-9, 9) : 0);
    });
  }
  // Edges: each node reaches 1-2 nodes above it; every node above is reachable.
  for (let r = 0; r < rows.length - 1; r++) {
    const below = rows[r], above = rows[r + 1];
    for (const node of below) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const up of above) {
      if (!below.some(n => n.next.includes(up.id))) {
        const nearest = [...below].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  const byId = {};
  for (const rowNodes of rows) for (const n of rowNodes) byId[n.id] = n;
  return { rows, byId };
}


// ----- src/art.js -----
// Original vector art, drawn in code: the keeper, the drowned things, card glyphs.
const DEFS = `<defs>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe9b0" stop-opacity=".95"/>
    <stop offset="45%" stop-color="#ffb35c" stop-opacity=".55"/>
    <stop offset="100%" stop-color="#ffb35c" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2e6b7a"/><stop offset="100%" stop-color="#123a47"/>
  </linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffd98f"/><stop offset="100%" stop-color="#a8742a"/>
  </linearGradient>
</defs>`;

function keeperArt(size = 210) {
  return `<svg width="${size}" height="${size * 1.18}" viewBox="0 0 200 236">${DEFS}
  <ellipse cx="100" cy="222" rx="62" ry="10" fill="rgba(0,0,0,.45)"/>
  <circle cx="152" cy="96" r="58" fill="url(#glow)"/>
  <path d="M100 34 C74 34 60 58 62 84 L52 214 Q100 228 148 214 L138 84 C140 58 126 34 100 34Z" fill="url(#cloak)"/>
  <path d="M100 34 C74 34 60 58 62 84 L58 150 Q100 164 142 150 L138 84 C140 58 126 34 100 34Z" fill="#1d4c5c" opacity=".65"/>
  <path d="M62 92 Q40 130 44 168 L62 166 Q60 128 72 100Z" fill="#17414f"/>
  <path d="M138 92 Q158 116 156 140 L140 142 Q138 116 128 100Z" fill="#17414f"/>
  <circle cx="100" cy="72" r="27" fill="#0a2a36"/>
  <path d="M73 72 a27 27 0 0 1 54 0 l4 14 q-31 -12 -62 0Z" fill="#2e6b7a"/>
  <circle cx="91" cy="76" r="3.4" fill="#ffd98f"/><circle cx="109" cy="76" r="3.4" fill="#ffd98f"/>
  <path d="M70 118 Q100 132 130 118 L126 138 Q100 148 74 138Z" fill="url(#brass)"/>
  <circle cx="100" cy="128" r="7" fill="#ffe9b0" stroke="#8a5f1c" stroke-width="2"/>
  <g>
    <path d="M152 52 q10 -14 0 -24" stroke="#8a6f3e" stroke-width="4" fill="none"/>
    <rect x="136" y="52" width="32" height="8" rx="3" fill="url(#brass)"/>
    <rect x="138" y="60" width="28" height="44" rx="6" fill="#3a2a10" stroke="#c9a45c" stroke-width="2.5"/>
    <rect x="143" y="65" width="18" height="34" rx="4" fill="#ffca6b"/>
    <path d="M152 72 q7 10 0 20 q-7 -10 0 -20" fill="#fff3cf"/>
    <rect x="136" y="104" width="32" height="8" rx="3" fill="url(#brass)"/>
  </g>
  <path d="M52 214 Q100 228 148 214 L146 222 Q100 234 54 222Z" fill="#0d2f3c"/>
  </svg>`;
}

const CREATURES = {
  hound: `<ellipse cx="100" cy="196" rx="66" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M38 150 Q30 104 66 92 L128 84 Q162 84 170 112 L176 138 Q150 158 118 156 L70 160 Q44 162 38 150Z" fill="#3d5a4a"/>
    <path d="M128 84 Q158 62 178 84 Q190 100 182 122 L150 128 Q132 108 128 84Z" fill="#4a6d58"/>
    <path d="M150 70 l10 -26 12 22Z" fill="#334f3e"/><path d="M128 78 l2 -28 16 20Z" fill="#334f3e"/>
    <circle cx="162" cy="98" r="5" fill="#ffce8a"/>
    <path d="M168 122 q14 4 12 14 q-12 4 -24 -2Z" fill="#243b2e"/>
    <path d="M160 126 l4 10 5 -9M172 128 l3 9 5 -8" stroke="#e8ddc4" stroke-width="3" fill="none"/>
    <path d="M56 158 l-6 34 M84 160 l0 34 M132 156 l6 36 M156 148 l14 34" stroke="#334f3e" stroke-width="11" stroke-linecap="round"/>
    <path d="M40 118 Q14 108 10 82" stroke="#3d5a4a" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M66 92 q30 -18 62 -8 l-4 14 q-30 -8 -54 4Z" fill="#5d8268" opacity=".8"/>`,
  moth: `<ellipse cx="100" cy="200" rx="52" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M96 96 Q34 40 16 78 Q8 122 62 138 Q88 144 96 120Z" fill="#8a6f9e" opacity=".92"/>
    <path d="M104 96 Q166 40 184 78 Q192 122 138 138 Q112 144 104 120Z" fill="#9a7fae" opacity=".92"/>
    <path d="M92 130 Q44 138 40 172 Q66 192 94 160Z" fill="#6f5784"/>
    <path d="M108 130 Q156 138 160 172 Q134 192 106 160Z" fill="#7d6594"/>
    <circle cx="52" cy="94" r="13" fill="#e8c86b" opacity=".85"/><circle cx="148" cy="94" r="13" fill="#e8c86b" opacity=".85"/>
    <ellipse cx="100" cy="128" rx="17" ry="46" fill="#4a3a5c"/>
    <circle cx="100" cy="84" r="17" fill="#5c4870"/>
    <circle cx="93" cy="82" r="4.4" fill="#ffd98f"/><circle cx="107" cy="82" r="4.4" fill="#ffd98f"/>
    <path d="M90 70 Q74 44 56 40 M110 70 Q126 44 144 40" stroke="#c9a45c" stroke-width="3.5" fill="none"/>
    <circle cx="54" cy="40" r="5" fill="#ffd98f"/><circle cx="146" cy="40" r="5" fill="#ffd98f"/>`,
  crab: `<ellipse cx="100" cy="198" rx="72" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M34 150 Q30 92 100 84 Q170 92 166 150 Q130 172 100 170 Q70 172 34 150Z" fill="#8a4a34"/>
    <path d="M44 128 Q100 104 156 128 Q100 146 44 128Z" fill="#a85f42"/>
    <path d="M70 96 q6 26 0 52 M100 90 q4 30 0 62 M130 96 q-6 26 0 52" stroke="#6e3826" stroke-width="5" fill="none"/>
    <circle cx="82" cy="76" r="9" fill="#e8ddc4"/><circle cx="118" cy="76" r="9" fill="#e8ddc4"/>
    <circle cx="82" cy="76" r="4" fill="#241a0c"/><circle cx="118" cy="76" r="4" fill="#241a0c"/>
    <path d="M84 84 l-4 14 M116 84 l4 14" stroke="#6e3826" stroke-width="6"/>
    <path d="M36 138 Q4 128 6 98 Q26 84 44 106 Q52 126 36 138Z" fill="#a85f42"/>
    <path d="M164 138 Q196 128 194 98 Q174 84 156 106 Q148 126 164 138Z" fill="#a85f42"/>
    <path d="M14 104 q16 10 26 2 M186 104 q-16 10 -26 2" stroke="#6e3826" stroke-width="5" fill="none"/>
    <path d="M48 166 l-22 26 M76 172 l-12 24 M124 172 l12 24 M152 166 l22 26" stroke="#6e3826" stroke-width="9" stroke-linecap="round"/>`,
  eel: `<ellipse cx="100" cy="202" rx="60" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M52 196 Q30 130 74 112 Q128 92 118 52 Q112 24 140 18 Q168 30 156 66 Q146 98 104 116 Q66 132 84 196Z" fill="#7fb6c9" opacity=".88"/>
    <path d="M66 190 Q52 140 86 122 Q128 102 124 62" stroke="#cfeef7" stroke-width="7" fill="none" opacity=".7"/>
    <circle cx="140" cy="44" r="6" fill="#12303e"/>
    <path d="M150 58 q14 6 10 16 q-14 2 -24 -6Z" fill="#4a8296"/>
    <path d="M140 66 l3 9 4 -8M152 68 l2 8 5 -7" stroke="#fff" stroke-width="2.6" fill="none"/>
    <path d="M96 108 q-26 -6 -36 -26 q24 -2 40 12Z" fill="#a8d4e2" opacity=".8"/>
    <circle cx="86" cy="150" r="4" fill="#eaf7fb"/><circle cx="104" cy="128" r="3" fill="#eaf7fb"/><circle cx="74" cy="176" r="3" fill="#eaf7fb"/>`,
  wraith: `<ellipse cx="100" cy="204" rx="54" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M100 22 Q142 22 148 78 L156 196 L132 172 L116 200 L100 174 L84 200 L68 172 L44 196 L52 78 Q58 22 100 22Z" fill="#cfd8ce" opacity=".92"/>
    <path d="M100 22 Q142 22 148 78 L150 120 Q100 138 50 120 L52 78 Q58 22 100 22Z" fill="#e6eee2" opacity=".8"/>
    <ellipse cx="82" cy="76" rx="8" ry="13" fill="#1c2e33"/><ellipse cx="118" cy="76" rx="8" ry="13" fill="#1c2e33"/>
    <ellipse cx="100" cy="112" rx="10" ry="17" fill="#1c2e33"/>
    <path d="M54 118 Q24 138 20 168 M146 118 Q176 138 180 168" stroke="#b9c8ba" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="152" r="12" fill="none" stroke="#8a6f3e" stroke-width="4"/>`,
  angler: `<ellipse cx="100" cy="200" rx="68" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M28 140 Q22 84 84 68 Q152 54 172 104 Q182 146 140 168 Q76 190 28 140Z" fill="#4a5a72"/>
    <path d="M40 148 Q92 172 150 146 Q96 186 40 148Z" fill="#66788f"/>
    <path d="M96 66 Q110 26 148 22" stroke="#33415a" stroke-width="6" fill="none"/>
    <circle cx="152" cy="24" r="26" fill="url(#glow)"/><circle cx="152" cy="24" r="9" fill="#ffe9b0"/>
    <circle cx="128" cy="96" r="7" fill="#ffd98f"/>
    <path d="M104 128 Q146 116 168 130 Q150 158 112 154 Q96 142 104 128Z" fill="#1c2735"/>
    <path d="M112 130 l5 16 6 -15 M130 126 l5 17 6 -16 M148 128 l4 14 6 -13" stroke="#e8ddc4" stroke-width="3.4" fill="none"/>
    <path d="M52 108 q-30 4 -40 30 q28 8 48 -8Z" fill="#5d6f88"/>
    <path d="M168 108 q26 -16 30 -40 q6 30 -14 52Z" fill="#5d6f88"/>`,
  choir: `<ellipse cx="100" cy="202" rx="66" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M100 30 Q156 30 162 96 L168 198 L138 176 L118 202 L100 178 L82 202 L62 176 L32 198 L38 96 Q44 30 100 30Z" fill="#5c3a4a"/>
    ${[0, 1, 2].map(i => {
      const cx = 62 + i * 38, cy = 84 + (i % 2) * 34;
      return `<ellipse cx="${cx}" cy="${cy}" rx="17" ry="13" fill="#2a1620"/>
      <path d="M${cx - 14} ${cy - 4} l4 10 5 -9 M${cx + 2} ${cy - 5} l4 10 5 -9" stroke="#f0e5cb" stroke-width="3" fill="none"/>
      <circle cx="${cx - 8}" cy="${cy - 22}" r="3.6" fill="#ffb98a"/><circle cx="${cx + 8}" cy="${cy - 22}" r="3.6" fill="#ffb98a"/>`;
    }).join('')}
    <ellipse cx="100" cy="52" rx="20" ry="14" fill="#2a1620"/>
    <path d="M84 48 l5 12 6 -11 M102 47 l5 12 6 -11" stroke="#f0e5cb" stroke-width="3.4" fill="none"/>`,
  bellringer: `<ellipse cx="100" cy="204" rx="60" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M100 46 Q132 46 138 84 L148 202 L52 202 L62 84 Q68 46 100 46Z" fill="#37474f"/>
    <circle cx="100" cy="66" r="21" fill="#0e2129"/>
    <circle cx="92" cy="68" r="3.4" fill="#9fd8e8"/><circle cx="108" cy="68" r="3.4" fill="#9fd8e8"/>
    <path d="M64 108 Q34 132 40 166 M136 108 Q164 126 162 152" stroke="#2a3a42" stroke-width="15" fill="none" stroke-linecap="round"/>
    <g><path d="M162 118 q16 -22 34 -12 q4 26 -14 36 q-22 -2 -20 -24Z" fill="url(#brass)"/>
    <circle cx="182" cy="144" r="7" fill="#6b4a17"/></g>
    <path d="M72 128 Q100 140 128 128 L124 148 Q100 156 76 148Z" fill="#546e7a"/>
    <path d="M100 46 L100 22 M84 30 Q100 18 116 30" stroke="#8a6f3e" stroke-width="5" fill="none"/>`,
  hollow: `<ellipse cx="100" cy="206" rx="70" ry="11" fill="rgba(0,0,0,.5)"/>
    <path d="M100 16 Q150 16 158 80 L170 204 L136 180 L116 206 L100 182 L84 206 L64 180 L30 204 L42 80 Q50 16 100 16Z" fill="#14232e"/>
    <path d="M100 16 Q150 16 158 80 L162 128 Q100 150 38 128 L42 80 Q50 16 100 16Z" fill="#1d3542"/>
    <circle cx="100" cy="66" r="30" fill="#050f16"/>
    <path d="M70 66 a30 30 0 0 1 60 0 l5 16 q-35 -14 -70 0Z" fill="#24404f"/>
    <circle cx="88" cy="70" r="4" fill="#5c7d8c"/><circle cx="112" cy="70" r="4" fill="#5c7d8c"/>
    <g opacity=".9"><rect x="88" y="112" width="24" height="38" rx="5" fill="#0a161e" stroke="#546e7a" stroke-width="2.5"/>
    <path d="M100 120 q6 9 0 18 q-6 -9 0 -18" fill="#33505f"/></g>
    <path d="M46 116 Q12 140 16 178 M154 116 Q188 140 184 178" stroke="#1d3542" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M62 158 Q100 172 138 158" stroke="#546e7a" stroke-width="4" fill="none"/>`,
};

function creatureArt(kind, size = 200) {
  return `<svg width="${size}" height="${size * 1.08}" viewBox="0 0 200 216">${DEFS}${CREATURES[kind] || CREATURES.wraith}</svg>`;
}

const GLYPHS = {
  spark: 'M60 12 L34 58 L54 58 L42 92 L82 40 L60 40Z',
  shield: 'M60 8 L96 22 L96 52 Q96 82 60 96 Q24 82 24 52 L24 22Z',
  arc: 'M18 78 Q60 6 104 78 L90 78 Q60 30 32 78Z',
  harpoon: 'M22 88 L88 22 M88 22 L72 24 M88 22 L86 38 M34 76 L46 88',
  lantern: 'M48 26 h24 M44 26 v44 h32 V26 M52 38 q8 10 0 20 q-8 -10 0 -20 M40 78 h40',
  wave: 'M8 62 Q28 34 48 62 T88 62 T118 62 M8 82 Q28 56 48 82 T88 82',
  brand: 'M60 10 q20 26 8 44 q16 -4 14 -24 q18 22 6 44 q-10 18 -28 18 q-20 0 -28 -20 q-6 -20 8 -36 q2 12 10 16 q-4 -22 10 -42Z',
  undertow: 'M14 30 Q44 58 74 44 Q104 30 108 62 Q104 92 70 88 Q40 84 44 60',
  coat: 'M44 14 L24 34 L38 44 L38 92 L82 92 L82 44 L96 34 L76 14 Q60 26 44 14Z',
  wind: 'M14 40 h58 q16 0 14 -14 q-2 -12 -16 -10 M10 62 h74 q16 0 14 14 q-2 12 -16 10',
  wick: 'M60 88 V46 M60 46 q14 -16 0 -34 q-14 18 0 34 M38 88 h44',
  needle: 'M16 84 Q60 20 104 30 M96 22 q10 4 8 14 q-10 2 -14 -6Z',
  rain: 'M26 30 l-8 22 M52 22 l-8 22 M78 30 l-8 22 M100 22 l-8 22 M38 62 l-8 22 M68 62 l-8 22 M94 62 l-8 22',
  riptide: 'M10 70 Q40 40 66 62 Q92 84 112 52 M96 40 l16 12 -20 4',
  shard: 'M60 6 L86 60 L60 98 L34 60Z M60 6 V98 M34 60 H86',
  circle: 'M60 14 a38 38 0 1 0 .1 0 M60 30 a22 22 0 1 0 .1 0',
  mist: 'M16 38 h72 M28 58 h76 M14 78 h66',
  breath: 'M34 84 Q30 44 60 30 Q90 44 86 84 M46 84 Q44 56 60 48 Q76 56 74 84',
  anchor: 'M60 12 v62 M38 34 h44 M28 62 Q30 90 60 92 Q90 90 92 62 M28 62 l-6 -14 M28 62 l14 -4 M92 62 l6 -14 M92 62 l-14 -4',
  heart: 'M60 90 Q16 58 22 32 Q28 12 48 18 Q58 22 60 32 Q62 22 72 18 Q92 12 98 32 Q104 58 60 90Z',
  thorn: 'M60 96 V20 M60 56 L34 34 M60 44 L88 24 M60 72 L38 58 M60 66 L84 52',
  bell: 'M60 14 q26 8 26 40 l8 24 H26 l8 -24 q0 -32 26 -40 M48 88 a12 10 0 0 0 24 0',
  flare: 'M60 6 L70 42 L106 42 L77 63 L88 98 L60 76 L32 98 L43 63 L14 42 L50 42Z',
  everburn: 'M60 4 q26 30 12 52 q18 -6 16 -28 q22 26 8 54 q-12 22 -36 22 q-26 0 -36 -24 q-8 -24 10 -42 q2 14 12 20 q-6 -28 14 -54Z',
  mind: 'M28 78 Q20 40 48 28 Q56 12 74 20 Q96 26 94 52 Q104 72 84 84 L40 88Z',
  oath: 'M60 10 L96 24 V52 Q96 84 60 98 Q24 84 24 52 V24Z M44 52 l12 12 22 -26',
};

function cardArt(kind) {
  const d = GLYPHS[kind] || GLYPHS.spark;
  return `<svg viewBox="0 0 120 104" preserveAspectRatio="xMidYMid meet">${DEFS}
    <circle cx="60" cy="52" r="40" fill="url(#glow)"/>
    <path d="${d}" fill="rgba(255,217,143,.22)" stroke="#ffd98f" stroke-width="4"
      stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}


// ----- src/audio.js -----
// Tiny WebAudio synth: no audio files, everything is oscillators.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
const sfx = {
  play() { tone(520, 0.12, 'triangle', 0.06, 760); },
  hit() { tone(180, 0.16, 'sawtooth', 0.07, 70); tone(90, 0.2, 'square', 0.04, 50); },
  block() { tone(320, 0.14, 'triangle', 0.07, 240); },
  hurt() { tone(240, 0.22, 'sawtooth', 0.08, 110); },
  draw() { tone(700, 0.07, 'sine', 0.035, 940); },
  coin() { tone(1180, 0.1, 'sine', 0.06); tone(1560, 0.16, 'sine', 0.06, null, 0.07); },
  heal() { tone(520, 0.3, 'sine', 0.06, 780); },
  die() { tone(300, 0.5, 'triangle', 0.08, 60); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.07, null, i * 0.13)); },
  bell() { tone(196, 1.1, 'sine', 0.1); tone(294, 0.9, 'sine', 0.05, null, 0.02); },
};


// ----- src/combat.js -----
// Turn-based card combat. Pure state transitions; main.js renders and animates
// the event list each action returns (damage numbers, shakes, sounds).

function makeEnemy(rng, id, row) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]) + (row >= 6 && !def.boss && !def.elite ? 4 : 0);
  return {
    id, name: def.name, art: def.art, scale: def.scale,
    hp, maxHp: hp, block: 0, status: {}, pattern: def.pattern,
    step: rng.int(0, def.pattern.length - 1), alive: true,
    elite: !!def.elite, boss: !!def.boss,
  };
}
const intentOf = enemy => enemy.pattern[enemy.step % enemy.pattern.length];

function createCombat(run, rng, enemyIds, row) {
  const combat = {
    rng, row, turn: 0, over: false, won: false,
    enemies: enemyIds.map(id => makeEnemy(rng, id, row)),
    drawPile: rng.shuffle(run.deck.map(c => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, block: 0,
    status: {}, powers: { turnBlock: 0, turnDraw: 0 },
    firstAttackDone: false,
  };
  if (run.relics.includes('anchor_charm')) combat.block += 5;
  if (run.relics.includes('glass_eye')) for (const e of combat.enemies) e.status.vuln = 1;
  return combat;
}

function drawCards(combat, n, events) {
  for (let i = 0; i < n; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      events.push({ t: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
    events.push({ t: 'draw' });
  }
}

function startPlayerTurn(run, combat) {
  const events = [];
  combat.turn++;
  combat.block = combat.powers.turnBlock;
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1 && run.relics.includes('tide_pearl')) combat.energy += 1;
  let draw = 5 + combat.powers.turnDraw;
  if (combat.turn === 1 && run.relics.includes('brass_compass')) draw += 1;
  drawCards(combat, draw, events);
  events.push({ t: 'banner', text: combat.turn === 1 ? 'YOUR TURN' : `TURN ${combat.turn}` });
  return events;
}

function damageEnemy(run, combat, enemy, base, events, opts = {}) {
  if (!enemy.alive) return;
  let dmg = base + (opts.fromCard ? (combat.status.strength || 0) : 0);
  if (opts.fromCard && combat.status.weak) dmg = Math.floor(dmg * 0.75);
  if (opts.fromCard && !combat.firstAttackDone && run.relics.includes('ember_wick')) {
    dmg += 4; combat.firstAttackDone = true;
  }
  if (enemy.status.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  events.push({ t: 'dmg', target: enemy, amount: dealt, blocked });
  if (enemy.hp <= 0 && enemy.alive) {
    enemy.alive = false; enemy.hp = 0;
    events.push({ t: 'die', target: enemy });
  }
}

function damagePlayer(run, combat, base, events, source) {
  let dmg = base;
  if (source && source.status.weak) dmg = Math.floor(dmg * 0.75);
  if (combat.status.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  events.push({ t: 'dmg', target: 'player', amount: dealt, blocked });
  if (source && combat.status.thorns && dealt >= 0 && source.alive) {
    damageEnemy(run, combat, source, combat.status.thorns, events, {});
  }
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
}

function needsTarget(def) {
  return (def.fx.dmg && !def.fx.all && !def.fx.random) || false;
}

function playCard(run, combat, handIndex, target) {
  const card = combat.hand[handIndex];
  const def = cardDef(card.id, card.upgraded);
  if (combat.energy < def.cost || combat.over) return null;
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  const events = [{ t: 'play', card: def }];
  const fx = def.fx;
  const targets = fx.all ? combat.enemies.filter(e => e.alive)
    : fx.random ? [] : [target || combat.enemies.find(e => e.alive)];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (fx.random) {
        const alive = combat.enemies.filter(e => e.alive);
        if (!alive.length) break;
        damageEnemy(run, combat, combat.rng.pick(alive), fx.dmg, events, { fromCard: true });
      } else {
        for (const enemy of targets) {
          let dmg = fx.dmg;
          if (fx.bonusVsAttack && intentOf(enemy).kind === 'attack') dmg += fx.bonusVsAttack;
          damageEnemy(run, combat, enemy, dmg, events, { fromCard: true });
        }
      }
    }
  }
  for (const enemy of targets) {
    if (!enemy || !enemy.alive) continue;
    if (fx.vuln) enemy.status.vuln = (enemy.status.vuln || 0) + fx.vuln;
    if (fx.weak) enemy.status.weak = (enemy.status.weak || 0) + fx.weak;
    if (fx.brine) enemy.status.brine = (enemy.status.brine || 0) + fx.brine;
  }
  if (fx.block) { combat.block += fx.block; events.push({ t: 'block', amount: fx.block }); }
  if (fx.draw) drawCards(combat, fx.draw, events);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); events.push({ t: 'heal', amount: fx.heal }); }
  if (fx.selfHp) { run.hp -= fx.selfHp; events.push({ t: 'dmg', target: 'player', amount: fx.selfHp, blocked: 0 }); if (run.hp <= 0) { run.hp = 0; combat.over = true; } }
  if (fx.strength) combat.status.strength = (combat.status.strength || 0) + fx.strength;
  if (fx.thorns) combat.status.thorns = (combat.status.thorns || 0) + fx.thorns;
  if (fx.turnBlock) combat.powers.turnBlock += fx.turnBlock;
  if (fx.turnDraw) combat.powers.turnDraw += fx.turnDraw;
  if (fx.exhaust || fx.power) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  checkWin(run, combat, events);
  return events;
}

function usePotion(run, combat, potionId, target) {
  const events = [{ t: 'potion', id: potionId }];
  if (potionId === 'ember_flask') damageEnemy(run, combat, target || combat.enemies.find(e => e.alive), 14, events, {});
  if (potionId === 'tonic') { run.hp = Math.min(run.maxHp, run.hp + 12); events.push({ t: 'heal', amount: 12 }); }
  if (potionId === 'surge') combat.energy += 2;
  if (potionId === 'mist') { combat.block += 14; events.push({ t: 'block', amount: 14 }); }
  checkWin(run, combat, events);
  return events;
}

function checkWin(run, combat, events) {
  if (!combat.over && combat.enemies.every(e => !e.alive)) {
    combat.over = true; combat.won = true;
    events.push({ t: 'win' });
  }
}

function endPlayerTurn(run, combat) {
  const events = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of combat.enemies) {
    if (!enemy.alive || combat.over) continue;
    if (enemy.status.brine) {
      const brine = enemy.status.brine;
      enemy.hp -= brine;
      events.push({ t: 'dmg', target: enemy, amount: brine, blocked: 0, brine: true });
      enemy.status.brine = Math.max(0, brine - 1);
      if (enemy.hp <= 0) { enemy.alive = false; enemy.hp = 0; events.push({ t: 'die', target: enemy }); continue; }
    }
    enemy.block = 0;
    const intent = intentOf(enemy);
    events.push({ t: 'enemyAct', enemy, intent });
    if (intent.kind === 'attack') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        damagePlayer(run, combat, intent.dmg + (enemy.status.strength || 0), events, enemy);
        if (combat.over) break;
      }
    } else if (intent.kind === 'defend') {
      enemy.block += intent.block;
      if (intent.strength) enemy.status.strength = (enemy.status.strength || 0) + intent.strength;
    } else if (intent.kind === 'buff') {
      enemy.status.strength = (enemy.status.strength || 0) + intent.strength;
    } else if (intent.kind === 'debuff') {
      if (intent.weak) combat.status.weak = (combat.status.weak || 0) + intent.weak;
      if (intent.vuln) combat.status.vuln = (combat.status.vuln || 0) + intent.vuln;
    }
    enemy.step++;
  }
  for (const enemy of combat.enemies) {
    if (enemy.status.vuln) enemy.status.vuln--;
    if (enemy.status.weak) enemy.status.weak--;
  }
  if (combat.status.vuln) combat.status.vuln--;
  if (combat.status.weak) combat.status.weak--;
  checkWin(run, combat, events);
  return events;
}


// ----- src/ui.js -----
// Shared DOM pieces: cards, top bar, status chips, tooltips.

const el = html => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function cardEl(card, opts = {}) {
  const def = cardDef(card.id, card.upgraded);
  const node = el(`<div class="card ${def.type} ${def.rarity === 'rare' ? 'rare' : ''}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${esc(def.name)}</div>
    <div class="art">${cardArt(def.art)}</div>
    <div class="ctype">${def.type.toUpperCase()}${def.rarity === 'rare' ? ' · RARE' : ''}</div>
    <div class="ctext">${def.text}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`);
  if (opts.onClick) node.addEventListener('click', () => opts.onClick(node, def));
  return node;
}

function statusChips(status) {
  const meta = {
    strength: ['💪', 'Strength: attacks deal that much more damage.', 'buff'],
    thorns: ['🌵', 'Thorns: attackers take this much damage back.', 'buff'],
    vuln: ['💔', 'Vulnerable: takes 50% more attack damage. Ticks down each round.', 'hurt'],
    weak: ['🫠', 'Weak: attacks deal 25% less damage. Ticks down each round.', 'hurt'],
    brine: ['🧂', 'Brine: takes this much damage at the start of its turn, then fades by 1.', 'hurt'],
  };
  return Object.entries(status)
    .filter(([k, v]) => v > 0 && meta[k])
    .map(([k, v]) => `<span class="chip ${meta[k][2]}" data-tip="${meta[k][1]}">${meta[k][0]} ${v}</span>`)
    .join('');
}

function renderTopbar(run, handlers) {
  const bar = document.getElementById('topbar');
  if (!run) { bar.innerHTML = '<span class="brand">LANTERNFALL</span>'; return; }
  bar.innerHTML = `
    <span class="brand">LANTERNFALL</span>
    <span class="stat"><span class="ico">❤️</span> ${run.hp}/${run.maxHp}</span>
    <span class="stat"><span class="ico">🪙</span> ${run.gold}</span>
    <span class="stat"><span class="ico">🗼</span> Landing ${Math.min(run.floor + 1, 9)}/9</span>
    <span class="relicbar">${run.relics.map(id =>
      `<span class="relic" data-tip="<b>${RELICS[id].name}</b><br>${RELICS[id].text}">${RELICS[id].ico}</span>`).join('')}</span>
    <span class="spacer"></span>
    <span class="relicbar">${[0, 1, 2].map(i => {
      const p = run.potions[i];
      return p
        ? `<span class="potion" data-potion="${i}" data-tip="<b>${POTIONS[p].name}</b> — click to use in combat.<br>${POTIONS[p].text}">${POTIONS[p].ico}</span>`
        : '<span class="potion empty">·</span>';
    }).join('')}</span>
    <button class="deckbtn" id="deckbtn">🂠 Deck (${run.deck.length})</button>`;
  bar.querySelector('#deckbtn').addEventListener('click', handlers.onDeck);
  bar.querySelectorAll('[data-potion]').forEach(node =>
    node.addEventListener('click', () => handlers.onPotion(Number(node.dataset.potion))));
  bindTips(bar);
}

function bindTips(root) {
  const tip = document.getElementById('tooltip');
  root.querySelectorAll('[data-tip]').forEach(node => {
    node.addEventListener('mouseenter', e => {
      tip.innerHTML = node.dataset.tip;
      tip.style.display = 'block';
      const stage = document.getElementById('stage').getBoundingClientRect();
      const r = node.getBoundingClientRect();
      const scale = stage.width / 1280;
      tip.style.left = Math.min(990, (r.left - stage.left) / scale) + 'px';
      tip.style.top = ((r.bottom - stage.top) / scale + 10) + 'px';
    });
    node.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
  });
}

function showDeckOverlay(title, cards) {
  const overlay = document.getElementById('overlay');
  const panel = el(`<div class="panel deckpanel">
    <h2>${esc(title)} <span style="font-size:17px;color:#a8c8cf">(${cards.length} cards)</span></h2>
    <button class="btn ghost close">Close ✕</button>
    <div class="cardgrid"></div></div>`);
  const grid = panel.querySelector('.cardgrid');
  const sorted = [...cards].sort((a, b) => cardDef(a.id).name.localeCompare(cardDef(b.id).name));
  for (const card of sorted) grid.append(cardEl(card));
  panel.querySelector('.close').addEventListener('click', () => {
    overlay.className = ''; overlay.innerHTML = '';
  });
  overlay.innerHTML = ''; overlay.append(panel); overlay.className = 'open';
}


// ----- src/main.js -----
// LANTERNFALL — a descent in cards. You are the last lantern-keeper, climbing
// down a flooded bell tower to relight the lamp the Hollow Keeper put out.
// Build a deck room by room; every enemy shows its intent before it strikes.

const screen = document.getElementById('screen');
const fxLayer = document.getElementById('fx');
let run = null;        // the whole run: hp, gold, deck, relics, map position
let combat = null;     // current fight, when in one
let selected = null;   // hand index awaiting a target
let potionArmed = null;
let busy = false;

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();

function paintBackdrop() {
  const back = document.getElementById('backdrop');
  let html = '<div class="floor"></div>';
  for (const x of [70, 330, 760, 1020]) html += `<div class="arch" style="left:${x}px"></div>`;
  for (const x of [180, 560, 940]) html += `<div class="ray" style="left:${x}px"></div>`;
  const rng = new Rng('motes');
  for (let i = 0; i < 42; i++) {
    const size = rng.int(3, 9);
    html += `<div class="mote" style="left:${rng.int(0, 1260)}px;bottom:${rng.int(-40, 120)}px;width:${size}px;height:${size}px;animation-duration:${rng.int(9, 22)}s;animation-delay:-${rng.int(0, 18)}s"></div>`;
  }
  back.innerHTML = html;
}
paintBackdrop();

function topbar() {
  renderTopbar(run, {
    onDeck: () => run && showDeckOverlay('Your deck', run.deck),
    onPotion: i => {
      if (!combat || combat.over || busy) return;
      const id = run.potions[i];
      if (POTIONS[id].targeted) { potionArmed = i; selected = null; renderCombat(); }
      else {
        run.potions.splice(i, 1);
        animateEvents(usePotion(run, combat, id, null));
      }
    },
  });
}

function newRun(seedText) {
  const rng = new Rng(seedText);
  run = {
    seed: seedText, rng, hp: 80, maxHp: 80, gold: 60,
    deck: STARTER_DECK.map(id => ({ id, upgraded: false })),
    relics: [], potions: ['tonic'],
    map: generateMap(rng), at: '0-0', floor: 0,
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, started: Date.now() },
  };
  run.map.byId['0-0'].done = true;
  combat = null; selected = null;
  showMap('The gate sighs shut behind you. Choose your first landing.');
}

// ---------------- title ----------------
function showTitle() {
  run = null; combat = null; topbar();
  const seed = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)] + '-' + Math.floor(Math.random() * 900 + 100);
  screen.innerHTML = '';
  const wrap = el(`<div class="titlewrap">
    <h1 class="title">LANTERNFALL</h1>
    <div class="subtitle">A DESCENT IN CARDS</div>
    <div class="keeper">${keeperArt(150)}</div>
    <p class="blurb">The sea took the bell tower, and something below put out its lamp.
      You are the last <span class="kw">lantern-keeper</span>. Descend nine landings,
      build your deck from what the water gives back, and relight the deep.</p>
    <div class="row">
      <button class="btn" id="start">🏮 Begin the descent</button>
      <input class="seedbox" id="seed" value="${seed}" title="Run seed">
    </div>
    <div class="panel howto">
      <div><b>🗺️ CHOOSE THE ROAD</b>Branching landings: fights, elites, rests, a trader, strange water — and the Hollow Keeper at the bottom.</div>
      <div><b>🂠 BUILD THE DECK</b>Win cards after every fight, upgrade at rests, thin the deck at the trader. Combos beat raw numbers.</div>
      <div><b>⚔️ READ THE INTENT</b>Every enemy declares its next move above its head. Block the toll, or end it first. Keys 1–9 play cards, E ends the turn.</div>
    </div>
  </div>`);
  wrap.querySelector('#start').addEventListener('click', () => {
    sfx.bell();
    newRun(wrap.querySelector('#seed').value.trim() || seed);
  });
  screen.append(wrap);
}

// ---------------- map ----------------
function showMap(note) {
  combat = null; selected = null; topbar();
  const { rows, byId } = run.map;
  const here = byId[run.at];
  const reachable = new Set(here.next);
  screen.innerHTML = '';
  const wrap = el(`<div class="mapwrap">
    <div class="mapleft">
      <h2>The Tower Chart</h2>
      <p>${esc(note || 'The water is patient. Pick the next landing.')}</p>
      <p>Seed <span class="kw">${esc(run.seed)}</span> · Deck <span class="kw">${run.deck.length}</span> cards</p>
      <div class="legend">
        ${Object.entries(NODE_META).filter(([k]) => k !== 'start').map(([, m]) =>
          `<div><span class="dot">${m.ico}</span>${m.label}</div>`).join('')}
      </div>
    </div>
    <div class="mapboard"></div>
  </div>`);
  const board = wrap.querySelector('.mapboard');
  let edges = '';
  for (const row of rows) for (const node of row) for (const nid of node.next) {
    const up = byId[nid];
    const live = node.id === run.at;
    edges += `<line x1="${node.x}" y1="${node.y}" x2="${up.x}" y2="${up.y}"
      stroke="${live ? '#ffd98f' : 'rgba(168,200,207,.34)'}" stroke-width="${live ? 3.4 : 2.2}"
      stroke-dasharray="${live ? '1 0' : '5 7'}" stroke-linecap="round"/>`;
  }
  board.append(el(`<svg class="edges" viewBox="0 0 920 690" preserveAspectRatio="none">${edges}</svg>`));
  for (const row of rows) for (const node of row) {
    const meta = NODE_META[node.kind];
    const cls = ['node', node.kind === 'boss' ? 'boss' : '', node.done ? 'done' : '',
      node.id === run.at ? 'here' : '', reachable.has(node.id) ? 'next' : ''].join(' ');
    const nodeEl = el(`<div class="${cls}" style="left:${node.x / 9.2}%;top:${node.y / 6.9}%">
      ${node.id === run.at ? '🏮' : meta.ico}
      ${(node.kind === 'boss' || reachable.has(node.id)) ? `<span class="tag">${meta.label.toUpperCase()}</span>` : ''}
    </div>`);
    if (reachable.has(node.id)) nodeEl.addEventListener('click', () => enterNode(node));
    board.append(nodeEl);
  }
  screen.append(wrap);
}

function enterNode(node) {
  run.at = node.id; run.floor = node.row; node.done = true;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startCombat(node);
  else if (node.kind === 'rest') showRest();
  else if (node.kind === 'shop') showShop();
  else if (node.kind === 'event') showEvent();
}

// ---------------- combat ----------------
function startCombat(node) {
  const enemyIds = encounterFor(run.rng, node.row, node.kind);
  combat = createCombat(run, run.rng, enemyIds, node.row);
  combat.kind = node.kind;
  selected = null; potionArmed = null;
  const events = startPlayerTurn(run, combat);
  renderCombat();
  animateEvents(events, true);
  if (node.kind === 'boss') sfx.bell();
}

function fighterPos(index, count) {
  const spread = count === 1 ? [880] : count === 2 ? [740, 1010] : [620, 860, 1100];
  return spread[index];
}

function renderCombat() {
  topbar();
  screen.innerHTML = '';
  const battle = el('<div class="battle"></div>');
  // player
  const player = el(`<div class="fighter" id="fighter-player" style="left:96px">
    <div class="art">${keeperArt(196)}</div>
    <div class="name">Lantern-Keeper</div>
    <div class="hpbar"><div class="fill player" style="width:${100 * run.hp / run.maxHp}%"></div>
      <div class="num">❤️ ${run.hp} / ${run.maxHp}</div></div>
    <div class="statusrow">${statusChips(combat.status)}</div>
    ${combat.block > 0 ? `<div class="blockbadge" data-tip="Block absorbs damage this turn.">${combat.block}</div>` : ''}
  </div>`);
  battle.append(player);
  // enemies
  combat.enemies.forEach((enemy, i) => {
    if (!enemy.alive) return;
    const intent = intentText(intentOf(enemy), enemy);
    const targetable = selected !== null || potionArmed !== null;
    const node = el(`<div class="fighter enemy ${targetable ? 'targetable' : ''}" id="fighter-${i}"
        style="left:${fighterPos(i, combat.enemies.filter(e => e.alive).length) - 115}px">
      <div class="intent ${intent.hostile ? '' : 'calm'}" data-tip="Intent: next turn this enemy will <b>${esc(intentOf(enemy).label)}</b>.">
        ${intent.icon} ${intent.main} <span class="sub">${esc(intent.sub)}</span></div>
      <div class="art">${creatureArt(enemy.art, Math.round(196 * enemy.scale))}</div>
      <div class="name">${esc(enemy.name)}</div>
      <div class="hpbar"><div class="fill" style="width:${100 * enemy.hp / enemy.maxHp}%"></div>
        <div class="num">❤️ ${enemy.hp} / ${enemy.maxHp}</div></div>
      <div class="statusrow">${statusChips(enemy.status)}</div>
      ${enemy.block > 0 ? `<div class="blockbadge">${enemy.block}</div>` : ''}
    </div>`);
    node.addEventListener('click', () => onEnemyClick(enemy));
    battle.append(node);
  });
  // hand zone
  const zone = el(`<div class="handzone">
    <div class="energy"><div><div class="big">${combat.energy}/${combat.maxEnergy}</div><div class="lab">ENERGY</div></div></div>
    <div class="pile draw" id="pile-draw"><div><div class="n">${combat.drawPile.length}</div><div class="lab">DRAW</div></div></div>
    <div class="pile discard" id="pile-discard"><div><div class="n">${combat.discardPile.length}</div><div class="lab">DISCARD</div></div></div>
    <div class="pile exhaust" id="pile-exhaust"><div><div class="n">${combat.exhaustPile.length}</div><div class="lab">EXHAUST</div></div></div>
    <button class="btn endturn" id="endturn">End Turn ⏭</button>
    <div class="hand"></div>
  </div>`);
  const hand = zone.querySelector('.hand');
  const n = combat.hand.length;
  combat.hand.forEach((card, i) => {
    const def = cardDef(card.id, card.upgraded);
    const node = cardEl(card, { key: i + 1 });
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0;
    node.style.transform = `rotate(${rot}deg) translateY(${lift}px)`;
    node.style.zIndex = 10 + i;
    if (combat.energy < def.cost) node.classList.add('unplayable');
    if (selected === i) node.classList.add('selected');
    node.addEventListener('click', () => onCardClick(i));
    hand.append(node);
  });
  zone.querySelector('#endturn').addEventListener('click', onEndTurn);
  zone.querySelector('#pile-draw').addEventListener('click', () => showDeckOverlay('Draw pile', combat.drawPile));
  zone.querySelector('#pile-discard').addEventListener('click', () => showDeckOverlay('Discard pile', combat.discardPile));
  zone.querySelector('#pile-exhaust').addEventListener('click', () => showDeckOverlay('Exhausted', combat.exhaustPile));
  battle.append(zone);
  screen.append(battle);
  bindTips(battle);
}

function onCardClick(i) {
  if (busy || combat.over) return;
  const card = combat.hand[i];
  const def = cardDef(card.id, card.upgraded);
  if (combat.energy < def.cost) { sfx.block(); return; }
  if (needsTarget(def) && combat.enemies.filter(e => e.alive).length > 1) {
    selected = selected === i ? null : i;
    renderCombat();
    return;
  }
  selected = null;
  const target = combat.enemies.find(e => e.alive);
  run.stats.cardsPlayed++;
  animateEvents(playCard(run, combat, i, target));
}

function onEnemyClick(enemy) {
  if (busy || combat.over) return;
  if (potionArmed !== null) {
    const id = run.potions[potionArmed];
    run.potions.splice(potionArmed, 1);
    potionArmed = null;
    animateEvents(usePotion(run, combat, id, enemy));
    return;
  }
  if (selected === null) return;
  const i = selected; selected = null;
  run.stats.cardsPlayed++;
  animateEvents(playCard(run, combat, i, enemy));
}

function onEndTurn() {
  if (busy || combat.over) return;
  selected = null;
  busy = true;
  const events = endPlayerTurn(run, combat);
  renderCombat();
  animateEvents(events);
  setTimeout(() => {
    busy = false;
    if (combat.over) return finishCombat();
    const turnEvents = startPlayerTurn(run, combat);
    renderCombat();
    animateEvents(turnEvents, true);
  }, 950);
}

function floatNum(target, text, cls) {
  const node = el(`<div class="dmgnum ${cls || ''}">${text}</div>`);
  let x = 210, y = 300;
  if (target !== 'player' && target) {
    const idx = combat.enemies.indexOf(target);
    const alive = combat.enemies.filter(e => e.alive).length;
    x = fighterPos(Math.max(0, idx), alive) - 30 + Math.random() * 60;
    y = 270 + Math.random() * 40;
  }
  node.style.left = x + 'px'; node.style.top = y + 'px';
  fxLayer.append(node);
  setTimeout(() => node.remove(), 1100);
}

function animateEvents(events, quiet) {
  if (!events) return;
  renderCombat();
  for (const ev of events) {
    if (ev.t === 'banner' && !quiet) {
      const b = el(`<div class="banner">${esc(ev.text)}</div>`);
      fxLayer.append(b); setTimeout(() => b.remove(), 1550);
    }
    if (ev.t === 'dmg') {
      if (ev.amount > 0) floatNum(ev.target, `-${ev.amount}`, ev.target === 'player' ? 'hurt' : '');
      else if (ev.blocked > 0) floatNum(ev.target, 'BLOCKED', 'blocked');
      if (ev.target !== 'player') run.stats.damageDealt += ev.amount;
      const idx = ev.target === 'player' ? 'player' : combat.enemies.indexOf(ev.target);
      const node = document.getElementById(`fighter-${idx}`);
      if (node) { node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake'); }
      if (!quiet) ev.target === 'player' ? sfx.hurt() : sfx.hit();
    }
    if (ev.t === 'heal') { floatNum('player', `+${ev.amount}`, 'heal'); if (!quiet) sfx.heal(); }
    if (ev.t === 'block' && !quiet) sfx.block();
    if (ev.t === 'play' && !quiet) sfx.play();
    if (ev.t === 'die' && !quiet) sfx.die();
    if (ev.t === 'enemyAct') {
      const idx = combat.enemies.indexOf(ev.enemy);
      const node = document.getElementById(`fighter-${idx}`);
      if (node && ev.intent.kind === 'attack') node.classList.add('lunge');
    }
  }
  if (combat && combat.over && !busy) setTimeout(finishCombat, 900);
}

function finishCombat() {
  if (!combat || !combat.over) return;
  const kind = combat.kind;
  combat = null; selected = null; busy = false;
  if (run.hp <= 0) return showEnd(false);
  run.stats.fights++;
  if (kind === 'elite') run.stats.elites++;
  if (run.relics.includes('iron_lung')) run.hp = Math.min(run.maxHp, run.hp + 3);
  if (kind === 'boss') return showEnd(true);
  const gold = kind === 'elite' ? run.rng.int(38, 55) : run.rng.int(16, 30);
  run.gold += gold;
  const drops = [];
  if (run.potions.length < 3 && run.rng.chance(kind === 'elite' ? 0.85 : 0.4)) {
    const p = run.rng.pick(Object.keys(POTIONS));
    run.potions.push(p); drops.push(POTIONS[p]);
  }
  if (kind === 'elite' && run.relics.includes('moth_jar') && run.potions.length < 3) {
    run.potions.push(run.rng.pick(Object.keys(POTIONS)));
  }
  let relic = null;
  if (kind === 'elite') {
    const unowned = Object.keys(RELICS).filter(id => !run.relics.includes(id));
    if (unowned.length) { relic = run.rng.pick(unowned); gainRelic(relic); }
  }
  sfx.coin();
  showReward(gold, drops, relic, kind);
}

function gainRelic(id) {
  run.relics.push(id);
  if (id === 'salt_locket') { run.maxHp += 8; run.hp = Math.min(run.maxHp, run.hp + 8); }
}

// ---------------- reward / rest / shop / event / end ----------------
function choiceScreen(title, sub, bodyNodes, footNodes) {
  topbar();
  screen.innerHTML = '';
  const wrap = el(`<div class="choicewrap"><h2>${title}</h2><div class="sub">${sub}</div></div>`);
  for (const n of bodyNodes) wrap.append(n);
  if (footNodes && footNodes.length) {
    const foot = el('<div class="foot"></div>');
    for (const n of footNodes) foot.append(n);
    wrap.append(foot);
  }
  screen.append(wrap);
  bindTips(wrap);
  return wrap;
}

function showReward(gold, drops, relic, kind) {
  const offers = rewardPool(run.rng, 3, run.deck.map(c => c.id));
  const grid = el('<div class="cardgrid"></div>');
  for (const id of offers) {
    grid.append(cardEl({ id, upgraded: false }, {
      onClick: () => {
        run.deck.push({ id, upgraded: false });
        sfx.coin();
        showMap(`You take ${CARDS[id].name}. The deck grows heavier — and sharper.`);
      },
    }));
  }
  const extras = [
    relic ? `Relic claimed: <span class="kw">${RELICS[relic].ico} ${RELICS[relic].name}</span> — ${RELICS[relic].text}` : '',
    ...drops.map(p => `Potion found: <span class="kw">${p.ico} ${p.name}</span>`),
  ].filter(Boolean).join('<br>');
  const skip = el('<button class="btn ghost">Skip — keep the deck lean</button>');
  skip.addEventListener('click', () => showMap('You leave the cards to the water.'));
  choiceScreen(
    kind === 'elite' ? '💀 Elite Felled' : '⚔️ Victory',
    `The water gives back <span class="kw">🪙 ${gold} gold</span>.${extras ? '<br>' + extras : ''}<br>Choose a card for your deck:`,
    [grid], [skip],
  );
}

function showRest() {
  const healAmt = Math.floor(run.maxHp * 0.3);
  const grid = el('<div class="cardgrid"></div>');
  const rest = el(`<div class="panel bigchoice"><div class="ico">🏮</div><h3>Trim & Rest</h3>
    <p>Sit with the lantern. Heal <span class="kw">${healAmt} HP</span> (30% of max).</p></div>`);
  rest.addEventListener('click', () => {
    run.hp = Math.min(run.maxHp, run.hp + healAmt);
    sfx.heal();
    showMap('The flame steadies. So do your hands.');
  });
  const smith = el(`<div class="panel bigchoice"><div class="ico">🔨</div><h3>Reforge a Card</h3>
    <p>Upgrade one card in your deck — permanently stronger, marked with a <span class="kw">+</span>.</p></div>`);
  smith.addEventListener('click', () => {
    const upgradable = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.upgraded);
    if (!upgradable.length) return showMap('Every card already shines. You rest instead.');
    const grid2 = el('<div class="cardgrid"></div>');
    for (const { c, i } of upgradable.slice(0, 10)) {
      grid2.append(cardEl(c, {
        onClick: () => {
          run.deck[i] = { id: c.id, upgraded: true };
          sfx.coin();
          showMap(`${CARDS[c.id].name} is reforged. It hums faintly.`);
        },
      }));
    }
    choiceScreen('🔨 Reforge', 'Choose a card to upgrade:', [grid2], []);
  });
  grid.append(rest, smith);
  choiceScreen('🏮 Lantern Rest', 'A dry landing, a lit niche, a moment above the waterline.', [grid], []);
}

function showShop() {
  const rng = run.rng;
  const cardOffers = rewardPool(rng, 3, []).map(id => ({
    id, price: CARDS[id].rarity === 'rare' ? rng.int(140, 175) : CARDS[id].rarity === 'uncommon' ? rng.int(80, 105) : rng.int(45, 65),
  }));
  const unowned = Object.keys(RELICS).filter(id => !run.relics.includes(id));
  const relicOffer = unowned.length ? { id: rng.pick(unowned), price: rng.int(150, 190) } : null;
  const potionOffer = { id: rng.pick(Object.keys(POTIONS)), price: rng.int(35, 55) };
  let removePrice = 75;

  function render() {
    const grid = el('<div class="cardgrid"></div>');
    for (const offer of cardOffers) {
      const holder = el('<div></div>');
      const node = cardEl({ id: offer.id, upgraded: false }, {
        onClick: () => {
          if (offer.sold || run.gold < offer.price) return;
          run.gold -= offer.price; offer.sold = true;
          run.deck.push({ id: offer.id, upgraded: false });
          sfx.coin(); render();
        },
      });
      if (offer.sold) node.classList.add('soldout');
      holder.append(node, el(`<div class="price">🪙 ${offer.sold ? 'SOLD' : offer.price}</div>`));
      grid.append(holder);
    }
    const side = el('<div class="cardgrid" style="margin-top:26px"></div>');
    if (relicOffer) {
      const r = RELICS[relicOffer.id];
      const node = el(`<div class="panel bigchoice" style="width:260px;padding:18px">
        <div class="ico">${r.ico}</div><h3>${r.name}</h3><p>${r.text}</p>
        <div class="price">🪙 ${relicOffer.sold ? 'SOLD' : relicOffer.price}</div></div>`);
      if (relicOffer.sold) node.classList.add('soldout');
      node.addEventListener('click', () => {
        if (relicOffer.sold || run.gold < relicOffer.price) return;
        run.gold -= relicOffer.price; relicOffer.sold = true;
        gainRelic(relicOffer.id); sfx.coin(); render();
      });
      side.append(node);
    }
    const p = POTIONS[potionOffer.id];
    const pNode = el(`<div class="panel bigchoice" style="width:260px;padding:18px">
      <div class="ico">${p.ico}</div><h3>${p.name}</h3><p>${p.text}</p>
      <div class="price">🪙 ${potionOffer.sold ? 'SOLD' : potionOffer.price}</div></div>`);
    if (potionOffer.sold) pNode.classList.add('soldout');
    pNode.addEventListener('click', () => {
      if (potionOffer.sold || run.gold < potionOffer.price || run.potions.length >= 3) return;
      run.gold -= potionOffer.price; potionOffer.sold = true;
      run.potions.push(potionOffer.id); sfx.coin(); render();
    });
    side.append(pNode);
    const removeNode = el(`<div class="panel bigchoice" style="width:260px;padding:18px">
      <div class="ico">✂️</div><h3>Cut a Card</h3><p>The trader snips one card from your deck, forever.</p>
      <div class="price">🪙 ${removePrice}</div></div>`);
    removeNode.addEventListener('click', () => {
      if (run.gold < removePrice) return;
      const grid2 = el('<div class="cardgrid"></div>');
      run.deck.forEach((c, i) => {
        grid2.append(cardEl(c, {
          onClick: () => {
            run.gold -= removePrice; removePrice += 25;
            run.deck.splice(i, 1); sfx.coin(); render();
          },
        }));
      });
      const back = el('<button class="btn ghost">← Back to the trader</button>');
      back.addEventListener('click', render);
      choiceScreen('✂️ Cut a Card', 'Which card does the water keep?', [grid2], [back]);
    });
    side.append(removeNode);
    const leave = el('<button class="btn">Leave the trader →</button>');
    leave.addEventListener('click', () => showMap('The trader poles away into the dark, humming.'));
    choiceScreen('🪙 The Tide Trader',
      `“Everything the sea swallowed, keeper — priced to move.” &nbsp; You carry <span class="kw">🪙 ${run.gold}</span>.`,
      [grid, side], [leave]);
  }
  render();
}

const EVENTS = [
  {
    title: '❓ The Sunken Chapel',
    text: 'A chapel bell hangs below the waterline, green with age. Something glints inside it — and something else is breathing in the dark of the nave.',
    choices: [
      { label: 'Reach into the bell', sub: 'Gain a relic, lose 8 HP', apply() {
          const unowned = Object.keys(RELICS).filter(id => !run.relics.includes(id));
          if (unowned.length) gainRelic(run.rng.pick(unowned));
          run.hp = Math.max(1, run.hp - 8);
          return 'Cold teeth close on your wrist — but your hand comes back holding something old and useful.';
        } },
      { label: 'Ring it once', sub: 'Heal 10 HP', apply() {
          run.hp = Math.min(run.maxHp, run.hp + 10);
          return 'The note rolls through the water. For a moment, everything down here remembers being dry.';
        } },
      { label: 'Swim on', sub: 'Nothing happens', apply: () => 'You leave the bell to its congregation.' },
    ],
  },
  {
    title: '❓ The Drowned Library',
    text: 'Shelves of swollen ledgers. One book is dry. It is open to a page with your name on it, in handwriting you almost recognise.',
    choices: [
      { label: 'Read the page', sub: 'Add a rare card, lose 6 Max HP', apply() {
          const rares = Object.keys(CARDS).filter(id => CARDS[id].rarity === 'rare');
          run.deck.push({ id: run.rng.pick(rares), upgraded: false });
          run.maxHp -= 6; run.hp = Math.min(run.hp, run.maxHp);
          return 'The page teaches you something the tower would rather keep. It costs you a little of yourself.';
        } },
      { label: 'Sell the ledgers', sub: 'Gain 70 gold', apply() {
          run.gold += 70;
          return 'The trader pays well for other people\'s endings.';
        } },
      { label: 'Close the book', sub: 'Upgrade a random card', apply() {
          const plain = run.deck.filter(c => !c.upgraded);
          if (plain.length) run.rng.pick(plain).upgraded = true;
          return 'You close it gently. Somewhere, a card in your deck burns a little brighter.';
        } },
    ],
  },
  {
    title: '❓ A School of Glass Fish',
    text: 'A thousand glass fish turn as one, each carrying a coin in its mouth. They are watching your lantern the way creditors watch a door.',
    choices: [
      { label: 'Feed them light', sub: 'Lose 40 gold, heal 16 HP', apply() {
          if (run.gold < 40) return 'You have nothing they want. They drift away, disappointed.';
          run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 16);
          return 'They nibble the lamplight and leave you strangely mended.';
        } },
      { label: 'Scatter them', sub: 'Gain 55 gold, lose 6 HP', apply() {
          run.gold += 55; run.hp = Math.max(1, run.hp - 6);
          return 'Coins rain down. So do a thousand small cuts.';
        } },
      { label: 'Watch them pass', sub: 'Gain a potion', apply() {
          if (run.potions.length < 3) run.potions.push(run.rng.pick(Object.keys(POTIONS)));
          return 'One fish drops a phial at your feet, as if paying a toll.';
        } },
    ],
  },
];

function showEvent() {
  const ev = run.rng.pick(EVENTS);
  const grid = el('<div class="cardgrid"></div>');
  for (const choice of ev.choices) {
    const node = el(`<div class="panel bigchoice"><h3>${choice.label}</h3><p>${choice.sub}</p></div>`);
    node.addEventListener('click', () => {
      const result = choice.apply();
      sfx.coin();
      const cont = el('<button class="btn">Continue →</button>');
      cont.addEventListener('click', () => showMap('The tower keeps its counsel.'));
      choiceScreen(ev.title, `<span class="eventtext">${esc(result)}</span>`, [], [cont]);
      if (run.hp <= 0) showEnd(false);
    });
    grid.append(node);
  }
  choiceScreen(ev.title, `<span class="eventtext">${esc(ev.text)}</span>`, [grid], []);
}

function showEnd(won) {
  combat = null; topbar();
  const mins = Math.max(1, Math.round((Date.now() - run.stats.started) / 60000));
  if (won) sfx.win(); else sfx.die();
  const again = el('<button class="btn">🏮 Descend again</button>');
  again.addEventListener('click', showTitle);
  choiceScreen(
    won ? '🕯️ The Lamp Is Lit' : '🌊 The Light Goes Out',
    won
      ? 'The Hollow Keeper folds like a wet coat. Below you, the great lamp catches — and the whole drowned tower answers, window by window.'
      : `The water closes over the lantern at landing ${run.floor + 1}. The tower keeps another keeper.`,
    [el(`<div class="stats">
      <div><div class="v">${run.floor + 1}/9</div><div class="k">LANDINGS</div></div>
      <div><div class="v">${run.stats.fights}</div><div class="k">FIGHTS WON</div></div>
      <div><div class="v">${run.deck.length}</div><div class="k">DECK SIZE</div></div>
      <div><div class="v">${run.stats.damageDealt}</div><div class="k">DAMAGE DEALT</div></div>
      <div><div class="v">${mins}m</div><div class="k">DESCENT TIME</div></div>
    </div>`)],
    [again],
  );
}

// ---------------- keyboard ----------------
addEventListener('keydown', e => {
  if (!combat || busy) return;
  if (e.key >= '1' && e.key <= '9') {
    const i = Number(e.key) - 1;
    if (i < combat.hand.length) onCardClick(i);
  } else if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
    e.preventDefault(); onEndTurn();
  } else if (e.key === 'Escape') {
    selected = null; potionArmed = null; renderCombat();
  }
});

// ---------------- screenshot staging ----------------
// ?shot=combat|map|reward|boss&seed=word — builds a real mid-run state so the
// entry screenshots are honest renders of the game itself.
function stageShot(kind, seed) {
  newRun(seed);
  run.hp = 64; run.gold = 132; run.floor = 5;
  run.deck = [
    'spark_jab', 'spark_jab', 'guard_wick', 'guard_wick', 'harpoon_lunge', 'lantern_swing',
    'cinder_arc', 'tide_cutter', 'oilskin', 'second_wind', 'ember_rain', 'salt_circle',
    'brass_heart', 'mist_veil', 'bell_strike',
  ].map((id, i) => ({ id, upgraded: i === 4 || i === 10 }));
  run.relics = ['brass_compass', 'ember_wick', 'anchor_charm'];
  run.potions = ['ember_flask', 'surge'];
  // mark a plausible path down the chart
  let node = run.map.byId['0-0'];
  for (let r = 1; r <= 5; r++) {
    node = run.map.byId[node.next[0]];
    node.done = true; run.at = node.id;
  }
  if (kind === 'map') { showMap('Five landings down. The chart branches — elite, trader, or strange water?'); return; }
  if (kind === 'reward') {
    run.stats.fights = 5;
    run.gold += 47;
    showReward(47, [POTIONS.tonic], 'glass_eye', 'elite');
    run.relics.push('glass_eye'); topbar();
    return;
  }
  const isBoss = kind === 'boss';
  const enemyIds = isBoss ? ['hollow_keeper'] : ['pale_angler', 'glass_eel'];
  combat = createCombat(run, run.rng, enemyIds, isBoss ? 8 : 5);
  combat.kind = isBoss ? 'boss' : 'battle';
  run.floor = isBoss ? 8 : 5;
  startPlayerTurn(run, combat);
  // a readable, honest hand for the camera
  combat.hand = ['bell_strike', 'ember_rain', 'salt_circle', 'tide_cutter', 'trim_wick']
    .map((id, i) => ({ id, upgraded: i === 1 }));
  combat.block = 9;
  combat.status.strength = 2;
  combat.enemies[0].status.vuln = 2;
  if (combat.enemies[1]) combat.enemies[1].status.brine = 3;
  combat.enemies[0].hp = Math.floor(combat.enemies[0].maxHp * 0.72);
  if (isBoss) combat.enemies[0].step = 4; // Last Light: the big declared hit
  renderCombat();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) stageShot(params.get('shot'), params.get('seed') || 'lantern-7');
else showTitle();

})();
