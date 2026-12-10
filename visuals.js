const PAPER = '#fff8e8', INK = '#263532', RED = '#be483c', GOLD = '#b99a61';
const svg = (body, view = '0 0 100 144', cls = 'card-illustration') => `<svg class="${cls}" viewBox="${view}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
const fragment = markup => markup.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const suitPaths = [
  'M12 1C9 5 1 9 1 15a6 6 0 0 0 10 4c0 3-2 4-4 5h10c-2-1-4-2-4-5a6 6 0 0 0 10-4C23 9 15 5 12 1Z',
  'M12 23 2 13C-5 5 5-3 12 5c7-8 17 0 10 8Z',
  'm12 0 11 12-11 12L1 12Z',
  'M12 1a6 6 0 0 0-4 10A6 6 0 1 0 11 20c0 2-2 3-4 4h10c-2-1-4-2-4-4a6 6 0 1 0 3-9A6 6 0 0 0 12 1Z',
];
const suit = (s, x, y, size = 18, color = 'currentColor', invert = false) => `<g data-pip="${s}" transform="translate(${x} ${y}) ${invert ? 'rotate(180)' : ''} scale(${size / 24}) translate(-12 -12)"><path d="${suitPaths[s]}" fill="${color}"/></g>`;
const pipPositions = {
  2: [[50, 39], [50, 105]],
  3: [[50, 39], [50, 72], [50, 105]],
  4: [[32, 39], [68, 39], [32, 105], [68, 105]],
  5: [[32, 39], [68, 39], [50, 72], [32, 105], [68, 105]],
  6: [[32, 39], [68, 39], [32, 72], [68, 72], [32, 105], [68, 105]],
  7: [[32, 36], [68, 36], [50, 54], [32, 72], [68, 72], [32, 108], [68, 108]],
  8: [[32, 36], [68, 36], [50, 54], [32, 72], [68, 72], [50, 90], [32, 108], [68, 108]],
  9: [[32, 34], [68, 34], [32, 59], [68, 59], [50, 72], [32, 85], [68, 85], [32, 110], [68, 110]],
  10: [[32, 34], [68, 34], [50, 47], [32, 59], [68, 59], [32, 85], [68, 85], [50, 97], [32, 110], [68, 110]],
};

function royal(rank, s) {
  const color = s === 1 || s === 2 ? RED : INK;
  const crown = rank === 12
    ? `<path d="m25 20 5-14 10 8 9-12 8 12 11-8 3 14Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`
    : rank === 13
      ? `<path d="m26 20-3-16 14 8L48 0l11 12 14-8-4 16Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`
      : `<path d="M24 20q5-19 32-15l15 14-28-1Z" fill="${color}"/><path d="m32 5-5-10 14 7" fill="${GOLD}"/>`;
  const staff = rank === 12
    ? `<path d="M78 83 75 40" stroke="${INK}" stroke-width="2"/><path d="M75 41q-17-3-7-13-2-14 9-7 15-4 9 8 8 12-11 12Z" fill="${color}" stroke="${GOLD}" stroke-width="2"/><circle cx="76" cy="31" r="4" fill="${GOLD}"/>`
    : `<path d="M76 87V12l7-10 5 12-6 73Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/><path d="M68 60h23" stroke="${INK}" stroke-width="4"/>`;
  const portrait = `${staff}<path d="M12 89V71l20-12h30l12 17v13Z" fill="${color}" stroke="${INK}" stroke-width="1.5"/><path d="m31 60 14 20 16-20 6 29H23Z" fill="${GOLD}"/><path d="m34 62 11 12 12-12-3-12H37Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.2"/><path d="M29 23q-5 21 11 36 18 0 23-24l-6-17Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.7"/><path d="M29 22q-8 21 5 30l-1-22 19-8 8 12 6-5-2-10Z" fill="${INK}"/>${crown}<path d="m40 34 5-2m9 0 5 2m-9 1-2 9 5 1m-12 6q6 4 12-1" stroke="${INK}" stroke-width="1.5" fill="none"/><path d="m19 72 8 16m-10-7 19 4m27-11 7 14M41 81l5 7 7-7" stroke="${PAPER}" stroke-width="2" fill="none"/>`;
  return `<rect x="23" y="25" width="54" height="94" rx="1" fill="${PAPER}" stroke="${GOLD}" stroke-width=".8"/><path d="m24 72 26-45 26 45-26 45Z" fill="${color}" opacity=".09"/><g transform="translate(26 28) scale(.5)">${portrait}</g><g transform="translate(74 116) rotate(180) scale(.5)">${portrait}</g><path d="M24 72h52" stroke="${GOLD}" stroke-width=".8"/>`;
}

