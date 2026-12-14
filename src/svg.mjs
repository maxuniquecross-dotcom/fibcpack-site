// Default product illustrations in the brand colours (navy + gold from the logo).
// They stand in until the client sends real product photos.
const N = '#011D3F';
const G = '#E2A20E';

const open = (vb = '0 0 400 400') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="400" height="400">`;

const defs = `<defs>
<pattern id="w" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5h7" stroke="${N}" stroke-opacity=".07" stroke-width="1.2"/><path d="M3.5 0v7" stroke="${N}" stroke-opacity=".04" stroke-width="1.2"/></pattern>
<linearGradient id="fr" x1="0" x2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EDF0F4"/></linearGradient>
</defs>`;

const loop = (x, y, h = 46, w = 10, sw = 7, op = 1) =>
  `<path d="M${x - w} ${y + 6} C${x - w - 8} ${y - h} ${x + w + 8} ${y - h} ${x + w} ${y + 6}" fill="none" stroke="${N}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`;

const tie = (x, y, w, h = 11) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${G}" stroke="${N}" stroke-width="2.5"/>`;

export function bag({ loops = 4, top = 'open', bottom = 'flat', liner = false, vent = false, swoosh = false, dims = false } = {}) {
  let s = open() + defs;
  s += `<ellipse cx="212" cy="346" rx="150" ry="15" fill="${N}" opacity=".10"/>`;
  if (loops === 4) s += loop(150, 133, 40, 8, 6, 0.85) + loop(320, 133, 40, 8, 6, 0.85);
  if (bottom === 'spout') {
    s += `<path d="M194 318v42a14 5 0 0 0 28 0v-42z" fill="#DCE1E8" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>` + tie(190, 346, 36, 8);
  }
  // side + front panels
  const side = 'M265 165 L320 133 Q331 218 320 303 L265 335 Q273 250 265 165Z';
  const front = 'M95 165 L265 165 Q273 250 265 335 Q180 344 95 335 Q87 250 95 165Z';
  s += `<path d="${side}" fill="#D3DAE3" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="${side}" fill="url(#w)"/>`;
  s += `<path d="${front}" fill="url(#fr)" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="${front}" fill="url(#w)"/>`;
  if (vent) {
    for (let x = 114; x <= 250; x += 15) s += `<path d="M${x} 176 Q${x} 250 ${x} 327" stroke="${N}" stroke-opacity=".14" stroke-width="5" fill="none"/>`;
    for (let x = 280; x <= 312; x += 15) s += `<path d="M${x} ${168 - (x - 265) * 0.58} V${318 - (x - 265) * 0.58}" stroke="${N}" stroke-opacity=".12" stroke-width="4"/>`;
  }
  s += `<path d="M106 172 Q100 250 106 326M254 172 Q261 250 254 326" stroke="${N}" stroke-opacity=".28" stroke-dasharray="3 5" fill="none" stroke-width="1.6"/>`;
  s += `<rect x="186" y="205" width="54" height="66" rx="3" fill="#fff" stroke="${N}" stroke-width="2.5"/><path d="M195 220h36M195 232h36M195 244h22" stroke="${N}" stroke-opacity=".32" stroke-width="2.5" stroke-linecap="round"/>`;
  if (swoosh) s += `<path d="M78 318 Q190 252 346 236" stroke="${G}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  // top
  const topFace = 'M95 165 L150 133 L320 133 L265 165Z';
  if (top === 'open') {
    s += `<path d="${topFace}" fill="#0B2A4F" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M110 160 L156 139 L306 139" stroke="#2A4F7E" stroke-width="3" fill="none"/>`;
    if (liner) {
      s += `<path d="M101 163 V149 L153 119 L316 119 V133 L262 163Z" fill="#CFE0F2" stroke="#4E79AC" stroke-width="2.5" stroke-linejoin="round"/><path d="M101 149 L153 119 L316 119 L262 149Z" fill="#E9F2FB" stroke="#4E79AC" stroke-width="2.5" stroke-linejoin="round"/><path d="M118 146 L160 124 L300 124" stroke="#4E79AC" stroke-opacity=".5" stroke-width="2" fill="none"/>`;
    }
  } else {
    s += `<path d="${topFace}" fill="#E3E8EE" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>`;
    if (top === 'duffle') {
      s += `<path d="M265 165 L320 133 L236 97 L228 104Z" fill="#CBD3DE" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>`;
      s += `<path d="M95 165 L265 165 L228 104 L192 104Z" fill="#F2F4F7" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>`;
      s += `<path d="M140 161 L199 107M182 162 L208 107M224 162 L218 107" stroke="${N}" stroke-opacity=".22" stroke-width="2"/>`;
      s += `<path d="M195 96 Q190 74 204 70 Q212 58 221 70 Q238 72 233 96Z" fill="#F2F4F7" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>` + tie(187, 93, 52, 12);
    }
    if (top === 'spout') {
      s += `<ellipse cx="208" cy="149" rx="18" ry="6" fill="#C9D1DC" stroke="${N}" stroke-width="3"/>`;
      s += `<path d="M190 149 V102 H226 V149 A18 6 0 0 1 190 149Z" fill="#EEF1F5" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>`;
      s += `<path d="M192 102 Q187 84 200 80 Q208 69 217 80 Q231 82 224 102Z" fill="#EEF1F5" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>` + tie(185, 112, 46, 10);
    }
  }
  if (loops === 4) s += loop(95, 165) + loop(265, 165);
  if (loops === 2) s += loop(122, 149, 92, 15, 8) + loop(292, 149, 92, 15, 8);
  if (dims) {
    s += `<g stroke="${N}" stroke-opacity=".55" stroke-width="1.6" fill="none"><path d="M95 372 H265M95 365 V379M265 365 V379" /><path d="M58 165 V335M51 165 H65M51 335 H65"/><path d="M284 352 L338 320M281 346 L287 358M335 314 L341 326"/></g>`;
  }
  return s + '</svg>';
}

