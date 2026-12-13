// Every card the keeper can carry. Effects are data; combat.js interprets them.
// fx keys: dmg, hits, block, draw, energy, heal, vuln, weak, brine, strength,
// thorns, all (hits every enemy), random (hits random enemies), exhaust, selfHp.
export const CARDS = {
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

export const STARTER_DECK = [
  'spark_jab', 'spark_jab', 'spark_jab', 'spark_jab',
  'guard_wick', 'guard_wick', 'guard_wick', 'guard_wick',
  'harpoon_lunge', 'lantern_swing',
];

export const RELICS = {
  brass_compass: { name: 'Brass Compass', ico: '🧭', text: 'Draw 1 extra card on your first turn of each fight.' },
  salt_locket:   { name: 'Salt Locket', ico: '🐚', text: '+8 Max HP, and heal 8 now.' },
  ember_wick:    { name: 'Ember Wick', ico: '🔥', text: 'Your first Attack each fight deals +4 damage.' },
  tide_pearl:    { name: 'Tide Pearl', ico: '🫧', text: 'Gain 1 extra Energy on your first turn of each fight.' },
  iron_lung:     { name: 'Iron Lung', ico: '🫁', text: 'Heal 3 HP after each fight.' },
  glass_eye:     { name: 'Glass Eye', ico: '👁️', text: 'Enemies start each fight with 1 Vulnerable.' },
  anchor_charm:  { name: 'Anchor Charm', ico: '⚓', text: 'Start each fight with 5 Block.' },
  moth_jar:      { name: 'Moth Jar', ico: '🫙', text: 'Gain a random potion after each elite fight.' },
};

export const POTIONS = {
  ember_flask: { name: 'Ember Flask', ico: '🧪', text: 'Deal 14 damage to an enemy.', fx: { dmg: 14 }, targeted: true },
  tonic:       { name: 'Keeper Tonic', ico: '🍶', text: 'Heal 12 HP.', fx: { heal: 12 } },
  surge:       { name: 'Surge Draught', ico: '⚡', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  mist:        { name: 'Mist Phial', ico: '🌫️', text: 'Gain 14 Block.', fx: { block: 14 } },
};

export function cardDef(id, upgraded) {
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

export function rewardPool(rng, count, ownedIds) {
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