function joker() {
  return `<path d="m25 74 5-39 18 18 17-25 14 45-27 25Z" fill="${RED}" stroke="${INK}" stroke-width="1.5"/><path d="m31 36 15 19 18-25 9 38-23 14Z" fill="${INK}"/><circle cx="30" cy="35" r="4" fill="${GOLD}"/><circle cx="65" cy="28" r="4" fill="${GOLD}"/><circle cx="78" cy="73" r="4" fill="${GOLD}"/><path d="M30 71q21-19 40 0l-3 21-18 12-17-13Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/><path d="m38 78 8-4m10 0 8 4m-24 8q11 13 22-1" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="m32 98 17 8 18-11-5 22-13-7-12 9Z" fill="${GOLD}"/><circle cx="50" cy="125" r="3" fill="${RED}"/>`;
}

export function cardFace(c) {
  if (c.m) return hwatuFace(c);
  const color = c.s === 1 || c.s === 2 ? RED : INK;
  let body;
  if (c.r === 0) body = joker();
  else if (c.r >= 11) body = royal(c.r, c.s) + `<circle cx="50" cy="72" r="9" fill="${PAPER}" stroke="${GOLD}" stroke-width=".6"/>` + suit(c.s, 50, 72, 12, color);
  else if (c.r === 1) body = `<path d="m50 27 28 45-28 45-28-45Z" fill="none" stroke="${GOLD}" stroke-width=".6"/>${suit(c.s, 50, 72, 44, color)}<path d="M40 119h20m-15 4h10" stroke="${GOLD}" stroke-width=".7"/>`;
  else body = pipPositions[c.r].map(([x, y]) => suit(c.s, x, y, c.r > 8 ? 16 : 18, color, y > 72)).join('');
  return svg(`<path d="M18 8h64M8 23v98m84-98v98m-74 15h64" stroke="${GOLD}" stroke-width=".35" opacity=".5"/>${body}`);
}

export function cardBack() {
  const rings = Array.from({ length: 13 }, (_, i) => `<ellipse cx="50" cy="72" rx="29" ry="18" transform="rotate(${i * 15} 50 72)"/>`).join('');
  return svg(`<rect x="1" y="1" width="98" height="142" rx="6" fill="var(--back-base,#853e34)"/><rect x="6" y="6" width="88" height="132" rx="3" fill="none" stroke="${GOLD}" stroke-width="1"/><rect x="10" y="10" width="80" height="124" rx="2" fill="none" stroke="${GOLD}" stroke-width=".4"/><path d="M12 22 88 122M12 42 88 102M12 62 88 82M12 82 88 62M12 102 88 42M12 122 88 22" stroke="${GOLD}" stroke-width=".35" opacity=".45"/><g fill="none" stroke="${GOLD}" stroke-width=".5" opacity=".75">${rings}</g><path d="m50 35 25 37-25 37-25-37Z" fill="var(--back-base,#853e34)" stroke="${GOLD}" stroke-width="1"/>${suit(3, 50, 72, 24, '#dbc599')}<path d="m18 14 5 9-5 9-5-9Zm64 98 5 9-5 9-5-9ZM18 112l5 9-5 9-5-9Zm64-98 5 9-5 9-5-9Z" fill="none" stroke="${GOLD}" stroke-width=".7"/>`);
}

