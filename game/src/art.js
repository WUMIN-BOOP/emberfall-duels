// Painted SVG art for Emberfall Duels v8: 72 unique card scenes, every card gets a little
// scene, the Warden and the Duelist get full portraits, and the arena
// gets a moonlit briar backdrop. Pure inline SVG — no image files,
// no network, works offline.

const SKY = {
  ember: ['#2b0a12', '#7a1a08', '#ff7a2f'],
  tide: ['#04182e', '#0b4a73', '#39c2ff'],
  thorn: ['#06231a', '#0d5c38', '#7be382'],
  star: ['#150a33', '#4a1e8f', '#c792ff'],
};

function defs(el, uid) {
  const [dark, mid, bright] = SKY[el];
  return `<defs>
    <linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${dark}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${bright}" stop-opacity=".55"/>
    </linearGradient>
    <radialGradient id="glow${uid}" cx=".5" cy=".45" r=".55">
      <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="${bright}" stop-opacity=".85"/><stop offset="1" stop-color="${bright}" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

function stars(n, seed) {
  let out = '', s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s % 200, y = (s >> 4) % 70, r = 0.8 + (s % 3) * 0.5;
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.35 + (s % 5) * 0.12}"/>`;
  }
  return out;
}

function hills(color) {
  return `<path d="M0 96 L34 72 L62 90 L96 64 L128 88 L160 70 L200 92 L200 120 L0 120 Z" fill="${color}" opacity=".8"/>
          <path d="M0 108 L44 88 L86 104 L130 86 L172 102 L200 94 L200 120 L0 120 Z" fill="#000" opacity=".45"/>`;
}

