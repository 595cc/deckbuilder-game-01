// Shared DOM pieces: cards, top bar, status chips, tooltips.
import { cardDef, RELICS, POTIONS } from './cards.js';
import { cardArt } from './art.js';

export const el = html => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardEl(card, opts = {}) {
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

export function statusChips(status) {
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

export function renderTopbar(run, handlers) {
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

export function bindTips(root) {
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

export function showDeckOverlay(title, cards) {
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