const blossom = (x, y, color = '#d76560', size = 9, petals = 5) => `<g transform="translate(${x} ${y})">${Array.from({ length: petals }, (_, i) => `<ellipse cy="-${size * .48}" rx="${size * .34}" ry="${size * .6}" transform="rotate(${i * 360 / petals})" fill="${color}" stroke="#532f2c" stroke-width=".35"/>`).join('')}<circle r="${size * .2}" fill="#d6b561"/></g>`;
const needles = (x, y, size = 17) => `<g transform="translate(${x} ${y})"><path d="${Array.from({ length: 11 }, (_, i) => { const a = (i * 16 + 10) * Math.PI / 180; return `M0 0 ${Math.cos(a) * size} ${-Math.sin(a) * size}`; }).join('')}" stroke="#254b3a" stroke-width="2.7"/><path d="M-16 1H16" stroke="#254b3a" stroke-width="3"/></g>`;
const bird = (x, y, color = '#5e654b', flip = false) => `<g transform="translate(${x} ${y}) ${flip ? 'scale(-1 1)' : ''}"><path d="m-17 4 10-9q12-12 21-3l3 8-16 10-15-3Z" fill="${color}" stroke="#23362d" stroke-width="1"/><path d="m-9 2 12-5-4 10-11 3Z" fill="#e9d9af"/><path d="m16-6 9 2-8 2Z" fill="#c5a264"/><circle cx="12" cy="-6" r="1.3" fill="#181e1b"/></g>`;

