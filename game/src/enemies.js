// The drowned things of the tower. Each enemy cycles a pattern of intents;
// the intent bubble always tells the truth about the coming turn.
export const ENEMIES = {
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

export function encounterFor(rng, row, kind) {
  if (kind === 'boss') return ['hollow_keeper'];
  if (kind === 'elite') return [rng.pick(['choir_teeth', 'bellringer'])];
  const early = [['brine_hound'], ['lantern_moth', 'lantern_moth'], ['rust_crab'], ['glass_eel'], ['brine_hound', 'lantern_moth']];
  const mid = [['salt_wraith'], ['pale_angler'], ['glass_eel', 'brine_hound'], ['rust_crab', 'lantern_moth'], ['salt_wraith', 'lantern_moth']];
  const late = [['pale_angler', 'glass_eel'], ['salt_wraith', 'brine_hound'], ['pale_angler'], ['rust_crab', 'salt_wraith']];
  if (row <= 2) return rng.pick(early);
  if (row <= 5) return rng.pick(mid);
  return rng.pick(late);
}

export function intentText(intent, enemy) {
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
