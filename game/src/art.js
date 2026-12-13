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

export function keeperArt(size = 210) {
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

export function creatureArt(kind, size = 200) {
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

export function cardArt(kind) {
  const d = GLYPHS[kind] || GLYPHS.spark;
  return `<svg viewBox="0 0 120 104" preserveAspectRatio="xMidYMid meet">${DEFS}
    <circle cx="60" cy="52" r="40" fill="url(#glow)"/>
    <path d="${d}" fill="rgba(255,217,143,.22)" stroke="#ffd98f" stroke-width="4"
      stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