function hwatuFace(c) {
  const m = c.m, type = c.type, special = type === 'b' || type === 'a';
  const variant = Number(c.id?.split('-').at(-1) || 0) % 2;
  let scene = `<rect width="100" height="144" fill="#f8efdc"/>`;
  if (m === 1) scene += `<circle cx="68" cy="31" r="24" fill="#bc4535"/><path d="M20 144 39 65 77 13M28 111 7 77M37 74 77 79" fill="none" stroke="#3c4430" stroke-width="7"/>${[[14, 78], [40, 68], [73, 18], [75, 79], [31, 111]].map(([x, y]) => needles(x, y)).join('')}`;
  if (m === 2) scene += `<path d="M14 144 37 81 26 49 73 17M37 81 83 79M30 52 8 32" fill="none" stroke="#393d2d" stroke-width="5"/>${[[26, 49], [73, 18], [80, 79], [11, 32], [48, 36]].map(([x, y]) => blossom(x, y, '#a83d36', 10)).join('')}`;
  if (m === 3) scene += `<path d="M-3 53 46 12 104 39M39 19 37 86" stroke="#4c4436" stroke-width="5"/>${[[9, 42], [31, 23], [53, 20], [78, 30], [95, 44], [36, 63]].map(([x, y]) => blossom(x, y, '#e9b2a1', 14)).join('')}<path d="M0 140q40-28 100 0" fill="#243f32"/>`;
  if (m === 4) scene += `<path d="M0 22q55 18 100-10" stroke="#324b35" stroke-width="6" fill="none"/>${[13, 32, 53, 77, 91].map((x, i) => `<path d="M${x} 21v${40 + i % 3 * 15}" stroke="#3d5b3b" stroke-width="2"/>${[0, 1, 2, 3].map(j => blossom(x, 39 + j * 10 + i % 3 * 9, '#8b7e99', 8)).join('')}`).join('')}<path d="M0 143q55-28 100-8" fill="#425747"/>`;
  if (m === 5) scene += `<path d="M0 97q40-9 100 6v41H0Z" fill="#6d8982"/><path d="M0 111q50-11 100 4M0 125q50-11 100 4" stroke="#c8d2b5" fill="none" stroke-width="2"/><path d="M18 144 36 59 29 130 54 64 47 138 77 63 69 144" fill="#31553a"/>${[[32, 69], [58, 78], [79, 58]].map(([x, y]) => blossom(x, y, '#65547b', 12, 3)).join('')}`;
  if (m === 6) scene += `<path d="M18 144 38 81 71 40M32 105 7 67M41 80 81 101" stroke="#3d5b35" stroke-width="5" fill="none"/><path d="m14 100-9-26 23 10Zm34 17 30-17-8 26Z" fill="#3e603b"/>${blossom(65, 43, '#ab413f', 25, 8)}${blossom(17, 70, '#d48278', 19, 8)}`;
  if (m === 7) scene += `<path d="M10 144 33 66M27 144 57 69M53 144 84 68" stroke="#385538" stroke-width="4"/>${[18, 40, 65, 87].map((x, i) => `<path d="m${x} 129-17-17 20 3 11-18-1 26Z" fill="#345a39"/>${blossom(x, 81 + i % 2 * 14, '#a95159', 14, 7)}`).join('')}`;
  if (m === 8) scene += `<rect width="100" height="144" fill="#d7c78f"/><path d="M0 121Q40 23 100 103v41H0Z" fill="#283d35"/><path d="M12 144Q8 73 51 39M22 144Q30 79 74 48M41 144Q38 90 92 62M57 144Q57 89 99 78" stroke="#b8a36c" stroke-width="2" fill="none"/>${type === 'b' ? '<circle cx="60" cy="29" r="24" fill="#f7efcb"/>' : ''}`;
  if (m === 9) scene += `<path d="M16 144 37 84 73 46M38 83 13 43" fill="none" stroke="#375439" stroke-width="5"/>${blossom(24, 43, '#dbbd5d', 20, 12)}${blossom(75, 62, '#e1c569', 22, 12)}<path d="m37 111 15-20 1 23 18-4-15 19-22-5Z" fill="#42613d"/>`;
  if (m === 10) scene += `<path d="M18 144 38 63 82 12M33 88 5 56M40 61 87 87" stroke="#554330" stroke-width="5" fill="none"/>${[[17, 48], [45, 55], [76, 22], [79, 87]].map(([x, y]) => `<path d="m${x} ${y + 21}-4-12-12 2 7-10-9-4 13-2 2-14 6 12 10-6-3 11 12 4-14 6 1 14Z" fill="#b04b35" stroke="#733d2d" stroke-width=".6"/>`).join('')}`;
  if (m === 11) scene += `<path d="M0 144V103l17-17 13 12 16-19 18 19 18-11 18 15v42Z" fill="#233c32"/>${[20, 51, 80].map((x, i) => `<path d="M${x} 116V${47 + i % 2 * 11}" stroke="#35523c" stroke-width="5"/>${[0, 1, 2].map(j => blossom(x, 46 + j * 16 + i % 2 * 11, '#8e7195', 12, 5)).join('')}`).join('')}`;
  if (m === 12) scene += `<rect width="100" height="144" fill="#d7d2b8"/><path d="M5 0 29 76 14 144" stroke="#42513d" stroke-width="6" fill="none"/><path d="M13 22q53-32 81 4M19 43q62-24 76 4M23 64q54-13 71 4" stroke="#66774f" stroke-width="3" fill="none"/>${Array.from({ length: 9 }, (_, i) => `<path d="m${12 + i * 11} 3-11 136" stroke="#758476" stroke-width=".7" opacity=".6"/>`).join('')}`;
  if (type === 'b' && m === 1) scene += `<path d="M37 114q-20-29 9-43l12 7-7 17 19 20-14 8Z" fill="#faf4dd" stroke="#273e35" stroke-width="1.5"/><path d="M45 76q-3-33 13-31l4 7-10 1-3 25" fill="#faf4dd" stroke="#273e35" stroke-width="1.5"/><path d="m61 47 15 4-14 3Z" fill="#c9a252"/><path d="m56 116 7 24m-20-22-4 22" stroke="#a94b37" stroke-width="2"/>`;
  if (type === 'b' && m === 3) scene += `<path d="M4 83q46-19 92 0v48H4Z" fill="#a73f32" stroke="#74362a" stroke-width="2"/><path d="M5 89q23 38 45 0 23 38 45 0" fill="#f3d1a2"/><path d="M5 123h90M24 81v47m26-51v51m26-46v46" stroke="#f1c6a2" stroke-width="2"/>`;
  if (type === 'b' && m === 11) scene += `<path d="M51 17q-23 3-8 26l-8 21 23 9 12-32-14-8Z" fill="#d9b36c" stroke="#6a5139" stroke-width="1.3"/><path d="m44 54-29 43 30-17-9 39 24-39 20 29-7-46-18-5Z" fill="#c5a066" stroke="#6d563b" stroke-width="1.3"/><path d="M43 64 25 102m24-34-5 43m12-43 12 29" stroke="#f6e4ad" stroke-width="2"/><path d="m56 24 12 2-12 5" fill="#b94c37"/>`;
  if (type === 'b' && m === 12) scene += `<path d="M37 68q20-31 49 0Z" fill="#263e34" stroke="#c0ab76" stroke-width="1.5"/><path d="M63 67v38" stroke="#3b4435" stroke-width="2"/><circle cx="52" cy="83" r="8" fill="#e4c99d"/><path d="m44 91-8 38h31L58 91Z" fill="#313c32"/><path d="M44 127v15m14-15v15" stroke="#293a30" stroke-width="4"/>`;
  if (type === 'a' && [2, 4, 8, 12].includes(m)) scene += m === 8 ? `<path d="m15 39 13-8 12 9-12-3Zm35 12 14-9 13 10-13-3Zm-7-29 12-7 11 8-11-2Z" fill="#253c34"/>` : bird(60, m === 12 ? 106 : 91, m === 2 ? '#78814f' : '#303e34', m === 4);
  if (type === 'a' && m === 5) scene += `<path d="m5 89 77 12 10-13-77-13Z" fill="#d9bc78" stroke="#5e5639" stroke-width="2"/><path d="M17 83v27m60-17v25" stroke="#5d573e" stroke-width="4"/>`;
  if (type === 'a' && m === 6) scene += `<path d="M59 98c-22-28-31 4-5 12-19 11-1 23 9 0 21 22 34 3 7-4 24-17 1-34-7-3Z" fill="#ddbd6c" stroke="#5e4c37" stroke-width="1.5"/><path d="M62 96v22m0-20-5-7m5 7 6-7" stroke="#5e4c37" stroke-width="1.5"/>`;
  if (type === 'a' && m === 7) scene += `<path d="M28 114q-11-24 18-29 24-4 35 17l11 3-7 14-17 1-6 11-4-11H44l-6 11-3-15Z" fill="#6b6856" stroke="#333e30" stroke-width="1.5"/><path d="m74 100 1-15 10 16" fill="#535947"/><circle cx="78" cy="107" r="2" fill="#1d2c25"/>`;
  if (type === 'a' && m === 9) scene += `<path d="M30 99h49l-7 29H39Z" fill="#f5e9ce" stroke="#9d4e36" stroke-width="2"/><ellipse cx="54" cy="99" rx="25" ry="7" fill="#b34a36"/><ellipse cx="54" cy="98" rx="19" ry="3" fill="#ecd1a1"/><path d="M38 121h34" stroke="#b34a36" stroke-width="3"/>`;
  if (type === 'a' && m === 10) scene += `<path d="M24 111q-6-21 15-20l28 8 9-27 10 3-1 18-9 19-2 28h-5l-6-26-22 1-8 25h-5l1-29Z" fill="#d9bc88" stroke="#6b5237" stroke-width="1.3"/><path d="m80 75-1-21-9-8m9 13 10-9m-10 6 1-13" stroke="#6b5237" stroke-width="2" fill="none"/>`;
  if (type === 'r') {
    const blue = [6, 9, 10].includes(m);
    scene += `<g transform="rotate(${variant ? -7 : 8} 66 75)"><path d="M55 24h22v88l-11-8-11 8Z" fill="${blue ? '#344d75' : '#b64b40'}" stroke="${blue ? '#263a58' : '#823b32'}" stroke-width="1"/>${[1, 2, 3].includes(m) ? '<path d="m61 39 9-3-6 10 8 6-11 6m1 9 7-4-4 11 7 5-12 6" stroke="#ead1a4" stroke-width="2" fill="none"/>' : ''}</g>`;
  }
  if (type === 'd') scene += `<path d="M8 128q42-25 84 0v16H8Z" fill="#273e32"/><path d="M31 134h9m20 0h9" stroke="#c3b17e" stroke-width="4"/>`;
  if (!special && type !== 'r' && variant) scene += `<path d="M0 140q26-21 44-7t56-5v16H0Z" fill="#3e5a3d" opacity=".7"/>`;
  return svg(scene);
}