const SCENES = {
  slash: (g) => `<circle cx="100" cy="58" r="46" fill="url(#glow${g})"/>
    <path d="M38 96 L158 18 L168 28 L62 108 Z" fill="#fff3d6"/>
    <path d="M30 104 L150 26" stroke="#ffb347" stroke-width="7" stroke-linecap="round"/>
    <path d="M52 108 L146 40" stroke="#ff5a1f" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    ${[58,86,118,140].map((x,i)=>`<circle cx="${x}" cy="${96-i*18}" r="${3.4-i*0.4}" fill="#ffd27a"/>`).join('')}`,
  arc: (g) => `<circle cx="100" cy="52" r="50" fill="url(#glow${g})"/>
    <path d="M18 104 Q100 -6 184 96" fill="none" stroke="#ff8a3d" stroke-width="9" stroke-linecap="round"/>
    <path d="M18 104 Q100 8 184 96" fill="none" stroke="#ffe6b0" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="184" cy="96" r="9" fill="#fff3d6"/><circle cx="18" cy="104" r="6" fill="#ffb347"/>`,
  flame: (g) => `<circle cx="100" cy="62" r="48" fill="url(#glow${g})"/>
    <path d="M100 14 C116 40 134 52 134 78 a34 30 0 1 1 -68 0 C66 54 88 40 100 14Z" fill="#ff6a1f"/>
    <path d="M100 42 C110 58 120 66 120 82 a20 18 0 1 1 -40 0 C80 64 94 56 100 42Z" fill="#ffb347"/>
    <path d="M100 66 C106 76 110 80 110 88 a10 9 0 1 1 -20 0 C90 80 97 74 100 66Z" fill="#fff3d6"/>`,
  volcano: (g) => `<circle cx="100" cy="34" r="40" fill="url(#glow${g})"/>
    <path d="M28 116 L78 44 L122 44 L174 116 Z" fill="#3a1408"/>
    <path d="M78 44 L122 44 L112 66 L100 56 L88 68 Z" fill="#ff7a2f"/>
    <path d="M96 60 q4 26 -2 52 M108 62 q8 24 16 44" stroke="#ffb347" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${[70,92,112,132].map((x,i)=>`<circle cx="${x}" cy="${30-i*6}" r="${4-i*0.6}" fill="#ffd27a"/>`).join('')}`,
  inferno: (g) => `<circle cx="100" cy="60" r="54" fill="url(#glow${g})"/>
    ${[0,45,90,135,180,225,270,315].map(a=>`<path d="M100 62 q10 -34 0 -52 q-12 20 0 52Z" fill="#ff5a1f" opacity=".9" transform="rotate(${a} 100 62)"/>`).join('')}
    ${[22,112,202,292].map(a=>`<path d="M100 62 q8 -24 0 -38 q-9 14 0 38Z" fill="#ffb347" transform="rotate(${a} 100 62)"/>`).join('')}
    <circle cx="100" cy="62" r="15" fill="#fff3d6"/><circle cx="100" cy="62" r="8" fill="#ff8a3d"/>`,
  heart: (g) => `<circle cx="100" cy="60" r="52" fill="url(#glow${g})"/>
    <path d="M100 104 C60 78 46 58 46 40 a24 22 0 0 1 54 -8 a24 22 0 0 1 54 8 c0 18 -14 38 -54 64Z" fill="#e63b2e"/>
    <path d="M100 92 C74 74 64 60 64 46 a15 13 0 0 1 36 -4 a15 13 0 0 1 36 4 c0 14 -10 28 -36 46Z" fill="#ff7a2f"/>
    <path d="M62 58 h22 l6 -12 l10 24 l6 -12 h30" fill="none" stroke="#fff3d6" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`,
  wave: (g) => `<circle cx="100" cy="46" r="44" fill="url(#glow${g})"/>
    <path d="M8 108 C34 62 62 44 96 52 C70 60 58 78 62 96 C84 74 116 66 146 78 C122 84 112 96 116 110 L196 110 L196 120 L8 120 Z" fill="#1288c9"/>
    <path d="M20 104 C44 70 70 56 96 60 C74 68 64 82 68 96 C88 78 114 72 140 80" fill="none" stroke="#bdeaff" stroke-width="5" stroke-linecap="round"/>
    <circle cx="150" cy="34" r="13" fill="#eaf7ff"/><circle cx="144" cy="30" r="11" fill="#0b4a73" opacity=".35"/>`,
  current: (g) => `<circle cx="100" cy="58" r="48" fill="url(#glow${g})"/>
    ${[0,1,2,3].map(i=>`<path d="M6 ${44+i*20} q30 -18 60 0 t60 0 t60 0" fill="none" stroke="${i%2?'#39c2ff':'#bdeaff'}" stroke-width="${5-i*0.6}" stroke-linecap="round" opacity="${0.95-i*0.16}"/>`).join('')}
    <path d="M140 30 l26 10 l-24 12 l4 -11 Z" fill="#eaf7ff"/>`,
  moonwater: (g) => `<circle cx="100" cy="40" r="42" fill="url(#glow${g})"/>
    <circle cx="100" cy="38" r="24" fill="#f4fbff"/><circle cx="90" cy="32" r="21" fill="#0b4a73" opacity=".28"/>
    ${[0,1,2].map(i=>`<ellipse cx="100" cy="${92+i*9}" rx="${34+i*22}" ry="5" fill="none" stroke="#9fdcff" stroke-width="3" opacity="${0.9-i*0.25}"/>`).join('')}
    <path d="M92 84 q8 -10 16 0 q-8 6 -16 0Z" fill="#dff4ff"/>`,
  frost: (g) => `<circle cx="100" cy="58" r="50" fill="url(#glow${g})"/>
    ${[0,60,120].map(a=>`<g transform="rotate(${a} 100 58)" stroke="#dff4ff" stroke-width="5" stroke-linecap="round"><path d="M100 16 V100 M100 30 l-14 -12 M100 30 l14 -12 M100 86 l-14 12 M100 86 l14 12"/></g>`).join('')}
    <circle cx="100" cy="58" r="9" fill="#fff"/>`,
  whip: (g) => `<circle cx="100" cy="56" r="48" fill="url(#glow${g})"/>
    <path d="M22 108 C60 40 120 108 150 44 C164 16 186 22 182 44 C179 60 158 58 160 42" fill="none" stroke="#2e9e57" stroke-width="8" stroke-linecap="round"/>
    ${[[48,74],[82,80],[116,72],[146,50]].map(([x,y])=>`<path d="M${x} ${y} l14 -16 l2 18 Z" fill="#7be382"/>`).join('')}
    <circle cx="182" cy="44" r="7" fill="#d8ffd8"/>`,
  briar: (g) => `<circle cx="100" cy="50" r="46" fill="url(#glow${g})"/>
    ${[36,68,100,132,164].map((x,i)=>`<path d="M${x} 118 C${x-14} ${84-i*4} ${x+14} 60 ${x} ${26+(i%2)*12}" fill="none" stroke="#1d7a44" stroke-width="9" stroke-linecap="round"/>`).join('')}
    ${[[52,66],[86,48],[118,62],[148,44],[70,90],[132,92]].map(([x,y])=>`<path d="M${x} ${y} q14 -12 24 -2 q-12 12 -24 2Z" fill="#7be382"/>`).join('')}`,
  venom: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>
    ${[0,60,120,180,240,300].map(a=>`<ellipse cx="100" cy="34" rx="15" ry="24" fill="#9be15d" opacity=".92" transform="rotate(${a} 100 58)"/>`).join('')}
    <circle cx="100" cy="58" r="17" fill="#5b2a86"/><circle cx="100" cy="58" r="9" fill="#c792ff"/>
    <path d="M100 76 q4 22 -2 36" stroke="#2e9e57" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="128" cy="92" r="5" fill="#c792ff"/><circle cx="72" cy="98" r="4" fill="#c792ff"/>`,
  meteor: (g) => `<circle cx="128" cy="72" r="46" fill="url(#glow${g})"/>
    <path d="M22 14 L118 66 L104 82 L34 38 Z" fill="#c792ff" opacity=".55"/>
    <path d="M36 8 L124 62 L112 76 L48 30 Z" fill="#e6ccff" opacity=".8"/>
    <circle cx="132" cy="74" r="21" fill="#f3e8ff"/><circle cx="132" cy="74" r="13" fill="#c792ff"/>
    <path d="M96 108 q36 -16 72 0 l0 12 l-72 0Z" fill="#2a1450"/>`,
  comet: (g) => `<circle cx="100" cy="58" r="50" fill="url(#glow${g})"/>
    ${[[46,86],[100,66],[154,92]].map(([x,y],i)=>`<path d="M${x-34} ${y-44} L${x} ${y} L${x-14} ${y+4} L${x-44} ${y-30}Z" fill="#c792ff" opacity="${0.5+i*0.18}"/><circle cx="${x}" cy="${y}" r="${11-i}" fill="#f3e8ff"/><circle cx="${x}" cy="${y}" r="${6-i*0.5}" fill="#a86fe8"/>`).join('')}`,
  wind: (g) => `<circle cx="100" cy="58" r="48" fill="url(#glow${g})"/>
    ${[0,1,2].map(i=>`<path d="M22 ${44+i*22} h86 a16 14 0 1 0 -16 -14 M30 ${56+i*22} h64 a13 11 0 1 1 -13 11" fill="none" stroke="${i===1?'#e6ccff':'#c792ff'}" stroke-width="6" stroke-linecap="round"/>`).join('')}
    <path d="M158 26 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4 l12 -4Z" fill="#fff"/>`,
  moonstep: (g) => `<circle cx="138" cy="36" r="40" fill="url(#glow${g})"/>
    <path d="M152 12 a30 30 0 1 0 14 52 a24 24 0 1 1 -14 -52Z" fill="#f3e8ff"/>
    ${[[52,96],[84,78],[112,58]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="6" fill="#c792ff" opacity="${0.45+i*0.25}" transform="rotate(-24 ${x} ${y})"/>`).join('')}`,
  wildfire: (g) => `<circle cx="100" cy="56" r="54" fill="url(#glow${g})"/>
    <path d="M34 96 L46 44 L74 72 L100 30 L126 72 L154 44 L166 96 Z" fill="#ffb347"/>
    <path d="M34 96 L166 96 L158 112 L42 112Z" fill="#e63b2e"/>
    ${[46,100,154].map(x=>`<circle cx="${x}" cy="${x===100?26:40}" r="8" fill="#fff3d6"/><circle cx="${x}" cy="${x===100?26:40}" r="4.5" fill="#ff5a1f"/>`).join('')}
    <path d="M62 88 q38 -18 76 0" stroke="#7a1a08" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  emberrain: (g) => `<circle cx="100" cy="44" r="48" fill="url(#glow${g})"/>
    ${[[36,26],[72,14],[108,30],[144,16],[172,38],[54,52],[128,56]].map(([x,y],i)=>`<path d="M${x} ${y} q7 16 0 30 q-7 -14 0 -30Z" fill="${i%2?'#ffb347':'#ff6a1f'}"/><circle cx="${x}" cy="${y+38}" r="3.4" fill="#ffd27a"/>`).join('')}
    <path d="M14 112 q86 -20 172 0 l0 8 l-172 0Z" fill="#3a1408"/>`,
  surge: (g) => `<circle cx="100" cy="52" r="50" fill="url(#glow${g})"/>
    <path d="M0 118 C20 58 58 30 104 38 C74 48 60 72 68 96 C92 66 132 56 168 72 C140 78 128 96 134 118Z" fill="#1288c9"/>
    <path d="M14 112 C34 66 66 46 100 48 C76 58 66 78 72 96 C94 72 126 64 156 74" fill="none" stroke="#eaf7ff" stroke-width="6" stroke-linecap="round"/>
    ${[[150,30],[170,48],[132,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#bdeaff"/>`).join('')}`,
  moonwell: (g) => `<circle cx="100" cy="42" r="46" fill="url(#glow${g})"/>
    <circle cx="100" cy="36" r="23" fill="#f4fbff"/><circle cx="91" cy="30" r="20" fill="#0b4a73" opacity=".3"/>
    <path d="M52 78 h96 l-10 34 h-76Z" fill="#123a52"/><path d="M52 78 h96" stroke="#9fdcff" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="100" cy="78" rx="40" ry="7" fill="#9fdcff"/>
    <path d="M100 52 q5 12 0 20 q-5 -8 0 -20Z" fill="#dff4ff"/>`,
  crown: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/>
    <path d="M36 98 C44 58 66 44 100 44 C134 44 156 58 164 98 C132 82 68 82 36 98Z" fill="#1d7a44"/>
    ${[48,76,100,124,152].map((x,i)=>`<path d="M${x} ${58-Math.abs(i-2)*-8} l7 -30 l8 30Z" fill="#2e9e57"/><circle cx="${x+7}" cy="${24+Math.abs(i-2)*8}" r="5" fill="#d8ffd8"/>`).join('')}
    <circle cx="100" cy="76" r="10" fill="#c792ff"/><circle cx="66" cy="84" r="6" fill="#7be382"/><circle cx="134" cy="84" r="6" fill="#7be382"/>`,
  eclipse: (g) => `<circle cx="100" cy="58" r="54" fill="url(#glow${g})"/>
    ${[0,30,60,90,120,150,180,210,240,270,300,330].map(a=>`<path d="M100 58 L100 ${a%90===0?2:14}" stroke="#ffd27a" stroke-width="3" stroke-linecap="round" opacity=".8" transform="rotate(${a} 100 58)"/>`).join('')}
    <circle cx="100" cy="58" r="36" fill="#fff3d6"/>
    <circle cx="100" cy="58" r="31" fill="#150a33"/>
    <circle cx="100" cy="58" r="31" fill="none" stroke="#ffd27a" stroke-width="2.5"/>`,
  phoenix: (g) => `<circle cx="100" cy="58" r="52" fill="url(#glow${g})"/>
    <path d="M100 96 C84 74 86 52 100 34 C114 52 116 74 100 96Z" fill="#ff8a3d"/>
    <path d="M96 66 C64 44 40 46 22 66 C44 66 56 78 66 92 C72 78 84 70 96 66Z" fill="#e63b2e"/>
    <path d="M104 66 C136 44 160 46 178 66 C156 66 144 78 134 92 C128 78 116 70 104 66Z" fill="#e63b2e"/>
    <path d="M100 108 q-6 -18 0 -34 q6 16 0 34Z" fill="#ffd27a"/>
    <circle cx="100" cy="30" r="8" fill="#fff3d6"/><path d="M107 28 l14 4 l-13 6Z" fill="#ffb347"/>`,
  // --- v5 scenes: one distinct composition per new card (and fresh
  // scenes for the v4 pool cards that used to share art) ---
  pact: (g) => `<circle cx="100" cy="58" r="48" fill="url(#glow${g})"/>
    <path d="M52 22 h96 v72 l-14 -10 l-14 10 l-14 -10 l-14 10 l-14 -10 l-14 10 l-12 -8Z" fill="#f3dfae"/>
    <path d="M66 40 h68 M66 54 h68 M66 68 h44" stroke="#7a4a1e" stroke-width="4" stroke-linecap="round"/>
    <circle cx="128" cy="82" r="13" fill="#e63b2e"/><path d="M122 82 l4 5 l8 -9" stroke="#fff3d6" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  cindernova: (g) => `<circle cx="100" cy="58" r="56" fill="url(#glow${g})"/>
    ${[0,40,80,120,160,200,240,280,320].map(a=>`<path d="M100 58 L108 6 L116 58Z" fill="#ff8a3d" opacity=".85" transform="rotate(${a} 100 58)"/>`).join('')}
    <circle cx="100" cy="58" r="26" fill="#fff3d6"/><circle cx="100" cy="58" r="16" fill="#ff5a1f"/>
    ${[[40,96],[160,96],[52,24],[150,22]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#ffd27a"/>`).join('')}`,
  maul: (g) => `<circle cx="100" cy="56" r="48" fill="url(#glow${g})"/>
    <path d="M118 96 L66 34" stroke="#5c3a14" stroke-width="13" stroke-linecap="round"/>
    <rect x="34" y="8" width="84" height="46" rx="12" fill="#3a1408" transform="rotate(-32 76 31)"/>
    <path d="M44 44 q22 -14 46 -6 M58 22 q20 -8 38 0" stroke="#ff7a2f" stroke-width="5" fill="none" stroke-linecap="round" transform="rotate(-32 76 31)"/>
    <path d="M96 104 q30 -10 58 2" stroke="#ffb347" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  kindling: (g) => `<circle cx="100" cy="62" r="44" fill="url(#glow${g})"/>
    ${[[-38,10],[-14,-8],[14,-12],[40,6]].map(([dx,dy])=>`<path d="M${100+dx} 104 l${dx>0?-34:34} -18" stroke="#5c3a14" stroke-width="10" stroke-linecap="round"/>`).join('')}
    <path d="M100 34 C112 52 122 60 122 78 a22 19 0 1 1 -44 0 C78 62 92 50 100 34Z" fill="#ff6a1f"/>
    <path d="M100 56 C107 66 112 70 112 80 a12 10 0 1 1 -24 0 C88 72 95 64 100 56Z" fill="#ffd27a"/>`,
  aegis: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>
    <path d="M100 10 L152 28 V66 C152 94 130 110 100 120 C70 110 48 94 48 66 V28Z" fill="#0b4a73" stroke="#bdeaff" stroke-width="4"/>
    <path d="M58 78 C76 52 96 44 118 52 C102 58 96 70 100 82 C114 66 132 62 144 70 L144 84 C120 96 80 96 58 88Z" fill="#39c2ff"/>
    <circle cx="100" cy="40" r="9" fill="#eaf7ff"/>`,
  mirror: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>
    <ellipse cx="100" cy="56" rx="42" ry="50" fill="#bdeaff" opacity=".9"/>
    <ellipse cx="100" cy="56" rx="42" ry="50" fill="none" stroke="#eaf7ff" stroke-width="5"/>
    <path d="M100 22 C110 38 120 44 120 60 a20 18 0 1 1 -40 0 C80 46 92 36 100 22Z" fill="#ff8a3d" opacity=".85"/>
    <path d="M72 20 l16 26 M128 20 l-14 22 M66 84 l24 -16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  ward: (g) => `<circle cx="100" cy="56" r="48" fill="url(#glow${g})"/>
    <circle cx="100" cy="58" r="44" fill="none" stroke="#39c2ff" stroke-width="6" stroke-dasharray="14 8"/>
    <circle cx="100" cy="58" r="30" fill="none" stroke="#bdeaff" stroke-width="4"/>
    <path d="M100 34 l7 17 l18 2 l-13 12 l4 18 l-16 -10 l-16 10 l4 -18 l-13 -12 l18 -2Z" fill="#eaf7ff"/>`,
  abyss: (g) => `<circle cx="100" cy="52" r="50" fill="url(#glow${g})"/>
    ${[0,1,2,3].map(i=>`<ellipse cx="100" cy="${40+i*18}" rx="${70-i*14}" ry="10" fill="none" stroke="${i%2?'#39c2ff':'#bdeaff'}" stroke-width="5" opacity="${0.95-i*0.18}"/>`).join('')}
    <path d="M88 8 h24 l-12 22Z" fill="#eaf7ff"/><circle cx="100" cy="104" r="6" fill="#fff"/>`,
  glacier: (g) => `<circle cx="100" cy="52" r="48" fill="url(#glow${g})"/>
    <path d="M20 116 L58 34 L84 78 L104 22 L132 70 L156 40 L184 116Z" fill="#9fdcff"/>
    <path d="M58 34 L84 78 L66 116 L34 116Z M104 22 L132 70 L118 116 L92 116Z" fill="#dff4ff" opacity=".85"/>
    <path d="M20 116 h164" stroke="#eaf7ff" stroke-width="6" stroke-linecap="round"/>`,
  thornshield: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>
    <path d="M100 8 L154 26 V64 C154 94 130 112 100 122 C70 112 46 94 46 64 V26Z" fill="#0d5c38" stroke="#7be382" stroke-width="4"/>
    ${[[70,44],[100,34],[130,44],[64,78],[100,70],[136,78]].map(([x,y])=>`<path d="M${x} ${y} l8 -18 l8 18Z" fill="#d8ffd8"/>`).join('')}
    <circle cx="100" cy="94" r="10" fill="#7be382"/>`,
  fangs: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>
    <path d="M40 26 Q100 66 160 26 L150 52 Q100 84 50 52Z" fill="#5b2a86"/>
    <path d="M58 48 L70 48 L64 96Z M130 48 L142 48 L136 96Z" fill="#f3e8ff"/>
    <circle cx="64" cy="104" r="5" fill="#9be15d"/><circle cx="136" cy="104" r="5" fill="#9be15d"/>
    <path d="M84 58 l6 26 M110 58 l6 26" stroke="#c792ff" stroke-width="4" stroke-linecap="round"/>`,
  roots: (g) => `<circle cx="100" cy="52" r="48" fill="url(#glow${g})"/>
    <path d="M100 6 v34" stroke="#2e5c3a" stroke-width="12" stroke-linecap="round"/>
    ${[-52,-28,0,28,52].map(dx=>`<path d="M100 40 C${100+dx} 62 ${100+dx*1.2} 88 ${100+dx} 114" fill="none" stroke="#1d7a44" stroke-width="8" stroke-linecap="round"/>`).join('')}
    ${[[62,30],[100,18],[138,30]].map(([x,y])=>`<path d="M${x} ${y} q16 -14 28 -4 q-14 14 -28 4Z" fill="#7be382"/>`).join('')}`,
  vines: (g) => `<circle cx="100" cy="56" r="48" fill="url(#glow${g})"/>
    ${[0,1,2].map(i=>`<path d="M28 ${36+i*28} C70 ${10+i*28} 130 ${62+i*28} 172 ${30+i*28}" fill="none" stroke="${i===1?'#2e9e57':'#1d7a44'}" stroke-width="9" stroke-linecap="round"/>`).join('')}
    ${[[58,34],[104,58],[146,40],[76,86],[128,90]].map(([x,y])=>`<path d="M${x} ${y} l12 -16 l4 18Z" fill="#7be382"/>`).join('')}
    <circle cx="100" cy="60" r="12" fill="#0d3a22" stroke="#7be382" stroke-width="3"/>`,
  seed: (g) => `<circle cx="100" cy="58" r="50" fill="url(#glow${g})"/>
    <path d="M100 14 C128 40 140 62 140 84 a40 34 0 1 1 -80 0 C60 62 72 40 100 14Z" fill="#2e9e57"/>
    <path d="M100 34 C116 52 124 66 124 82 a24 20 0 1 1 -48 0 C76 66 84 52 100 34Z" fill="#5b2a86"/>
    <path d="M100 58 q10 -20 30 -24 q-4 20 -30 24Z" fill="#9be15d"/>
    <circle cx="100" cy="84" r="8" fill="#c792ff"/>`,
  prism: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/>
    <path d="M100 12 L146 96 H54Z" fill="#e6ccff" opacity=".85"/>
    <path d="M100 12 L146 96 H100Z" fill="#c792ff" opacity=".8"/>
    <path d="M8 44 L74 58" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    ${[['#ff5a1f',66],['#ffb347',80],['#7be382',94],['#39c2ff',108]].map(([c,y])=>`<path d="M126 ${y-14} L196 ${y}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`).join('')}`,
  gravity: (g) => `<circle cx="100" cy="58" r="52" fill="url(#glow${g})"/>
    <circle cx="100" cy="58" r="20" fill="#150a33" stroke="#c792ff" stroke-width="4"/>
    ${[0,1,2].map(i=>`<ellipse cx="100" cy="58" rx="${38+i*16}" ry="${14+i*7}" fill="none" stroke="${i%2?'#c792ff':'#e6ccff'}" stroke-width="4" opacity="${0.95-i*0.22}" transform="rotate(-18 100 58)"/>`).join('')}
    <circle cx="158" cy="30" r="6" fill="#fff"/><circle cx="44" cy="92" r="5" fill="#e6ccff"/>`,
  supernova: (g) => `<circle cx="100" cy="58" r="56" fill="url(#glow${g})"/>
    ${[0,30,60,90,120,150,180,210,240,270,300,330].map(a=>`<path d="M100 58 L106 ${a%60===0?0:16} L112 58Z" fill="${a%90===0?'#fff3d6':'#c792ff'}" opacity=".9" transform="rotate(${a} 100 58)"/>`).join('')}
    <circle cx="100" cy="58" r="24" fill="#fff"/><circle cx="100" cy="58" r="14" fill="#e6ccff"/>`,
  constellation: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>
    <path d="M34 92 L66 52 L98 74 L124 34 L164 58 L142 96" fill="none" stroke="#c792ff" stroke-width="3.5" stroke-dasharray="6 5"/>
    ${[[34,92],[66,52],[98,74],[124,34],[164,58],[142,96]].map(([x,y],i)=>`<path d="M${x} ${y-11} l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3Z" fill="${i%2?'#e6ccff':'#fff'}"/>`).join('')}`,
  ashvolley: (g) => `<circle cx="100" cy="52" r="48" fill="url(#glow${g})"/>
    ${[[30,96,120,26],[58,104,148,34],[88,108,172,52]].map(([x1,y1,x2,y2])=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#ffb347" stroke-width="6" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="8" fill="#fff3d6"/>`).join('')}
    <path d="M14 114 q86 -16 172 0" stroke="#7a4a1e" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  emberward: (g) => `<circle cx="100" cy="56" r="48" fill="url(#glow${g})"/>
    <circle cx="100" cy="58" r="42" fill="none" stroke="#ff8a3d" stroke-width="6" stroke-dasharray="12 9"/>
    <path d="M100 30 C112 48 122 56 122 74 a22 19 0 1 1 -44 0 C78 58 90 46 100 30Z" fill="#ff6a1f"/>
    <path d="M100 54 C107 64 112 68 112 78 a12 10 0 1 1 -24 0 C88 70 95 62 100 54Z" fill="#ffd27a"/>`,
  riptide: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>
    <path d="M100 58 m-46 0 a46 40 0 1 1 46 40 a34 29 0 1 0 -34 -29 a22 18 0 1 1 22 18" fill="none" stroke="#39c2ff" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 58 m-30 0 a30 25 0 1 1 30 25" fill="none" stroke="#bdeaff" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="58" r="8" fill="#eaf7ff"/>`,
  snare: (g) => `<circle cx="100" cy="58" r="48" fill="url(#glow${g})"/>
    <circle cx="100" cy="62" r="38" fill="none" stroke="#2e9e57" stroke-width="9" stroke-dasharray="16 7"/>
    <path d="M128 34 C150 14 176 16 186 34" fill="none" stroke="#1d7a44" stroke-width="8" stroke-linecap="round"/>
    ${[[72,40],[100,28],[128,40],[66,84],[134,84]].map(([x,y])=>`<path d="M${x} ${y} l7 -16 l7 16Z" fill="#d8ffd8"/>`).join('')}`,
  novaprayer: (g) => `<circle cx="100" cy="54" r="52" fill="url(#glow${g})"/>
    <path d="M100 8 l8 34 l34 -12 l-24 26 l36 8 l-36 10 l24 26 l-34 -12 l-8 34 l-8 -34 l-34 12 l24 -26 l-36 -10 l36 -8 l-24 -26 l34 12Z" fill="#ffd27a"/>
    <circle cx="100" cy="62" r="17" fill="#fff3d6"/><circle cx="100" cy="62" r="9" fill="#ff8a3d"/>`,
  starspear: (g) => `<circle cx="104" cy="54" r="50" fill="url(#glow${g})"/>
    <path d="M34 106 L142 26" stroke="#8a6a34" stroke-width="9" stroke-linecap="round"/>
    <path d="M142 26 L178 2 L166 44 L138 52Z" fill="#e6ccff"/>
    <path d="M142 26 L166 44" stroke="#c792ff" stroke-width="4"/>
    ${[[52,52],[78,34],[36,80]].map(([x,y])=>`<path d="M${x} ${y-9} l2.5 6.5 l6.5 2.5 l-6.5 2.5 l-2.5 6.5 l-2.5 -6.5 l-6.5 -2.5 l6.5 -2.5Z" fill="#fff"/>`).join('')}`,
  pyrewaltz: (g) => `<circle cx="100" cy="58" r="50" fill="url(#glow${g})"/>
    ${[0,120,240].map(a=>`<path d="M100 58 q26 -30 8 -52 q-20 16 -8 52Z" fill="#ff6a1f" opacity=".92" transform="rotate(${a} 100 58)"/>`).join('')}
    ${[60,180,300].map(a=>`<circle cx="100" cy="20" r="7" fill="#ffd27a" transform="rotate(${a} 100 58)"/>`).join('')}
    <circle cx="100" cy="58" r="13" fill="#fff3d6"/>`,
  undertow: (g) => `<circle cx="100" cy="58" r="50" fill="url(#glow${g})"/>
    <path d="M8 34 q46 -22 92 0 t92 0" fill="none" stroke="#bdeaff" stroke-width="7" stroke-linecap="round"/>
    <path d="M100 44 m-34 0 a34 28 0 1 1 34 28 a22 18 0 1 0 -22 -18" fill="none" stroke="#39c2ff" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 96 l0 18 M88 104 l12 12 l12 -12" stroke="#eaf7ff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  tempest: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/>
    ${[[24,92,96,30],[52,104,128,22],[88,108,164,40]].map(([x1,y1,x2,y2])=>`<path d="M${x1} ${y1} C${x1+30} ${y1-34} ${x2-24} ${y2+30} ${x2} ${y2}" fill="none" stroke="#2e9e57" stroke-width="9" stroke-linecap="round"/><path d="M${x2} ${y2} l-4 -16 l16 8Z" fill="#d8ffd8"/>`).join('')}
    ${[[70,66],[112,52],[140,84]].map(([x,y])=>`<path d="M${x} ${y} q14 -12 26 -4 q-12 12 -26 4Z" fill="#7be382"/>`).join('')}`,
  moonroot: (g) => `<circle cx="100" cy="54" r="50" fill="url(#glow${g})"/>
    <path d="M118 16 a34 34 0 1 0 20 58 a42 42 0 0 1 -20 -58Z" fill="#fdf6d8"/>
    <path d="M100 74 C92 92 76 100 58 106 M100 74 C100 94 96 106 88 118 M100 74 C108 92 124 100 142 106" fill="none" stroke="#2e9e57" stroke-width="8" stroke-linecap="round"/>
    <path d="M100 74 q-4 -18 -18 -26 M100 74 q4 -20 20 -28" fill="none" stroke="#7be382" stroke-width="6" stroke-linecap="round"/>`,
  edict: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>
    <rect x="66" y="18" width="68" height="84" rx="8" fill="#f3e8ff" stroke="#c792ff" stroke-width="4" transform="rotate(-5 100 60)"/>
    <path d="M100 30 l5 13 l13 2 l-10 9 l3 13 l-11 -7 l-11 7 l3 -13 l-10 -9 l13 -2Z" fill="#7a3fd1"/>
    <path d="M78 82 h44 M78 94 h32" stroke="#7a3fd1" stroke-width="5" stroke-linecap="round"/>`,
  cometheart: (g) => `<circle cx="112" cy="54" r="50" fill="url(#glow${g})"/>
    <path d="M118 96 C88 76 76 60 76 44 a19 17 0 0 1 42 -6 a19 17 0 0 1 42 6 c0 16 -12 32 -42 52Z" fill="#e6ccff" transform="translate(-6 2)"/>
    <path d="M84 44 L20 16 M92 58 L30 44 M96 72 L44 72" stroke="#c792ff" stroke-width="6" stroke-linecap="round"/>
    <circle cx="112" cy="62" r="9" fill="#fff"/>`,
  umbralcrown: (g) => `<circle cx="100" cy="56" r="54" fill="url(#glow${g})"/>
    <circle cx="100" cy="44" r="30" fill="#150a33" stroke="#ffd27a" stroke-width="5"/>
    <path d="M52 96 L64 56 L88 78 L100 48 L112 78 L136 56 L148 96Z" fill="#2b1052" stroke="#c792ff" stroke-width="4"/>
    ${[64,100,136].map(x=>`<circle cx="${x}" cy="86" r="6" fill="#ff7a2f"/>`).join('')}`,
  verdantmoon: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/>
    <path d="M126 14 a40 40 0 1 0 24 68 a50 50 0 0 1 -24 -68Z" fill="#d8ffd8"/>
    <path d="M44 104 C70 78 96 84 118 62 M60 112 C88 92 118 96 146 76" fill="none" stroke="#1d7a44" stroke-width="8" stroke-linecap="round"/>
    ${[[66,92],[104,84],[138,68]].map(([x,y])=>`<path d="M${x} ${y} q14 -14 28 -6 q-12 14 -28 6Z" fill="#7be382"/>`).join('')}`,
  phoenixheart: (g) => `<circle cx="100" cy="58" r="54" fill="url(#glow${g})"/>
    <path d="M62 62 C34 52 22 30 28 10 C46 28 60 38 76 44 M138 62 C166 52 178 30 172 10 C154 28 140 38 124 44" fill="#ff6a1f" opacity=".9"/>
    <path d="M100 108 C64 84 50 64 50 46 a22 20 0 0 1 50 -8 a22 20 0 0 1 50 8 c0 18 -14 38 -50 62Z" fill="#e63b2e"/>
    <path d="M100 92 C78 76 68 62 68 50 a14 12 0 0 1 32 -4 a14 12 0 0 1 32 4 c0 12 -10 26 -32 42Z" fill="#ffd27a"/>`,
  twinaegis: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/>
    <path d="M72 22 L104 32 V66 C104 90 90 104 72 112 C54 104 40 90 40 66 V32Z" fill="#0b4a73" stroke="#39c2ff" stroke-width="5"/>
    <path d="M128 22 L160 32 V66 C160 90 146 104 128 112 C110 104 96 90 96 66 V32Z" fill="#0d5c38" stroke="#7be382" stroke-width="5"/>
    <path d="M72 44 l6 14 l-6 20 l-6 -20Z" fill="#bdeaff"/><path d="M128 44 l6 14 l-6 20 l-6 -20Z" fill="#d8ffd8"/>`,
  spectrumcrown: (g) => `<circle cx="100" cy="56" r="54" fill="url(#glow${g})"/>
    <path d="M40 98 L52 48 L82 74 L100 38 L118 74 L148 48 L160 98Z" fill="#2b1052" stroke="#ffd27a" stroke-width="4"/>
    ${[['#ff7a2f',58],['#39c2ff',82],['#7be382',106],['#c792ff',130]].map(([c,x])=>`<circle cx="${x}" cy="84" r="9" fill="${c}"/>`).join('')}
    <path d="M100 14 l4 10 l10 2 l-8 7 l2 10 l-8 -6 l-8 6 l2 -10 l-8 -7 l10 -2Z" fill="#fff3d6"/>`,
  solarflare: (g) => `<circle cx="100" cy="56" r="54" fill="url(#glow${g})"/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M100 56 L108 6 L116 56Z" fill="#ffb347" transform="rotate(${a} 100 56)"/>`).join('')}<circle cx="100" cy="56" r="24" fill="#fff3d6"/><circle cx="100" cy="56" r="14" fill="#ff7a2f"/>`,
  ashphoenix: (g) => `<circle cx="100" cy="58" r="52" fill="url(#glow${g})"/><path d="M100 96 C76 78 62 58 66 34 C50 48 34 50 20 42 C36 68 58 82 84 88 M100 96 C124 78 138 58 134 34 C150 48 166 50 180 42 C164 68 142 82 116 88" fill="#ff6a1f"/><path d="M100 24 C112 44 122 54 122 74 a22 20 0 1 1 -44 0 C78 54 90 42 100 24Z" fill="#ffb347"/><circle cx="100" cy="72" r="9" fill="#fff3d6"/>`,
  cinderstep: (g) => `<circle cx="100" cy="56" r="48" fill="url(#glow${g})"/>${[[46,92],[82,70],[118,48],[152,28]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="16" ry="8" fill="#ffb347" opacity="${0.45+i*0.18}" transform="rotate(-26 ${x} ${y})"/><path d="M${x} ${y-16} q6 10 0 18 q-6 -8 0 -18Z" fill="#ff6a1f"/>`).join('')}`,
  tidalprison: (g) => `<circle cx="100" cy="56" r="50" fill="url(#glow${g})"/>${[52,76,100,124,148].map(x=>`<path d="M${x} 14 q8 44 0 88" fill="none" stroke="#39c2ff" stroke-width="8" stroke-linecap="round"/>`).join('')}<path d="M36 34 h128 M36 82 h128" stroke="#bdeaff" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="58" r="12" fill="#eaf7ff"/>`,
  moontide: (g) => `<circle cx="132" cy="36" r="42" fill="url(#glow${g})"/><path d="M146 12 a30 30 0 1 0 16 54 a24 24 0 1 1 -16 -54Z" fill="#f4fbff"/>${[0,1,2].map(i=>`<path d="M4 ${76+i*16} q32 -20 64 0 t64 0 t64 0" fill="none" stroke="${i?'#39c2ff':'#bdeaff'}" stroke-width="6" stroke-linecap="round"/>`).join('')}`,
  deepaegis: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/><path d="M100 12 L142 26 V62 C142 92 124 108 100 118 C76 108 58 92 58 62 V26Z" fill="#0b4a73" stroke="#39c2ff" stroke-width="5"/><path d="M100 34 q18 22 0 52 q-18 -30 0 -52Z" fill="#bdeaff"/><circle cx="100" cy="66" r="8" fill="#fff"/>`,
  rootcrown: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/><path d="M44 82 L56 38 L84 64 L100 30 L116 64 L144 38 L156 82Z" fill="#1d7a44" stroke="#7be382" stroke-width="4"/><path d="M56 82 C66 100 82 108 100 112 C118 108 134 100 144 82 M76 88 q-4 16 -16 24 M124 88 q4 16 16 24" fill="none" stroke="#2e9e57" stroke-width="7" stroke-linecap="round"/>${[64,100,136].map(x=>`<circle cx="${x}" cy="72" r="7" fill="#d8ffd8"/>`).join('')}`,
  venomrain: (g) => `<circle cx="100" cy="46" r="50" fill="url(#glow${g})"/>${[[38,22],[74,12],[110,26],[146,14],[170,36],[56,48],[130,52]].map(([x,y],i)=>`<path d="M${x} ${y} q8 18 0 34 q-8 -16 0 -34Z" fill="${i%2?'#9be15d':'#c792ff'}"/><circle cx="${x}" cy="${y+42}" r="3.6" fill="#d8ffd8"/>`).join('')}<path d="M12 112 q88 -20 176 0 l0 8 H12Z" fill="#0d3a22"/>`,
  thornmirror: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/><ellipse cx="100" cy="56" rx="42" ry="48" fill="#bdeaff" opacity=".85"/><ellipse cx="100" cy="56" rx="42" ry="48" fill="none" stroke="#2e9e57" stroke-width="8"/>${[0,60,120,180,240,300].map(a=>`<path d="M100 2 l8 18 l-16 0Z" fill="#7be382" transform="rotate(${a} 100 56)"/>`).join('')}<path d="M78 84 L122 30" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  astralblade: (g) => `<circle cx="100" cy="56" r="52" fill="url(#glow${g})"/><path d="M52 104 L148 14 L160 26 L76 112Z" fill="#e6ccff"/><path d="M60 96 L150 22" stroke="#7a3fd1" stroke-width="5" stroke-linecap="round"/><path d="M44 84 l26 26 M38 96 l18 -6 l-4 18Z" fill="#ffd27a"/>${[[52,34],[150,84],[124,20]].map(([x,y])=>`<path d="M${x} ${y-12} l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3Z" fill="#fff3d6"/>`).join('')}`,
  eclipseward: (g) => `<circle cx="100" cy="54" r="54" fill="url(#glow${g})"/><circle cx="100" cy="50" r="34" fill="#150a33" stroke="#ffd27a" stroke-width="5"/><path d="M100 84 L136 96 V108 C136 116 120 120 100 120 C80 120 64 116 64 108 V96Z" fill="#2b1052" stroke="#c792ff" stroke-width="4"/><circle cx="100" cy="104" r="7" fill="#e6ccff"/>`,
  novaheart: (g) => `<circle cx="100" cy="58" r="56" fill="url(#glow${g})"/>${[0,60,120,180,240,300].map(a=>`<path d="M100 58 L106 8 L112 58Z" fill="#c792ff" opacity=".8" transform="rotate(${a} 100 58)"/>`).join('')}<path d="M100 102 C68 82 56 64 56 48 a20 18 0 0 1 44 -6 a20 18 0 0 1 44 6 c0 16 -12 34 -44 54Z" fill="#7a3fd1"/><path d="M100 88 C80 74 72 62 72 52 a13 11 0 0 1 28 -4 a13 11 0 0 1 28 4 c0 10 -8 22 -28 36Z" fill="#e6ccff"/>`,
  worldseed: (g) => `<circle cx="100" cy="58" r="56" fill="url(#glow${g})"/>
    ${[0,45,90,135,180,225,270,315].map(a=>`<path d="M100 58 L105 8 L110 58Z" fill="#c792ff" opacity=".75" transform="rotate(${a} 100 58)"/>`).join('')}
    <ellipse cx="100" cy="68" rx="30" ry="40" fill="#3a2410" stroke="#7be382" stroke-width="5"/>
    <path d="M100 34 C108 52 108 84 100 104 C92 84 92 52 100 34Z" fill="#7be382"/>
    <path d="M100 40 q-2 -20 -18 -30 M100 40 q4 -22 22 -30" fill="none" stroke="#2e9e57" stroke-width="6" stroke-linecap="round"/>`,
};

let uid = 0;
export function cardArt(card) {
  const g = ++uid;
  const [dark] = SKY[card.element];
  const scene = SCENES[card.art] || SCENES.flame;
  return `<svg class="art-svg" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${defs(card.element, g)}
    <rect width="200" height="120" fill="url(#sky${g})"/>
    ${stars(14, 97 + g * 131)}
    ${scene(g)}
    ${hills(dark)}
  </svg>`;
}

// The briar foes: Sprite (small, bright), Ash Acolyte (flame crest,
// summons imps), Revenant and Knight (plumed, steel-green), Hex Weaver
// (violet web, curses), Mirror Duelist (steel-blue, flurry) and the
// Thorn Warden (hooded lord, antler thorns, ember eyes).
export function wardenArt(enraged, variant = 'warden') {
  const eye = enraged ? '#ff3b1f' : variant === 'sprite' ? '#a7f3a0' : variant === 'knight' || variant === 'duelist' ? '#9fdcff'
    : variant === 'acolyte' ? '#ffd27a' : variant === 'hexweaver' || variant === 'oracle' ? '#e6ccff'
    : variant === 'gargoyle' || variant === 'chimera' ? '#ffd27a' : variant === 'serpent' || variant === 'wraith' ? '#bdeaff' : '#ffb347';
  const cloak = variant === 'sprite' ? '#1d6a3e' : variant === 'knight' ? '#1c4636' : variant === 'acolyte' ? '#5c2a10'
    : variant === 'hexweaver' ? '#341263' : variant === 'duelist' ? '#16324a' : variant === 'oracle' ? '#241452'
    : variant === 'gargoyle' ? '#3d4450' : variant === 'serpent' ? '#0b3a5c' : variant === 'chimera' ? '#5c1a10' : variant === 'wraith' ? '#1c2a3a' : '#123524';
  const inner = variant === 'sprite' ? '#0f3d22' : variant === 'knight' ? '#10291d' : variant === 'acolyte' ? '#33180a'
    : variant === 'hexweaver' ? '#1e0a3d' : variant === 'duelist' ? '#0c1e2e' : variant === 'oracle' ? '#150a33'
    : variant === 'gargoyle' ? '#232830' : variant === 'serpent' ? '#062540' : variant === 'chimera' ? '#33100a' : variant === 'wraith' ? '#0c1622' : '#0a2417';
  const scale = variant === 'sprite' ? 'transform="translate(110 118) scale(.8) translate(-110 -118)"' : '';
  const plume = variant === 'knight'
    ? '<path d="M110 44 C96 18 74 8 52 14 C74 24 90 38 100 56Z" fill="#39c2ff" opacity=".9"/><path d="M110 44 C124 18 146 8 168 14 C146 24 130 38 120 56Z" fill="#1288c9" opacity=".9"/>' : '';
  const wings = variant === 'sprite'
    ? '<path d="M66 108 C30 84 14 52 24 26 C46 52 62 76 74 96Z" fill="#7be382" opacity=".55"/><path d="M154 108 C190 84 206 52 196 26 C174 52 158 76 146 96Z" fill="#7be382" opacity=".55"/>'
    : variant === 'acolyte'
    ? '<path d="M110 6 C124 30 140 40 140 62 a30 26 0 1 1 -60 0 C80 42 98 28 110 6Z" fill="#ff6a1f" opacity=".92"/><path d="M110 30 C119 45 128 51 128 65 a18 15 0 1 1 -36 0 C92 53 103 44 110 30Z" fill="#ffb347"/>'
    : variant === 'hexweaver'
    ? '<g stroke="#c792ff" stroke-width="2.5" opacity=".75" fill="none"><path d="M110 104 L16 16 M110 104 L204 16 M110 104 L8 104 M110 104 L212 104 M110 104 L40 196 M110 104 L180 196"/><circle cx="110" cy="104" r="52"/><circle cx="110" cy="104" r="84"/></g>'
    : variant === 'duelist'
    ? '<ellipse cx="110" cy="100" rx="88" ry="96" fill="#bdeaff" opacity=".16"/><ellipse cx="110" cy="100" rx="88" ry="96" fill="none" stroke="#9fdcff" stroke-width="4" opacity=".8"/><path d="M52 34 L96 86 M168 34 L124 86" stroke="#eaf7ff" stroke-width="3" opacity=".65"/>'
    : variant === 'oracle'
    ? '<circle cx="110" cy="86" r="78" fill="none" stroke="#c792ff" stroke-width="3" opacity=".8"/><circle cx="110" cy="86" r="94" fill="none" stroke="#ffd27a" stroke-width="2" opacity=".55"/>'
      + [[110,8],[188,86],[110,164],[32,86],[165,31],[55,141]].map(([x,y])=>'<path d="M'+x+' '+(y-11)+' l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" fill="#fff3d6"/>').join('')
    : variant === 'gargoyle'
    ? '<path d="M70 96 C30 78 12 44 20 12 C44 40 62 62 78 82Z" fill="#565f6e" opacity=".95"/><path d="M150 96 C190 78 208 44 200 12 C176 40 158 62 142 82Z" fill="#565f6e" opacity=".95"/><path d="M84 52 L72 22 L96 40 M136 52 L148 22 L124 40" fill="#8a94a6"/>'
    : variant === 'serpent'
    ? '<path d="M30 196 C70 168 150 168 190 196 C150 182 70 182 30 196Z" fill="#1288c9" opacity=".85"/><path d="M48 176 C84 154 136 154 172 176 C136 164 84 164 48 176Z" fill="#39c2ff" opacity=".7"/><path d="M110 44 C96 20 74 12 54 20 C76 26 92 38 100 54Z" fill="#bdeaff" opacity=".9"/>'
    : variant === 'chimera'
    ? '<path d="M66 100 C28 84 12 48 22 14 C44 42 62 64 78 84Z" fill="#ff6a1f" opacity=".85"/><path d="M154 100 C192 84 208 48 198 14 C176 42 158 64 142 84Z" fill="#ffb347" opacity=".85"/><path d="M88 50 L70 16 L100 38 M132 50 L150 16 L120 38" fill="#ffd27a"/>'
    : variant === 'wraith'
    ? '<circle cx="110" cy="86" r="82" fill="none" stroke="#bdeaff" stroke-width="3" opacity=".6"/><path d="M40 190 q18 -34 8 -62 M180 190 q-18 -34 -8 -62" fill="none" stroke="#9fdcff" stroke-width="6" opacity=".7" stroke-linecap="round"/>'
    : '';
  return `<svg class="portrait-svg" viewBox="0 0 220 220" aria-hidden="true">
    <defs><radialGradient id="wglow" cx=".5" cy=".42" r=".55">
      <stop offset="0" stop-color="${enraged ? '#ff5a1f' : '#2e9e57'}" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="110" cy="104" r="102" fill="url(#wglow)"/><g ${scale}>${wings}${plume}
    <path d="M110 196 C70 176 56 138 62 96 C66 62 84 40 110 40 C136 40 154 62 158 96 C164 138 150 176 110 196Z" fill="${cloak}"/>
    <path d="M110 196 C84 178 74 146 78 108 C81 76 92 54 110 54 C128 54 139 76 142 108 C146 146 136 178 110 196Z" fill="${inner}"/>
    <path d="M76 62 C52 44 38 22 40 4 C56 20 72 30 88 34 M144 62 C168 44 182 22 180 4 C164 20 148 30 132 34" fill="none" stroke="#2e5c3a" stroke-width="9" stroke-linecap="round"/>
    <path d="M58 34 l-16 -6 M66 44 l-14 -14 M162 34 l16 -6 M154 44 l14 -14" stroke="#2e5c3a" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="110" cy="96" rx="30" ry="36" fill="#071a0f"/>
    <circle cx="97" cy="92" r="5.5" fill="${eye}"/><circle cx="123" cy="92" r="5.5" fill="${eye}"/>
    <path d="M94 122 q16 10 32 0" fill="none" stroke="#2e9e57" stroke-width="3.5" stroke-linecap="round"/>
    ${[70,88,132,150].map((x,i)=>`<path d="M${x} ${150+(i%2)*18} q16 -14 28 -4 q-14 14 -28 4Z" fill="#2e9e57" opacity=".85"/>`).join('')}
    <path d="M110 140 l7 16 l-7 22 l-7 -22Z" fill="${eye}" opacity=".9"/></g>
  </svg>`;
}

// The Ember Duelist: cloaked figure holding a burning card.
export function duelistArt() {
  return `<svg class="portrait-svg" viewBox="0 0 220 220" aria-hidden="true">
    <defs><radialGradient id="dglow" cx=".5" cy=".42" r=".55">
      <stop offset="0" stop-color="#ff8a3d" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="110" cy="104" r="102" fill="url(#dglow)"/>
    <path d="M110 198 C74 180 62 142 68 100 C72 66 88 42 110 42 C132 42 148 66 152 100 C158 142 146 180 110 198Z" fill="#4a1e12"/>
    <path d="M110 198 C88 180 80 148 84 110 C87 78 96 56 110 56 C124 56 133 78 136 110 C140 148 132 180 110 198Z" fill="#2b1008"/>
    <ellipse cx="110" cy="94" rx="27" ry="33" fill="#f2c49b"/>
    <path d="M83 88 C84 60 96 48 110 48 C124 48 136 60 137 88 C128 70 120 64 110 64 C100 64 92 70 83 88Z" fill="#1c0d06"/>
    <circle cx="100" cy="94" r="3.6" fill="#2b1008"/><circle cx="120" cy="94" r="3.6" fill="#2b1008"/>
    <path d="M101 112 q9 6 18 0" fill="none" stroke="#a35a33" stroke-width="3.5" stroke-linecap="round"/>
    <g transform="rotate(-12 150 150)"><rect x="132" y="122" width="38" height="54" rx="5" fill="#fff3d6" stroke="#ffb347" stroke-width="3"/>
    <path d="M151 134 C158 146 164 150 164 160 a13 11 0 1 1 -26 0 C138 150 146 144 151 134Z" fill="#ff6a1f"/></g>
    <path d="M110 132 l6 14 l-6 20 l-6 -20Z" fill="#ffb347"/>
  </svg>`;
}

// Moonlit briar arena backdrop behind the table.
export function arenaArt() {
  return `<svg class="arena-svg" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="arenaSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a1f2e"/><stop offset=".55" stop-color="#0d3a2e"/><stop offset="1" stop-color="#071a12"/>
      </linearGradient>
      <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff8e0" stop-opacity=".9"/><stop offset=".4" stop-color="#ffe9a8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="420" fill="url(#arenaSky)"/>
    ${stars(46, 12345).replace(/cx="(\d+)"/g, (m, x) => `cx="${x * 6}"`).replace(/cy="(\d+)"/g, (m, y) => `cy="${y * 3}"`)}
    <circle cx="600" cy="118" r="150" fill="url(#moonGlow)"/>
    <circle cx="600" cy="118" r="58" fill="#fdf6d8"/>
    <circle cx="578" cy="100" r="52" fill="#0d3a2e" opacity=".18"/>
    <path d="M0 330 L150 238 L300 306 L470 216 L640 300 L820 228 L990 308 L1200 240 L1200 420 L0 420Z" fill="#0a2a1e"/>
    <path d="M0 378 L200 306 L420 362 L640 300 L870 360 L1200 316 L1200 420 L0 420Z" fill="#05150d"/>
    ${[60,140,1060,1140].map((x,i)=>`<path d="M${x} 420 C${x-30} 320 ${x+26} 250 ${x-6} ${150+i*22}" fill="none" stroke="#123524" stroke-width="13" stroke-linecap="round"/>
      <path d="M${x} 300 l-42 -26 M${x} 262 l40 -30 M${x} 216 l-34 -30" stroke="#123524" stroke-width="8" stroke-linecap="round"/>`).join('')}
    <ellipse cx="600" cy="392" rx="430" ry="34" fill="#ffb347" opacity=".10"/>
    <ellipse cx="600" cy="392" rx="300" ry="22" fill="#ffb347" opacity=".12"/>
  </svg>`;
}