export function truck() {
  return open() + defs + `
<ellipse cx="200" cy="318" rx="175" ry="12" fill="${N}" opacity=".10"/>
<path d="M40 286 H372" stroke="${N}" stroke-width="3" stroke-linecap="round"/>
<path d="M276 196 H330 Q350 196 356 218 L364 252 V286 H276Z" fill="#fff" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>
<path d="M300 208 H330 Q342 208 346 222 L350 240 H300Z" fill="#CFE0F2" stroke="${N}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M44 282 V176 Q160 140 270 176 V282Z" fill="#0B2A4F" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>
<path d="M56 180 Q160 150 258 180" stroke="#2A4F7E" stroke-width="3" fill="none"/>
<path d="M98 160 V280M152 152 V280M206 156 V280" stroke="${G}" stroke-width="4"/>
${[60, 82, 104, 126, 148, 170, 192, 214, 236, 258].map((x) => `<circle cx="${x}" cy="270" r="4" fill="${G}" stroke="${N}" stroke-width="1.5"/>`).join('')}
${[96, 150, 318].map((x) => `<circle cx="${x}" cy="292" r="21" fill="#1A2433" stroke="${N}" stroke-width="3"/><circle cx="${x}" cy="292" r="8" fill="#C9D1DC"/>`).join('')}
</svg>`;
}

export function tent() {
  return open() + defs + `
<ellipse cx="200" cy="318" rx="170" ry="13" fill="${N}" opacity=".10"/>
<path d="M60 308 V196 Q200 74 340 196 V308Z" fill="url(#fr)" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>
<path d="M60 308 V196 Q200 74 340 196 V308Z" fill="url(#w)"/>
<path d="M60 196 Q200 74 340 196" stroke="${G}" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M110 308 V160M160 308 V126M240 308 V126M290 308 V160" stroke="${N}" stroke-opacity=".22" stroke-width="3"/>
<path d="M168 308 V222 Q200 200 232 222 V308Z" fill="#0B2A4F" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>
<path d="M232 222 Q252 262 236 308 H232Z" fill="#E3E8EE" stroke="${N}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M40 308 H360" stroke="${N}" stroke-width="3" stroke-linecap="round"/>
</svg>`;
}

export function wagon() {
  return open() + defs + `
<ellipse cx="200" cy="322" rx="172" ry="12" fill="${N}" opacity=".10"/>
<path d="M58 206 Q56 142 200 136 Q344 142 342 206Z" fill="#EEF2F7" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>
<path d="M58 206 Q56 142 200 136 Q344 142 342 206Z" fill="url(#w)"/>
${[150, 250].map((x) => `<path d="M${x - 13} 146 V112 H${x + 13} V146" fill="#EEF2F7" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>` + tie(x - 17, 120, 34, 9)).join('')}
<rect x="46" y="200" width="308" height="86" rx="4" fill="#163B6B" stroke="${N}" stroke-width="3"/>
<path d="M98 204 V282M150 204 V282M200 204 V282M250 204 V282M302 204 V282" stroke="#0B2A4F" stroke-width="4"/>
<path d="M46 214 H354" stroke="${G}" stroke-width="4"/>
<path d="M40 300 H360" stroke="${N}" stroke-width="3" stroke-linecap="round"/>
${[88, 124, 276, 312].map((x) => `<circle cx="${x}" cy="296" r="15" fill="#1A2433" stroke="${N}" stroke-width="3"/><circle cx="${x}" cy="296" r="5" fill="#C9D1DC"/>`).join('')}
</svg>`;
}

export function placeholder() {
  return open() + `
<rect x="28" y="28" width="344" height="344" rx="10" fill="none" stroke="${N}" stroke-opacity=".28" stroke-width="2.5" stroke-dasharray="8 8"/>
<path d="M150 150 H250 L262 280 H138Z" fill="none" stroke="${N}" stroke-opacity=".25" stroke-width="3" stroke-linejoin="round"/>
<path d="M162 150 C150 100 190 100 180 150M220 150 C210 100 250 100 238 150" fill="none" stroke="${N}" stroke-opacity=".25" stroke-width="3"/>
<circle cx="200" cy="216" r="26" fill="${G}"/><path d="M200 203 V229M187 216 H213" stroke="${N}" stroke-width="4" stroke-linecap="round"/>
</svg>`;
}

export const productImages = {
  'bag-2-open': () => bag({ loops: 2, top: 'open' }),
  'bag-2-spout': () => bag({ loops: 2, top: 'spout' }),
  'bag-4-open': () => bag({ loops: 4, top: 'open' }),
  'bag-4-duffle': () => bag({ loops: 4, top: 'duffle' }),
  'bag-4-spout': () => bag({ loops: 4, top: 'spout', bottom: 'spout' }),
  'bag-4-liner': () => bag({ loops: 4, top: 'open', liner: true }),
  'bag-4-vent': () => bag({ loops: 4, top: 'open', vent: true }),
  'hero-bag': () => bag({ loops: 4, top: 'duffle', swoosh: true, dims: true }),
  truck,
  tent,
  'wagon-liner': wagon,
  placeholder,
};