export const AVATARS = ['fox', 'raven', 'cat', 'hare'];
export function avatarArt(key = 'fox') {
  const faces = {
    fox: `<rect width="64" height="64" fill="#dbb68d"/><path d="M9 64q1-19 23-19 22 0 23 19" fill="#324640"/><path d="m13 39-1-28 17 10 6-1 17-9-1 29-18 14Z" fill="#c96e43" stroke="#754c33" stroke-width="1"/><path d="m16 17 9 9-10 4m33-13-9 9 10 4" fill="#443b31"/><path d="m14 32 18 9 18-9-6 15-12 8-12-8Z" fill="#fff0d3"/><path d="m22 32 5 2m10 0 5-2" stroke="#2c3c32" stroke-width="2.2"/><path d="m28 41 8 0-4 5Z" fill="#293c32"/><path d="m27 54 5 4 5-4-1 10h-8Z" fill="#b79960"/>`,
    raven: `<rect width="64" height="64" fill="#879c96"/><path d="M8 64q1-22 24-22 23 0 25 22" fill="#26332f"/><path d="m23 48 9 9 10-9-4 16H28Z" fill="#d4b987"/><path d="M18 37q-4-25 18-26 20 4 11 27L35 49 21 43Z" fill="#263637"/><path d="m35 28 22 9-19 4-4-7Z" fill="#ca9f5e"/><path d="m34 24 9 3" stroke="#e6d6a7" stroke-width="2"/><circle cx="38" cy="29" r="2" fill="#f5db97"/>`,
    cat: `<rect width="64" height="64" fill="#939c91"/><path d="M9 64q0-20 23-20t23 20" fill="#794b43"/><path d="m15 37-1-27 18 12 18-12-1 28-17 14Z" fill="#c6b796" stroke="#756a53" stroke-width="1"/><path d="m18 17 9 9-10 3m29-12-9 9 10 3" fill="#765c4d"/><path d="m20 32 7 1m10 0 7-1" stroke="#2a4035" stroke-width="2"/><path d="m29 40 6 0-3 4m-10-3-10-3m11 6-11 1m30-4 10-3m-11 6 11 1" stroke="#675342" stroke-width="1.3"/><path d="m27 54 5 4 5-4v10H27Z" fill="#c8a775"/>`,
    hare: `<rect width="64" height="64" fill="#b78376"/><path d="M8 64q1-20 24-20t24 20" fill="#414b54"/><ellipse cx="24" cy="20" rx="6" ry="17" fill="#e9dfc9"/><ellipse cx="41" cy="19" rx="6" ry="17" fill="#e9dfc9"/><ellipse cx="24" cy="19" rx="2" ry="12" fill="#c39a8d"/><ellipse cx="41" cy="18" rx="2" ry="12" fill="#c39a8d"/><path d="M17 32q15-15 31 0v11q-16 16-31 0Z" fill="#e9dfc9"/><circle cx="25" cy="34" r="2" fill="#39443b"/><circle cx="41" cy="34" r="2" fill="#39443b"/><path d="m29 41 7 0-3 5Z" fill="#a77668"/><path d="m26 54 7 4 6-4-2 10h-9Z" fill="#d4b987"/>`,
  };
  return svg(faces[key] || faces.fox, '0 0 64 64', 'avatar-illustration');
}

