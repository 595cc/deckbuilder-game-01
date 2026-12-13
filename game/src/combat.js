// Turn-based card combat. Pure state transitions; main.js renders and animates
// the event list each action returns (damage numbers, shakes, sounds).
import { cardDef } from './cards.js';
import { ENEMIES } from './enemies.js';

export function makeEnemy(rng, id, row) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]) + (row >= 6 && !def.boss && !def.elite ? 4 : 0);
  return {
    id, name: def.name, art: def.art, scale: def.scale,
    hp, maxHp: hp, block: 0, status: {}, pattern: def.pattern,
    step: rng.int(0, def.pattern.length - 1), alive: true,
    elite: !!def.elite, boss: !!def.boss,
  };
}
export const intentOf = enemy => enemy.pattern[enemy.step % enemy.pattern.length];

export function createCombat(run, rng, enemyIds, row) {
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

export function startPlayerTurn(run, combat) {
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

export function needsTarget(def) {
  return (def.fx.dmg && !def.fx.all && !def.fx.random) || false;
}

export function playCard(run, combat, handIndex, target) {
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

export function usePotion(run, combat, potionId, target) {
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

export function endPlayerTurn(run, combat) {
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
