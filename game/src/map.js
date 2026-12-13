// The tower chart: nine landings from the flooded gate to the Hollow Keeper.
// Rows run bottom (row 0, the gate) to top (row 8, the boss).
export const NODE_META = {
  start: { ico: '🚪', label: 'Gate' },
  battle: { ico: '⚔️', label: 'Fight' },
  elite: { ico: '💀', label: 'Elite' },
  rest: { ico: '🏮', label: 'Lantern Rest' },
  shop: { ico: '🪙', label: 'Tide Trader' },
  event: { ico: '❓', label: 'Strange Water' },
  boss: { ico: '🕯️', label: 'The Hollow Keeper' },
};

export function generateMap(rng) {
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