function coverCard(c, x, y, angle = 0, scale = 1) {
  const color = c.s === 1 || c.s === 2 ? RED : INK;
  const rank = ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 0: '★' })[c.r] || c.r;
  const body = fragment(c.m ? hwatuFace(c) : cardFace(c));
  return `<g transform="translate(${x} ${y}) rotate(${angle} 50 72) scale(${scale})"><rect x="4" y="8" width="100" height="144" rx="6" fill="#000" opacity=".18"/><rect width="100" height="144" rx="6" fill="${PAPER}" stroke="#d9cdb5" stroke-width="1"/>${body}${!c.m ? `<text x="8" y="21" font-family="Georgia,serif" font-size="18" font-weight="700" fill="${color}">${rank}</text>${suit(c.s, 13, 32, 11, color)}` : ''}</g>`;
}

const fruitShapes = [
  '<path d="M12 9C5 4 1 10 4 16c2 4 4 6 8 4 4 2 6 0 8-4 3-6-1-12-8-7Z" fill="#bd433a"/><path d="M12 9c-1-3 0-5 2-7" fill="none" stroke="#694a35" stroke-width="1.5"/><path d="M13 6c1-4 4-5 7-4-1 3-3 5-7 4Z" fill="#4a743e"/><path d="M6 11c-1 1-1 3 0 4" fill="none" stroke="#f5ad88" stroke-width="1.5" stroke-linecap="round"/>',
  '<path d="M12 5c-4 0-4 4-6 7-6 7 2 10 6 10s12-3 6-10c-2-3-2-7-6-7Z" fill="#8b9e45"/><path d="M12 6c-1-2 0-4 2-5" fill="none" stroke="#694a35" stroke-width="1.5"/><path d="M12 5C9 1 6 2 4 3c2 3 5 4 8 2Z" fill="#4a743e"/><path d="M7 15c-1 2 0 3 2 4" fill="none" stroke="#dce59e" stroke-width="1.5" stroke-linecap="round"/>',
  '<path d="M12 5C13 1 17 1 20 2c-1 3-4 5-8 4Z" fill="#4a743e"/><circle cx="12" cy="10" r="6" fill="#7478b8"/><circle cx="7.6" cy="15.6" r="5.5" fill="#565f99"/><circle cx="16.4" cy="15.6" r="5.5" fill="#454f83"/><path d="m11 7 1 2 2-1m-8 4 1 2 2-1m7 0 1 2 2-1" fill="none" stroke="#b2b9e5" stroke-width="1.1" stroke-linecap="round"/>',
];
const fruitPositions = [[], [[50, 72]], [[50, 46], [50, 98]], [[50, 39], [29, 90], [71, 90]], [[29, 45], [71, 45], [29, 98], [71, 98]]];
const fruitCardBody = ({ fruit, count }) => `<rect x="1" y="1" width="98" height="142" rx="9" fill="${PAPER}" stroke="#cdb681" stroke-width="2"/><rect x="7" y="7" width="86" height="130" rx="6" fill="none" stroke="#ddcda8"/>` + fruitPositions[count].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(1.45) translate(-12 -12)">${fruitShapes[fruit]}</g>`).join('');
export const fruitArt = fruit => svg(fruitShapes[fruit], '0 0 24 24', 'fruit-icon');
export const fruitCard = card => svg(fruitCardBody(card), '0 0 100 144', 'fruit-card');

export const GAME_THEMES = {
  onecard: { room: 'jade', symbol: '♣', label: '원카드', color: '#b87b59' },
  oldmaid: { room: 'plum', symbol: '★', label: '도둑잡기', color: '#786779' },
  poker: { room: 'ink', symbol: '♠', label: '세븐포커', color: '#637b83' },
  blackjack: { room: 'jade', symbol: '21', label: '블랙잭', color: '#8c8862' },
  gostop: { room: 'wood', symbol: '花', label: '맞고', color: '#9b614b' },
  seotda: { room: 'wood', symbol: '光', label: '섯다', color: '#a97650' },
  hoola: { room: 'jade', symbol: '♣', label: '훌라', color: '#788b7b' },
  badugi: { room: 'ink', symbol: '♦', label: '바둑이', color: '#6d8582' },
  speed: { room: 'wood', symbol: 'ϟ', label: '스피드', color: '#b46a52' },
  'fruit-rush': { room: 'jade', symbol: '✿', label: '과일 러시', color: '#867644' },
  solitaire: { room: 'jade', symbol: '♠', label: '솔리테어', color: '#7b8b6b' },
  freecell: { room: 'ink', symbol: '♣', label: '프리셀', color: '#778990' },
  hearts: { room: 'plum', symbol: '♥', label: '하트', color: '#a26561' },
};

export function coverArt(id) {
  const cards = (...a) => a.map(([r, s, x, y, angle]) => coverCard({ r, s }, x, y, angle)).join('');
  const backs = `<g transform="translate(112 42) rotate(-22 50 72)"><rect x="3" y="7" width="100" height="144" rx="6" fill="#000" opacity=".18"/>${fragment(cardBack())}</g>`;
  const artwork = {
    onecard: backs + cards([7, 3, 160, 29, -3], [7, 1, 218, 55, 18]),
    oldmaid: backs + `<g transform="translate(178 35) rotate(13 50 72)"><rect width="100" height="144" rx="6" fill="${PAPER}"/>${fragment(cardFace({ r: 0, s: 0 }))}</g>`,
    poker: cards([13, 0, 110, 48, -22], [13, 2, 163, 29, -3], [13, 3, 218, 51, 18]),
    blackjack: cards([1, 0, 108, 35, -12], [13, 1, 197, 49, 17]) + `<g transform="translate(263 184) rotate(-12)"><circle r="31" fill="#283d34" stroke="#b69b67" stroke-width="3"/><circle r="24" fill="none" stroke="#e5d3a9" stroke-width="2" stroke-dasharray="5 5"/><text y="9" text-anchor="middle" fill="#ead8b2" font-family="Georgia,serif" font-size="26">21</text></g>`,
    gostop: coverCard({ m: 1, type: 'b' }, 126, 34, -17) + coverCard({ m: 8, type: 'b' }, 206, 49, 15),
    seotda: coverCard({ m: 3, type: 'b' }, 111, 44, -15) + coverCard({ m: 8, type: 'b' }, 200, 41, 14),
    hoola: cards([3, 3, 95, 54, -20], [4, 3, 159, 29, 0], [5, 3, 221, 54, 20]),
    badugi: cards([1, 0, 91, 60, -24], [2, 1, 136, 32, -8], [3, 3, 185, 33, 7], [4, 2, 232, 61, 24]),
    speed: `<path d="M38 88h66M24 113h70M42 139h55" stroke="#e1c38a" stroke-width="4" stroke-linecap="round" opacity=".5"/>` + cards([11, 0, 136, 33, -9], [12, 1, 218, 54, 17]),
    'fruit-rush': [[0, 2, 91, 55, -19], [1, 3, 153, 32, 0], [2, 1, 218, 52, 19]].map(([fruit, count, x, y, angle]) => `<g transform="translate(${x} ${y}) rotate(${angle} 50 72)">${fruitCardBody({ fruit, count })}</g>`).join(''),
    solitaire: backs + cards([1, 0, 155, 30, -2], [12, 1, 217, 59, 16]),
    freecell: `<g fill="none" stroke="#dac59c" stroke-width="1.5" opacity=".45">${[0, 1, 2, 3].map(i => `<rect x="${61 + i * 62}" y="23" width="47" height="65" rx="4"/>`).join('')}</g>` + cards([1, 3, 111, 88, -12], [2, 2, 192, 86, 12]),
    hearts: cards([12, 0, 120, 42, -13], [1, 1, 208, 46, 16]),
  };
  const theme = GAME_THEMES[id] || GAME_THEMES.onecard;
  const ornaments = `<circle cx="199" cy="124" r="110" fill="none" stroke="#f1d7a3" stroke-width=".7" opacity=".16"/><circle cx="199" cy="124" r="100" fill="none" stroke="#f1d7a3" stroke-width=".4" opacity=".13"/><text x="24" y="202" fill="#f4ddad" opacity=".13" font-family="Georgia,serif" font-size="147">${theme.symbol}</text>`;
  return `<div class="pack-art cover-art cover-${id}" style="--cover-color:${theme.color}" aria-hidden="true">${svg(ornaments + artwork[id], '0 0 360 250', 'cover-illustration')}</div>`;
}
