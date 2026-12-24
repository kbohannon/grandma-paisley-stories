/* ==========================================================================
   Grandma & Paisley's Story Studio — Watercolor Storybook SVG Engine
   Dynamically composes unique 640x420 storybook illustrations tailored to
   World + Companion + Magic Keepsake + Page Beat (0..5) + Twilight state.
   ========================================================================== */

(function (global) {
  'use strict';

  let uidCounter = 1;
  function nextUid(prefix) {
    uidCounter += 1;
    return `${prefix}_${uidCounter}`;
  }

  /* ------------------------------------------------------------------------
     Sky Palettes per World & Page Beat
     Beats: 0=opening, 1=discovery, 2=challenge, 3=teamwork, 4=celebration, 5=goodnight
     ------------------------------------------------------------------------ */
  const WORLD_PALETTES = {
    meadow: {
      day: ['#FCECD2', '#F8DFC8', '#D8E7D2'],
      magic: ['#F4DFC8', '#E9C8B8', '#B8CEBC'],
      dusk: ['#5C5A82', '#9D7A96', '#E4B28C'],
      night: ['#1B223C', '#2B355C', '#46547C'],
      groundA: '#89AB84',
      groundB: '#5F856B',
      accent: '#D9A13B',
    },
    treehouse: {
      day: ['#FBF0D9', '#EFE1BE', '#D3DEC8'],
      magic: ['#F5E1BD', '#E6C9A2', '#B7C9AE'],
      dusk: ['#5A4D6D', '#997580', '#DFB07E'],
      night: ['#1C2038', '#2C3152', '#474B6E'],
      groundA: '#7B9B73',
      groundB: '#527359',
      accent: '#D9A13B',
    },
    beach: {
      day: ['#FDF2DF', '#CBE7EE', '#8BC6D4'],
      magic: ['#FCE5D1', '#F1C5B7', '#94C9D6'],
      dusk: ['#5E6089', '#C98A8B', '#F2C08D'],
      night: ['#18233C', '#273F63', '#3D6282'],
      groundA: '#F5E4C3',
      groundB: '#E7CFA4',
      accent: '#C76B6B',
    },
    museum: {
      day: ['#283152', '#3B4874', '#69729E'],
      magic: ['#222947', '#3D4472', '#7E6D98'],
      dusk: ['#1E243F', '#323A61', '#5D5680'],
      night: ['#15192E', '#232A48', '#3B436B'],
      groundA: '#E8D9C0',
      groundB: '#D2BC9B',
      accent: '#E8B857',
    },
    kitchen: {
      day: ['#FDF4E3', '#F6E2C2', '#EED2AB'],
      magic: ['#FBEBD0', '#F0D0AC', '#DFB48F'],
      dusk: ['#6E5468', '#B88479', '#EBC394'],
      night: ['#252238', '#3F3550', '#634E60'],
      groundA: '#E3C39D',
      groundB: '#C79F74',
      accent: '#C76B6B',
    },
    zoo: {
      day: ['#24304E', '#3A4E73', '#6A839C'],
      magic: ['#202B48', '#354A6B', '#677E96'],
      dusk: ['#1B243E', '#2E4160', '#516982'],
      night: ['#141C32', '#22314F', '#395170'],
      groundA: '#62846A',
      groundB: '#46654E',
      accent: '#E8B857',
    },
  };

  function getSkyColors(worldId, beat, forceNight) {
    const pal = WORLD_PALETTES[worldId] || WORLD_PALETTES.meadow;
    if (forceNight || beat === 5) return pal.night;
    if (beat === 2) return pal.dusk;
    if (beat === 1 || beat === 3) return pal.magic;
    return pal.day;
  }

  function isDarkSky(worldId, beat, forceNight) {
    return forceNight || beat === 5 || beat === 2 || worldId === 'museum' || worldId === 'zoo';
  }

  /* ------------------------------------------------------------------------
     Shared Decorative Helpers (Stars, Moon, Clouds, Sparkles)
     ------------------------------------------------------------------------ */
  function renderStars(count, darkSky) {
    const positions = [
      [62, 46, 1.0], [128, 78, 0.7], [198, 38, 0.9], [282, 58, 0.65],
      [355, 36, 1.05], [430, 68, 0.75], [510, 44, 0.95], [585, 76, 0.8],
      [96, 126, 0.6], [244, 108, 0.7], [472, 118, 0.65], [556, 134, 0.7],
    ];
    const fill = darkSky ? '#FFF3C4' : '#D9A13B';
    const baseOpacity = darkSky ? 0.9 : 0.42;
    let out = '<g>';
    for (let i = 0; i < Math.min(count, positions.length); i += 1) {
      const [x, y, s] = positions[i];
      const r = 6 * s;
      out += `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${fill}" opacity="${(baseOpacity * (0.75 + (i % 3) * 0.12)).toFixed(2)}"/>`;
    }
    out += '</g>';
    return out;
  }

  function renderMoon(x, y, scale, smiling) {
    return `
      <g transform="translate(${x} ${y}) scale(${scale})">
        <circle cx="0" cy="0" r="46" fill="#FFF2B8" opacity="0.22"/>
        <circle cx="0" cy="0" r="34" fill="#FFE89C" opacity="0.32"/>
        <path d="M12 -28 A28 28 0 1 0 24 22 A22 22 0 1 1 12 -28 Z" fill="#FBE08B" stroke="#E2B247" stroke-width="1.5"/>
        ${smiling ? `
          <path d="M-8 -4 Q-4 -8 0 -4" fill="none" stroke="#9B6E24" stroke-width="2" stroke-linecap="round"/>
          <circle cx="-11" cy="3" r="2.6" fill="#E3978F" opacity="0.65"/>
          <path d="M-8 6 Q-2 11 4 7" fill="none" stroke="#9B6E24" stroke-width="1.8" stroke-linecap="round"/>
        ` : ''}
      </g>
    `;
  }

  function renderSun(x, y) {
    return `
      <g transform="translate(${x} ${y})">
        <circle cx="0" cy="0" r="48" fill="#FCE29C" opacity="0.32"/>
        <circle cx="0" cy="0" r="30" fill="#F6CA65" opacity="0.88"/>
        <circle cx="0" cy="0" r="22" fill="#FFF3C8" opacity="0.72"/>
      </g>
    `;
  }

  function renderSoftClouds(darkSky) {
    const fill = darkSky ? '#47547D' : '#FFFDF8';
    const op = darkSky ? 0.35 : 0.72;
    return `
      <g fill="${fill}" opacity="${op}">
        <path d="M58 106 Q72 86 96 92 Q112 74 138 86 Q158 84 166 102 Q178 106 174 118 L52 118 Q44 110 58 106 Z"/>
        <path d="M446 94 Q464 76 488 84 Q504 68 528 79 Q548 79 556 96 Q566 100 562 110 L440 110 Q434 100 446 94 Z"/>
      </g>
    `;
  }

  /* ------------------------------------------------------------------------
     World Backgrounds (6 Worlds)
     ------------------------------------------------------------------------ */
  function renderWorldBackdrop(worldId, beat, darkSky) {
    const pal = WORLD_PALETTES[worldId] || WORLD_PALETTES.meadow;

    switch (worldId) {
      case 'treehouse':
        return `
          <!-- Distant rolling woodland -->
          <path d="M0 302 Q155 248 330 288 T640 278 L640 420 L0 420 Z" fill="${pal.groundA}" opacity="0.78"/>
          <path d="M0 335 Q210 302 420 330 T640 318 L640 420 L0 420 Z" fill="${pal.groundB}"/>
          <!-- Great Oak Trunk & Branches -->
          <path d="M440 420 Q456 320 450 245 Q444 195 415 162 L462 152 Q498 188 518 158 L544 176 Q518 220 526 285 Q534 352 554 420 Z" fill="#7D5A3F"/>
          <path d="M368 182 Q445 170 578 164 L578 182 Q450 188 370 196 Z" fill="#6B4B34"/>
          <!-- Lush Watercolor Canopy -->
          <g opacity="0.92">
            <circle cx="430" cy="112" r="68" fill="#5F856B"/>
            <circle cx="515" cy="96" r="76" fill="#4E735A"/>
            <circle cx="585" cy="134" r="62" fill="#6E9478"/>
            <circle cx="375" cy="140" r="50" fill="#7CA083"/>
          </g>
          <!-- Cozy Library Treehouse Cabin -->
          <g transform="translate(396 122)">
            <rect x="16" y="34" width="128" height="84" rx="8" fill="#F4E3C5" stroke="#8C623F" stroke-width="3"/>
            <!-- Wooden roof -->
            <path d="M4 42 L80 -8 L156 42 Z" fill="#C76B6B" stroke="#8E4747" stroke-width="3" stroke-linejoin="round"/>
            <path d="M26 38 L80 3 L134 38" fill="none" stroke="#E8B857" stroke-width="2.5" opacity="0.65"/>
            <!-- Arched glowing library window -->
            <path d="M56 102 L56 64 A24 24 0 0 1 104 64 L104 102 Z" fill="#FFE6A3" stroke="#8C623F" stroke-width="3"/>
            <line x1="80" y1="40" x2="80" y2="102" stroke="#8C623F" stroke-width="2.5"/>
            <line x1="56" y1="74" x2="104" y2="74" stroke="#8C623F" stroke-width="2.5"/>
            <!-- Tiny colorful books on sill -->
            <rect x="61" y="92" width="6" height="10" fill="#C76B6B"/>
            <rect x="68" y="90" width="6" height="12" fill="#5F856B"/>
            <rect x="85" y="91" width="6" height="11" fill="#D9A13B"/>
            <rect x="92" y="93" width="6" height="9" fill="#6F86A8"/>
            <!-- Hanging warm lantern -->
            <line x1="28" y1="42" x2="28" y2="62" stroke="#5A402A" stroke-width="2"/>
            <circle cx="28" cy="68" r="14" fill="#FFE394" opacity="0.4"/>
            <rect x="23" y="61" width="10" height="14" rx="4" fill="#FFD66B" stroke="#8C623F" stroke-width="1.8"/>
          </g>
          <!-- Rope ladder -->
          <g stroke="#B88E5A" stroke-width="2.6" stroke-linecap="round">
            <line x1="422" y1="240" x2="404" y2="365"/>
            <line x1="448" y1="240" x2="430" y2="365"/>
            <line x1="418" y1="262" x2="444" y2="262"/>
            <line x1="415" y1="286" x2="441" y2="286"/>
            <line x1="412" y1="310" x2="438" y2="310"/>
            <line x1="409" y1="334" x2="435" y2="334"/>
            <line x1="406" y1="358" x2="432" y2="358"/>
          </g>
          <!-- Fluttering golden storybook pages -->
          <g fill="#FFFDF8" stroke="#D9A13B" stroke-width="1.2" opacity="0.88">
            <path d="M120 156 Q130 148 140 156 Q150 148 160 156 Q150 162 140 160 Q130 162 120 156 Z"/>
            <path d="M294 128 Q302 122 310 128 Q318 122 326 128 Q318 133 310 131 Q302 133 294 128 Z"/>
          </g>
        `;

      case 'beach':
        return `
          <!-- Gentle Gulf Waves -->
          <path d="M0 246 Q80 232 160 246 T320 246 T480 246 T640 246 L640 320 L0 320 Z" fill="${darkSky ? '#2F5E7E' : '#6EB7C8'}"/>
          <path d="M0 274 Q95 260 190 274 T380 274 T570 274 T640 274 L640 335 L0 335 Z" fill="${darkSky ? '#437A9C' : '#8FD0DC'}"/>
          <!-- Seafoam shimmer -->
          <path d="M28 296 Q115 288 210 298 T415 296 T610 300" fill="none" stroke="#FFFDF8" stroke-width="4" stroke-linecap="round" opacity="0.72"/>
          <!-- Sugar-white Gulf Shores Sand Dunes -->
          <path d="M0 308 Q185 288 370 310 T640 296 L640 420 L0 420 Z" fill="${pal.groundA}"/>
          <path d="M0 344 Q220 324 440 346 T640 336 L640 420 L0 420 Z" fill="${pal.groundB}" opacity="0.72"/>
          <!-- Sea Oats swaying on right dune -->
          <g stroke="#8AA077" stroke-width="2.5" fill="none" stroke-linecap="round">
            <path d="M556 360 Q548 310 526 278"/>
            <path d="M574 364 Q572 312 560 270"/>
            <path d="M594 368 Q604 318 614 282"/>
          </g>
          <g fill="#DFC38C">
            <ellipse cx="524" cy="276" rx="5" ry="11" transform="rotate(-22 524 276)"/>
            <ellipse cx="559" cy="268" rx="5" ry="11" transform="rotate(-8 559 268)"/>
            <ellipse cx="614" cy="280" rx="5" ry="11" transform="rotate(14 614 280)"/>
          </g>
          <!-- Pink & Cream Seashells + Starfish -->
          <g transform="translate(88 368)">
            <path d="M0 10 Q12 -6 24 10 Z" fill="#F2B8B0" stroke="#C76B6B" stroke-width="1.5"/>
            <line x1="12" y1="2" x2="12" y2="10" stroke="#C76B6B" stroke-width="1.2"/>
          </g>
          <path d="M472 365 l5 11 12 2 -9 8 2 12 -10 -6 -10 6 2 -12 -9 -8 12 -2 z" fill="#E69B7B" stroke="#C76B6B" stroke-width="1.2"/>
        `;

      case 'museum':
        return `
          <!-- Grand Starry Skylight Dome -->
          <path d="M72 250 A248 205 0 0 1 568 250" fill="none" stroke="#E8B857" stroke-width="3" opacity="0.45"/>
          <path d="M150 250 A170 155 0 0 1 490 250" fill="none" stroke="#E8B857" stroke-width="2" opacity="0.3"/>
          <!-- Museum Hall Columns & Arches -->
          <rect x="0" y="250" width="640" height="170" fill="#2A3252"/>
          <rect x="0" y="324" width="640" height="96" fill="${pal.groundA}"/>
          <!-- Checkered museum marble floor accent -->
          <path d="M0 324 L640 324" stroke="#B79E7A" stroke-width="3"/>
          <g fill="${pal.groundB}" opacity="0.55">
            <polygon points="40,324 120,324 90,420 -10,420"/>
            <polygon points="210,324 290,324 290,420 190,420"/>
            <polygon points="380,324 460,324 490,420 390,420"/>
            <polygon points="540,324 620,324 660,420 560,420"/>
          </g>
          <!-- Friendly Museum Brontosaurus Statue on Pedestal -->
          <g transform="translate(392 146)">
            <!-- Pedestal -->
            <rect x="44" y="152" width="142" height="30" rx="6" fill="#C76B6B"/>
            <rect x="54" y="160" width="122" height="14" rx="4" fill="#E8B857" opacity="0.35"/>
            <!-- Friendly teal-sage dinosaur -->
            <path d="M76 152 L76 112 Q76 82 118 82 Q154 82 158 112 L158 152 L140 152 L140 126 L94 126 L94 152 Z" fill="#6F9A84"/>
            <!-- Long gentle neck & smiling head -->
            <path d="M84 102 Q58 62 66 26 Q72 8 92 14 Q108 20 100 36 Q94 42 86 40 Q84 68 104 94 Z" fill="#6F9A84"/>
            <!-- Tail -->
            <path d="M154 106 Q192 104 206 132 Q184 126 154 122 Z" fill="#5F856B"/>
            <!-- Cute spots & smile -->
            <circle cx="110" cy="100" r="6" fill="#E8B857" opacity="0.7"/>
            <circle cx="132" cy="106" r="5" fill="#E8B857" opacity="0.7"/>
            <circle cx="88" cy="22" r="2.6" fill="#1A1E2E"/>
            <path d="M86 30 Q92 34 98 30" fill="none" stroke="#1A1E2E" stroke-width="1.8" stroke-linecap="round"/>
          </g>
          <!-- Glowing Exhibit Display Cases & Fairy Lights -->
          <rect x="42" y="218" width="96" height="106" rx="10" fill="#3B4774" stroke="#E8B857" stroke-width="2.5"/>
          <circle cx="90" cy="264" r="24" fill="#FFE6A3" opacity="0.3"/>
          <path d="M76 280 L90 246 L104 280 Z" fill="#E8B857" opacity="0.85"/>
          <path d="M20 142 Q180 185 330 148 T620 146" fill="none" stroke="#F6D884" stroke-width="2" opacity="0.6"/>
          <circle cx="120" cy="166" r="5" fill="#FFE599"/>
          <circle cx="235" cy="164" r="5" fill="#F29B9B"/>
          <circle cx="350" cy="150" r="5" fill="#FFE599"/>
          <circle cx="490" cy="152" r="5" fill="#9ED3B0"/>
        `;

      case 'kitchen':
        return `
          <!-- Cozy Cream Kitchen Wall & Wainscoting -->
          <rect x="0" y="180" width="640" height="240" fill="${darkSky ? '#383047' : '#F8ECD8'}"/>
          <rect x="0" y="328" width="640" height="92" fill="${pal.groundA}"/>
          <!-- Arched Kitchen Window looking onto sky -->
          <g transform="translate(220 42)">
            <path d="M0 152 L0 70 A85 70 0 0 1 170 70 L170 152 Z" fill="${darkSky ? '#1D2542' : '#D9ECF2'}" stroke="#B88959" stroke-width="6"/>
            <line x1="85" y1="0" x2="85" y2="152" stroke="#B88959" stroke-width="4"/>
            <line x1="0" y1="86" x2="170" y2="86" stroke="#B88959" stroke-width="4"/>
            <!-- Cozy gingham curtains -->
            <path d="M-4 64 Q36 82 24 152 L-4 152 Z" fill="#C76B6B" opacity="0.82"/>
            <path d="M174 64 Q134 82 146 152 L174 152 Z" fill="#C76B6B" opacity="0.82"/>
          </g>
          <!-- Pantry Shelf with Cookie Jar & Copper Bowls -->
          <rect x="34" y="168" width="150" height="12" rx="5" fill="#9C6E42"/>
          <rect x="52" y="124" width="44" height="44" rx="12" fill="#FFFDF8" stroke="#5F856B" stroke-width="2.5"/>
          <rect x="60" y="114" width="28" height="10" rx="5" fill="#C76B6B"/>
          <circle cx="74" cy="146" r="8" fill="#D9A13B" opacity="0.75"/>
          <path d="M116 144 Q142 144 156 168 L108 168 Z" fill="#D99B52"/>
          <!-- Warm Glowing Oven on Right -->
          <g transform="translate(454 202)">
            <rect x="0" y="0" width="144" height="142" rx="14" fill="#F2E2C9" stroke="#9C6E42" stroke-width="3"/>
            <rect x="20" y="38" width="104" height="74" rx="10" fill="#FFE096" stroke="#8C623F" stroke-width="3"/>
            <!-- Golden cookies baking inside -->
            <ellipse cx="48" cy="88" rx="11" ry="6" fill="#C8873A"/>
            <ellipse cx="74" cy="88" rx="11" ry="6" fill="#C8873A"/>
            <ellipse cx="100" cy="88" rx="11" ry="6" fill="#C8873A"/>
            <circle cx="34" cy="18" r="6" fill="#C76B6B"/>
            <circle cx="58" cy="18" r="6" fill="#5F856B"/>
            <circle cx="82" cy="18" r="6" fill="#D9A13B"/>
            <circle cx="106" cy="18" r="6" fill="#C76B6B"/>
          </g>
          <!-- Wooden Kitchen Counter & Mixing Bowl -->
          <rect x="26" y="294" width="380" height="22" rx="8" fill="#B58454"/>
          <path d="M294 294 Q314 252 356 294 Z" fill="#5F856B" stroke="#446650" stroke-width="2"/>
          <!-- Floating warm steam curls -->
          <g stroke="#FFFDF8" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.7">
            <path d="M498 188 Q490 170 502 156"/>
            <path d="M524 184 Q534 166 522 150"/>
          </g>
        `;

      case 'zoo':
        return `
          <!-- Moonlit Garden Hills -->
          <path d="M0 286 Q160 242 325 276 T640 264 L640 420 L0 420 Z" fill="${pal.groundA}"/>
          <path d="M0 330 Q210 304 420 334 T640 322 L640 420 L0 420 Z" fill="${pal.groundB}"/>
          <!-- Winding Lantern Path -->
          <path d="M180 420 Q270 364 335 338 Q390 318 446 300" fill="none" stroke="#E8D8B8" stroke-width="34" stroke-linecap="round" opacity="0.55"/>
          <!-- Indy Zoo Arched Entrance Gate & String Lights -->
          <path d="M48 312 L48 214 A78 68 0 0 1 204 214 L204 312" fill="none" stroke="#D9A13B" stroke-width="6" opacity="0.8"/>
          <path d="M56 218 Q318 258 594 198" fill="none" stroke="#F6D884" stroke-width="2" opacity="0.72"/>
          <circle cx="150" cy="233" r="6" fill="#FFE69B"/>
          <circle cx="268" cy="238" r="6" fill="#F29B9B"/>
          <circle cx="386" cy="230" r="6" fill="#FFE69B"/>
          <circle cx="504" cy="212" r="6" fill="#9ED3B0"/>
          <!-- Gentle Friendly Giraffe peering over leafy treetops -->
          <g transform="translate(468 134)">
            <circle cx="96" cy="118" r="46" fill="#3D5E47"/>
            <circle cx="52" cy="134" r="38" fill="#4E7358"/>
            <!-- Giraffe neck & head -->
            <path d="M52 154 L66 44 L86 46 L76 154 Z" fill="#E8B857"/>
            <ellipse cx="78" cy="40" rx="22" ry="14" fill="#E8B857"/>
            <ellipse cx="96" cy="44" rx="10" ry="8" fill="#F4D793"/>
            <!-- Ossicones & ear -->
            <line x1="70" y1="28" x2="66" y2="14" stroke="#C88A24" stroke-width="3" stroke-linecap="round"/>
            <circle cx="66" cy="13" r="3.5" fill="#9C6420"/>
            <line x1="80" y1="26" x2="80" y2="13" stroke="#C88A24" stroke-width="3" stroke-linecap="round"/>
            <circle cx="80" cy="12" r="3.5" fill="#9C6420"/>
            <!-- Spots & gentle eye -->
            <circle cx="68" cy="76" r="5" fill="#B5742E"/>
            <circle cx="72" cy="102" r="6" fill="#B5742E"/>
            <circle cx="64" cy="128" r="5" fill="#B5742E"/>
            <circle cx="83" cy="38" r="2.5" fill="#1A1E2E"/>
            <path d="M90 47 Q95 50 100 47" fill="none" stroke="#6E4720" stroke-width="1.6" stroke-linecap="round"/>
          </g>
          <!-- Sleepy Baby Elephant silhouette near left hedge -->
          <g transform="translate(76 254)" opacity="0.92">
            <ellipse cx="48" cy="44" rx="34" ry="26" fill="#7D8DA6"/>
            <circle cx="74" cy="36" r="18" fill="#8B9BB3"/>
            <ellipse cx="62" cy="38" rx="14" ry="18" fill="#9EADC4"/>
            <path d="M90 40 Q104 44 100 58 Q96 64 90 60" fill="none" stroke="#8B9BB3" stroke-width="7" stroke-linecap="round"/>
            <circle cx="81" cy="34" r="2.2" fill="#1A1E2E"/>
          </g>
        `;

      case 'meadow':
      default:
        return `
          <!-- Rolling Watercolor Meadow Hills -->
          <path d="M0 282 Q155 230 325 272 T640 256 L640 420 L0 420 Z" fill="${pal.groundA}"/>
          <path d="M0 324 Q190 292 385 326 T640 308 L640 420 L0 420 Z" fill="${pal.groundB}"/>
          <!-- Winding golden stepping-stone path -->
          <g fill="#F4E2BE" opacity="0.82">
            <ellipse cx="264" cy="384" rx="28" ry="10"/>
            <ellipse cx="322" cy="360" rx="22" ry="8"/>
            <ellipse cx="368" cy="340" rx="18" ry="6.5"/>
            <ellipse cx="404" cy="322" rx="14" ry="5"/>
          </g>
          <!-- Storytelling Willow Lantern Tree -->
          <g transform="translate(465 110)">
            <path d="M62 215 Q68 148 56 96 L84 96 Q74 148 90 215 Z" fill="#825E42"/>
            <circle cx="68" cy="86" r="64" fill="#6D9477" opacity="0.92"/>
            <circle cx="110" cy="108" r="52" fill="#5A8065" opacity="0.9"/>
            <circle cx="28" cy="112" r="46" fill="#7CA385" opacity="0.88"/>
            <!-- Glowing lantern hanging from branch -->
            <line x1="16" y1="138" x2="16" y2="166" stroke="#6E4E34" stroke-width="2"/>
            <circle cx="16" cy="174" r="18" fill="#FFE69B" opacity="0.45"/>
            <rect x="10" y="166" width="12" height="16" rx="5" fill="#FFD973" stroke="#9C6E42" stroke-width="1.5"/>
          </g>
          <!-- Wildflowers & Glowing Fireflies -->
          <g>
            <circle cx="76" cy="356" r="6" fill="#F2B8B0"/><circle cx="76" cy="356" r="2.5" fill="#F6CA65"/>
            <circle cx="114" cy="374" r="5.5" fill="#FFFDF8"/><circle cx="114" cy="374" r="2.2" fill="#D9A13B"/>
            <circle cx="486" cy="364" r="6" fill="#F2B8B0"/><circle cx="486" cy="364" r="2.4" fill="#F6CA65"/>
            <circle cx="536" cy="346" r="5.5" fill="#F6CA65"/><circle cx="536" cy="346" r="2.2" fill="#FFFDF8"/>
            <circle cx="578" cy="376" r="6" fill="#FFFDF8"/><circle cx="578" cy="376" r="2.4" fill="#C76B6B"/>
          </g>
          <!-- Fireflies -->
          <g fill="#FFF0A8">
            <circle cx="144" cy="248" r="3.5" opacity="0.88"/><circle cx="144" cy="248" r="9" opacity="0.24"/>
            <circle cx="388" cy="216" r="3.5" opacity="0.88"/><circle cx="388" cy="216" r="9" opacity="0.24"/>
            <circle cx="510" cy="264" r="3" opacity="0.85"/><circle cx="510" cy="264" r="8" opacity="0.22"/>
          </g>
        `;
    }
  }

  /* ------------------------------------------------------------------------
     Paisley Jane Character (expressive kindergarten storybook heroine)
     beat determines pose: 0=waving, 1=curious, 2=thinking, 3=holding magic, 4=joyful, 5=cozy bedtime
     ------------------------------------------------------------------------ */
  function renderPaisley(x, y, scale, beat) {
    if (beat === 5) {
      // Cozy bedtime Paisley tucked under a patchwork quilt reading a little book
      return `
        <g transform="translate(${x} ${y}) scale(${scale})">
          <!-- Soft cloud pillow -->
          <ellipse cx="0" cy="34" rx="58" ry="20" fill="#FFF7E8" stroke="#E3D2B6" stroke-width="2"/>
          <!-- Patchwork quilt -->
          <path d="M-54 36 Q-46 2 0 4 Q48 2 58 36 Q26 48 0 46 Q-30 48 -54 36 Z" fill="#C76B6B" stroke="#9B4D4D" stroke-width="2"/>
          <path d="M-24 6 L-18 45 M18 5 L22 45 M-46 24 L50 24" stroke="#F6CA65" stroke-width="2" stroke-dasharray="4 4" opacity="0.75"/>
          <!-- Hair & sweet resting head -->
          <circle cx="-18" cy="-8" r="22" fill="#8C5A3C"/>
          <circle cx="-18" cy="-4" r="17" fill="#FDE2C8"/>
          <!-- Hair bow -->
          <path d="M-36 -20 L-26 -14 L-34 -8 Z M-18 -24 L-26 -14 L-14 -16 Z" fill="#D9A13B"/>
          <!-- Happy sleepy eyes & blush -->
          <path d="M-25 -5 Q-22 -2 -19 -5" fill="none" stroke="#4D3628" stroke-width="2" stroke-linecap="round"/>
          <path d="M-13 -5 Q-10 -2 -7 -5" fill="none" stroke="#4D3628" stroke-width="2" stroke-linecap="round"/>
          <circle cx="-27" cy="0" r="3" fill="#E99A94" opacity="0.65"/>
          <circle cx="-6" cy="0" r="3" fill="#E99A94" opacity="0.65"/>
          <path d="M-20 3 Q-16 6 -12 3" fill="none" stroke="#8C4B45" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Open tiny storybook resting on quilt -->
          <path d="M8 6 Q24 -2 38 6 L34 24 Q22 18 8 24 Z" fill="#FFFDF8" stroke="#D9A13B" stroke-width="1.8"/>
          <line x1="23" y1="3" x2="22" y2="21" stroke="#D9A13B" stroke-width="1.5"/>
        </g>
      `;
    }

    const leftArmPath = beat === 4
      ? 'M-16 8 Q-36 -10 -32 -26'
      : beat === 0
      ? 'M-16 8 Q-36 -4 -34 -18'
      : 'M-16 8 Q-30 18 -26 30';

    const rightArmPath = beat === 4
      ? 'M16 8 Q36 -10 34 -24'
      : beat === 3 || beat === 1
      ? 'M16 8 Q34 2 42 -6'
      : 'M16 8 Q28 20 24 30';

    return `
      <g transform="translate(${x} ${y}) scale(${scale})">
        <!-- Soft ground shadow -->
        <ellipse cx="0" cy="68" rx="28" ry="7" fill="#3B2B1E" opacity="0.16"/>
        <!-- Shoes & legs -->
        <line x1="-8" y1="42" x2="-9" y2="62" stroke="#F8D7BA" stroke-width="6" stroke-linecap="round"/>
        <line x1="8" y1="42" x2="9" y2="62" stroke="#F8D7BA" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="-10" cy="64" rx="8" ry="4.5" fill="#D9A13B"/>
        <ellipse cx="10" cy="64" rx="8" ry="4.5" fill="#D9A13B"/>
        <!-- Arms -->
        <path d="${leftArmPath}" fill="none" stroke="#F8D7BA" stroke-width="6.5" stroke-linecap="round"/>
        <path d="${rightArmPath}" fill="none" stroke="#F8D7BA" stroke-width="6.5" stroke-linecap="round"/>
        <!-- Cozy Storybook Berry-Rose Dress & Honey Cardigan Trim -->
        <path d="M-15 2 L15 2 L24 46 Q0 52 -24 46 Z" fill="#C76B6B" stroke="#9C4B4B" stroke-width="1.8"/>
        <path d="M-14 2 L0 16 L14 2" fill="#FFF7E6"/>
        <path d="M-21 38 Q0 43 21 38" fill="none" stroke="#F4C768" stroke-width="3" stroke-dasharray="4 4"/>
        <!-- Flowing hair behind head -->
        <path d="M-24 -22 Q-28 4 -16 14 L16 14 Q28 4 24 -22 Q20 -44 0 -44 Q-20 -44 -24 -22 Z" fill="#8C5A3C"/>
        <!-- Sweet face -->
        <circle cx="0" cy="-18" r="19" fill="#FDE2C8"/>
        <!-- Bangs -->
        <path d="M-18 -24 Q-8 -36 2 -28 Q12 -36 18 -22 Q10 -34 0 -36 Q-12 -36 -18 -24 Z" fill="#8C5A3C"/>
        <!-- Golden Hair Bow -->
        <g transform="translate(14 -36) rotate(18)">
          <path d="M0 0 L-10 -6 L-10 6 Z M0 0 L10 -6 L10 6 Z" fill="#D9A13B" stroke="#A6741D" stroke-width="1"/>
          <circle cx="0" cy="0" r="3" fill="#F5D37E"/>
        </g>
        <!-- Expressive eyes & happy smile -->
        <circle cx="-7" cy="-18" r="2.5" fill="#3B291E"/>
        <circle cx="7" cy="-18" r="2.5" fill="#3B291E"/>
        <circle cx="-6.2" cy="-19" r="0.9" fill="#FFFFFF"/>
        <circle cx="7.8" cy="-19" r="0.9" fill="#FFFFFF"/>
        <circle cx="-11" cy="-13" r="3.2" fill="#EA9B94" opacity="0.6"/>
        <circle cx="11" cy="-13" r="3.2" fill="#EA9B94" opacity="0.6"/>
        ${beat === 2
          ? '<path d="M-4 -9 Q0 -11 4 -9" fill="none" stroke="#8C4B45" stroke-width="2" stroke-linecap="round"/>'
          : '<path d="M-6 -10 Q0 -4 6 -10" fill="none" stroke="#8C4B45" stroke-width="2.1" stroke-linecap="round"/>'
        }
      </g>
    `;
  }

  /* ------------------------------------------------------------------------
     Companions (5 Adorable Storybook Friends)
     ------------------------------------------------------------------------ */
  function renderCompanion(companionId, x, y, scale, beat) {
    const sleepy = beat === 5;
    switch (companionId) {
      case 'ladybug':
        return `
          <g transform="translate(${x} ${y}) scale(${scale})">
            <ellipse cx="0" cy="36" rx="28" ry="7" fill="#3B2B1E" opacity="0.14"/>
            <!-- Gossamer wings gently lifted -->
            <ellipse cx="-18" cy="-10" rx="18" ry="10" transform="rotate(-24 -18 -10)" fill="#FFFDF8" opacity="0.72" stroke="#D9A13B" stroke-width="1.2"/>
            <ellipse cx="18" cy="-10" rx="18" ry="10" transform="rotate(24 18 -10)" fill="#FFFDF8" opacity="0.72" stroke="#D9A13B" stroke-width="1.2"/>
            <!-- Rosy crimson shell -->
            <ellipse cx="0" cy="8" rx="30" ry="26" fill="#D45757" stroke="#8E3333" stroke-width="2"/>
            <line x1="0" y1="-16" x2="0" y2="34" stroke="#6E2626" stroke-width="2"/>
            <!-- Cute spots -->
            <circle cx="-12" cy="4" r="5" fill="#2E241E"/>
            <circle cx="12" cy="4" r="5" fill="#2E241E"/>
            <circle cx="-10" cy="19" r="4" fill="#2E241E"/>
            <circle cx="10" cy="19" r="4" fill="#2E241E"/>
            <!-- Little golden shine -->
            <ellipse cx="-12" cy="-5" rx="6" ry="3" transform="rotate(-20 -12 -5)" fill="#FFFDF8" opacity="0.45"/>
            <!-- Smiling head & golden antennae -->
            <circle cx="0" cy="-16" r="15" fill="#3A2D28"/>
            <path d="M-7 -29 Q-14 -42 -20 -38" fill="none" stroke="#D9A13B" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="-20" cy="-38" r="3" fill="#F4C768"/>
            <path d="M7 -29 Q14 -42 20 -38" fill="none" stroke="#D9A13B" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="20" cy="-38" r="3" fill="#F4C768"/>
            ${sleepy
              ? '<path d="M-7 -17 Q-5 -15 -3 -17 M3 -17 Q5 -15 7 -17" fill="none" stroke="#FFFDF8" stroke-width="1.8" stroke-linecap="round"/>'
              : '<circle cx="-5.5" cy="-18" r="2.6" fill="#FFFDF8"/><circle cx="5.5" cy="-18" r="2.6" fill="#FFFDF8"/><circle cx="-5" cy="-18" r="1.2" fill="#2E241E"/><circle cx="6" cy="-18" r="1.2" fill="#2E241E"/>'
            }
            <path d="M-4 -11 Q0 -7 4 -11" fill="none" stroke="#F4B8B0" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        `;

      case 'unicorn':
        return `
          <g transform="translate(${x} ${y}) scale(${scale})">
            <ellipse cx="0" cy="54" rx="38" ry="8" fill="#3B2B1E" opacity="0.14"/>
            <!-- Flowing pastel starlight tail -->
            <path d="M26 14 Q52 8 50 32 Q42 40 34 32 Q42 22 26 24 Z" fill="#F2B8C6"/>
            <path d="M28 18 Q48 16 44 34" fill="none" stroke="#F6CA65" stroke-width="3" stroke-linecap="round"/>
            <!-- Legs -->
            <rect x="-22" y="24" width="9" height="28" rx="4.5" fill="#FFFDF8" stroke="#D8CCB8" stroke-width="1.5"/>
            <rect x="-6" y="26" width="9" height="26" rx="4.5" fill="#FFFDF8" stroke="#D8CCB8" stroke-width="1.5"/>
            <rect x="14" y="24" width="9" height="28" rx="4.5" fill="#FFFDF8" stroke="#D8CCB8" stroke-width="1.5"/>
            <rect x="-22" y="46" width="9" height="6" rx="3" fill="#D9A13B"/>
            <rect x="-6" y="46" width="9" height="6" rx="3" fill="#D9A13B"/>
            <rect x="14" y="46" width="9" height="6" rx="3" fill="#D9A13B"/>
            <!-- Snowy body & starry saddlecloth -->
            <ellipse cx="2" cy="18" rx="30" ry="20" fill="#FFFDF8" stroke="#D8CCB8" stroke-width="1.8"/>
            <path d="M-12 2 Q2 10 18 2 L14 22 Q2 28 -10 22 Z" fill="#7D96B8" opacity="0.82"/>
            <path d="M2 8 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1 z" fill="#FFE69B"/>
            <!-- Neck & head -->
            <path d="M-18 12 Q-26 -14 -14 -26 Q0 -34 10 -22 Q4 -4 -4 14 Z" fill="#FFFDF8" stroke="#D8CCB8" stroke-width="1.6"/>
            <ellipse cx="-18" cy="-24" rx="16" ry="12" fill="#FFFDF8" stroke="#D8CCB8" stroke-width="1.6"/>
            <!-- Golden spiraled horn -->
            <path d="M-20 -34 L-32 -58 L-12 -36 Z" fill="#F4C768" stroke="#C88A24" stroke-width="1.4"/>
            <!-- Mane curls -->
            <path d="M-8 -34 Q6 -28 2 -14 Q12 -10 6 4" fill="none" stroke="#E8A2B2" stroke-width="7" stroke-linecap="round"/>
            <path d="M-6 -30 Q4 -24 0 -12" fill="none" stroke="#F6D57C" stroke-width="3" stroke-linecap="round"/>
            <!-- Eye & blush -->
            ${sleepy
              ? '<path d="M-24 -25 Q-20 -22 -16 -25" fill="none" stroke="#4D3D35" stroke-width="2" stroke-linecap="round"/>'
              : '<circle cx="-21" cy="-26" r="2.6" fill="#3B2E28"/><circle cx="-20.2" cy="-27" r="0.9" fill="#FFF"/>'
            }
            <circle cx="-26" cy="-21" r="3" fill="#F2B0B0" opacity="0.65"/>
          </g>
        `;

      case 'puppy':
        return `
          <g transform="translate(${x} ${y}) scale(${scale})">
            <ellipse cx="0" cy="46" rx="34" ry="8" fill="#3B2B1E" opacity="0.14"/>
            <!-- Wagging fluffy tail -->
            <path d="M24 14 Q44 0 38 -12" fill="none" stroke="#DFB178" stroke-width="10" stroke-linecap="round"/>
            <!-- Seated fluffy body -->
            <ellipse cx="4" cy="20" rx="24" ry="22" fill="#E8BF88" stroke="#B8874E" stroke-width="1.8"/>
            <ellipse cx="2" cy="24" rx="13" ry="14" fill="#FBF1E2"/>
            <!-- Paws -->
            <ellipse cx="-10" cy="42" rx="9" ry="6" fill="#FBF1E2" stroke="#B8874E" stroke-width="1.4"/>
            <ellipse cx="14" cy="42" rx="9" ry="6" fill="#FBF1E2" stroke="#B8874E" stroke-width="1.4"/>
            <!-- Berry-rose bandana -->
            <path d="M-16 4 Q0 16 16 4 L0 22 Z" fill="#C76B6B" stroke="#9B4D4D" stroke-width="1.4"/>
            <circle cx="0" cy="12" r="2.8" fill="#F6CA65"/>
            <!-- Fluffy floppy ears -->
            <ellipse cx="-22" cy="-12" rx="10" ry="18" transform="rotate(14 -22 -12)" fill="#C69156" stroke="#9E6E3B" stroke-width="1.5"/>
            <ellipse cx="22" cy="-12" rx="10" ry="18" transform="rotate(-14 22 -12)" fill="#C69156" stroke="#9E6E3B" stroke-width="1.5"/>
            <!-- Head -->
            <circle cx="0" cy="-14" r="21" fill="#E8BF88" stroke="#B8874E" stroke-width="1.8"/>
            <ellipse cx="0" cy="-7" rx="11" ry="8" fill="#FBF1E2"/>
            <!-- Cute button nose & happy smile -->
            <ellipse cx="0" cy="-10" rx="4.5" ry="3.2" fill="#3B291E"/>
            <path d="M-5 -5 Q0 -1 5 -5" fill="none" stroke="#5A3F2E" stroke-width="1.8" stroke-linecap="round"/>
            ${sleepy
              ? '<path d="M-10 -18 Q-7 -15 -4 -18 M4 -18 Q7 -15 10 -18" fill="none" stroke="#3B291E" stroke-width="2" stroke-linecap="round"/>'
              : '<circle cx="-8" cy="-18" r="2.8" fill="#3B291E"/><circle cx="8" cy="-18" r="2.8" fill="#3B291E"/><circle cx="-7.2" cy="-19" r="1" fill="#FFF"/><circle cx="8.8" cy="-19" r="1" fill="#FFF"/>'
            }
            <circle cx="-13" cy="-12" r="3" fill="#EA9B94" opacity="0.55"/>
            <circle cx="13" cy="-12" r="3" fill="#EA9B94" opacity="0.55"/>
          </g>
        `;

      case 'mermaid':
        return `
          <g transform="translate(${x} ${y}) scale(${scale})">
            <!-- Soft shimmering bubble aura -->
            <circle cx="-26" cy="-24" r="5" fill="#FFFDF8" opacity="0.6"/>
            <circle cx="32" cy="-10" r="4" fill="#FFFDF8" opacity="0.55"/>
            <circle cx="28" cy="-32" r="6.5" fill="#FFFDF8" opacity="0.45"/>
            <!-- Shimmering sea-sage mermaid tail -->
            <path d="M-12 16 Q-14 44 12 46 Q26 48 34 38 Q16 32 12 16 Z" fill="#5F856B" stroke="#3E614A" stroke-width="1.8"/>
            <!-- Scalloped tail fin -->
            <path d="M30 40 Q48 26 52 40 Q44 46 34 44 Q46 54 34 62 Q24 54 28 42 Z" fill="#82B093" stroke="#3E614A" stroke-width="1.5"/>
            <!-- Golden scales -->
            <path d="M-4 28 Q2 32 8 28 M2 36 Q8 40 14 36" fill="none" stroke="#F4C768" stroke-width="1.6" opacity="0.75"/>
            <!-- Flowing wavy hair -->
            <path d="M-20 -20 Q-26 6 -12 18 L14 18 Q26 4 20 -20 Q16 -40 0 -40 Q-16 -40 -20 -20 Z" fill="#C97952"/>
            <!-- Shell top -->
            <path d="M-12 4 Q-6 -2 0 4 Q6 -2 12 4 L12 16 L-12 16 Z" fill="#E8A2A2" stroke="#C76B6B" stroke-width="1.4"/>
            <!-- Arms -->
            <path d="M-12 6 Q-28 0 -24 -12" fill="none" stroke="#FDE2C8" stroke-width="5.5" stroke-linecap="round"/>
            <path d="M12 6 Q26 12 22 22" fill="none" stroke="#FDE2C8" stroke-width="5.5" stroke-linecap="round"/>
            <!-- Face & Pearl Crown -->
            <circle cx="0" cy="-16" r="16" fill="#FDE2C8"/>
            <path d="M-10 -32 L-6 -42 L0 -34 L6 -42 L10 -32 Z" fill="#F4C768" stroke="#C88A24" stroke-width="1.2"/>
            <circle cx="0" cy="-35" r="2.2" fill="#FFFDF8"/>
            ${sleepy
              ? '<path d="M-8 -16 Q-5 -13 -2 -16 M2 -16 Q5 -13 8 -16" fill="none" stroke="#4D3628" stroke-width="1.8" stroke-linecap="round"/>'
              : '<circle cx="-5.5" cy="-17" r="2.3" fill="#3B291E"/><circle cx="5.5" cy="-17" r="2.3" fill="#3B291E"/>'
            }
            <path d="M-5 -9 Q0 -5 5 -9" fill="none" stroke="#8C4B45" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        `;

      case 'owl':
      default:
        return `
          <g transform="translate(${x} ${y}) scale(${scale})">
            <ellipse cx="0" cy="44" rx="26" ry="7" fill="#3B2B1E" opacity="0.14"/>
            <!-- Cozy feathered body -->
            <ellipse cx="0" cy="10" rx="26" ry="30" fill="#A67652" stroke="#6E4B32" stroke-width="2"/>
            <!-- Cream feathered belly -->
            <ellipse cx="0" cy="18" rx="17" ry="20" fill="#F7EAD6"/>
            <path d="M-8 12 Q-4 16 0 12 Q4 16 8 12 M-10 22 Q-5 26 0 22 Q5 26 10 22" fill="none" stroke="#C9A882" stroke-width="1.8" stroke-linecap="round"/>
            <!-- Wings (one tucked, one holding tiny book) -->
            <path d="M-24 2 Q-36 16 -20 30 Q-14 20 -18 2 Z" fill="#8C6040" stroke="#6E4B32" stroke-width="1.6"/>
            <path d="M24 2 Q36 16 20 30 Q14 20 18 2 Z" fill="#8C6040" stroke="#6E4B32" stroke-width="1.6"/>
            <!-- Ear tufts -->
            <path d="M-20 -16 L-26 -30 L-10 -22 Z" fill="#8C6040"/>
            <path d="M20 -16 L26 -30 L10 -22 Z" fill="#8C6040"/>
            <!-- Face discs & Golden Librarian Spectacles -->
            <circle cx="-10" cy="-6" r="10.5" fill="#FFFDF8" stroke="#D9A13B" stroke-width="2.4"/>
            <circle cx="10" cy="-6" r="10.5" fill="#FFFDF8" stroke="#D9A13B" stroke-width="2.4"/>
            <line x1="0.5" y1="-6" x2="-0.5" y2="-6" stroke="#D9A13B" stroke-width="2.4"/>
            ${sleepy
              ? '<path d="M-14 -6 Q-10 -3 -6 -6 M6 -6 Q10 -3 14 -6" fill="none" stroke="#3B291E" stroke-width="2" stroke-linecap="round"/>'
              : '<circle cx="-10" cy="-6" r="3.6" fill="#2E241E"/><circle cx="10" cy="-6" r="3.6" fill="#2E241E"/><circle cx="-8.8" cy="-7.2" r="1.2" fill="#FFF"/><circle cx="11.2" cy="-7.2" r="1.2" fill="#FFF"/>'
            }
            <!-- Cute golden beak -->
            <polygon points="0,-2 -5,5 5,5" fill="#E8A938" stroke="#B57A1A" stroke-width="1"/>
            <!-- Tiny feet -->
            <path d="M-10 40 L-14 44 M-10 40 L-10 45 M-10 40 L-6 44" stroke="#D9A13B" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M10 40 L6 44 M10 40 L10 45 M10 40 L14 44" stroke="#D9A13B" stroke-width="2.4" stroke-linecap="round"/>
            <!-- Miniature open book tucked under wing -->
            <g transform="translate(26 14) rotate(10)">
              <rect x="-10" y="-8" width="20" height="14" rx="2" fill="#C76B6B" stroke="#8C4242" stroke-width="1.2"/>
              <line x1="0" y1="-8" x2="0" y2="6" stroke="#F6CA65" stroke-width="1.5"/>
            </g>
          </g>
        `;
    }
  }

  /* ------------------------------------------------------------------------
     Magic Keepsakes (4 Glowing Treasures)
     ------------------------------------------------------------------------ */
  function renderKeepsake(keepsakeId, x, y, scale, glowing) {
    const aura = glowing
      ? `<circle cx="0" cy="0" r="32" fill="#FFE89C" opacity="0.42"/><circle cx="0" cy="0" r="20" fill="#FFF7D6" opacity="0.62"/>`
      : `<circle cx="0" cy="0" r="22" fill="#FFE89C" opacity="0.24"/>`;

    let art = '';
    switch (keepsakeId) {
      case 'whisk':
        art = `
          <g transform="rotate(-24)">
            <rect x="-4" y="4" width="8" height="22" rx="4" fill="#B57D49" stroke="#7A4F28" stroke-width="1.5"/>
            <ellipse cx="0" cy="-12" rx="11" ry="16" fill="none" stroke="#E2B247" stroke-width="2.2"/>
            <ellipse cx="0" cy="-12" rx="6" ry="16" fill="none" stroke="#FFF3C4" stroke-width="1.6"/>
            <line x1="0" y1="-28" x2="0" y2="4" stroke="#E2B247" stroke-width="2"/>
            <circle cx="-12" cy="-22" r="2.5" fill="#FFF2B8"/>
            <circle cx="14" cy="-14" r="2" fill="#F29B9B"/>
          </g>
        `;
        break;
      case 'compass':
        art = `
          <circle cx="0" cy="0" r="18" fill="#F4C768" stroke="#A6741D" stroke-width="2.2"/>
          <circle cx="0" cy="0" r="13" fill="#FFFDF8" stroke="#D9A13B" stroke-width="1.2"/>
          <polygon points="0,-10 3.5,0 0,3 -3.5,0" fill="#C76B6B"/>
          <polygon points="0,10 3.5,0 0,-3 -3.5,0" fill="#5F856B"/>
          <circle cx="0" cy="0" r="2.2" fill="#D9A13B"/>
          <circle cx="0" cy="-21" r="3.5" fill="none" stroke="#A6741D" stroke-width="2"/>
        `;
        break;
      case 'paintbrush':
        art = `
          <g transform="rotate(-32)">
            <rect x="-3.5" y="-2" width="7" height="26" rx="3.5" fill="#C88A4B" stroke="#7E5125" stroke-width="1.4"/>
            <rect x="-4.5" y="-9" width="9" height="8" rx="1.5" fill="#E8C268" stroke="#A6741D" stroke-width="1.2"/>
            <path d="M-5 -9 Q-8 -22 0 -28 Q8 -22 5 -9 Z" fill="#C76B6B"/>
            <path d="M-12 -24 Q0 -34 14 -24" fill="none" stroke="#5F856B" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M-10 -29 Q2 -39 16 -28" fill="none" stroke="#F4C768" stroke-width="2.4" stroke-linecap="round"/>
          </g>
        `;
        break;
      case 'bookmark':
      default:
        art = `
          <path d="M-11 -22 L11 -22 L11 22 L0 12 L-11 22 Z" fill="#F4C768" stroke="#A6741D" stroke-width="2" stroke-linejoin="round"/>
          <path d="M0 -11 C-3 -15 -8 -12 -6 -7 C-4 -3 0 0 0 0 C0 0 4 -3 6 -7 C8 -12 3 -15 0 -11 Z" fill="#C76B6B"/>
          <line x1="0" y1="-22" x2="0" y2="-30" stroke="#C76B6B" stroke-width="2"/>
          <circle cx="0" cy="-31" r="3" fill="#C76B6B"/>
        `;
        break;
    }

    return `
      <g transform="translate(${x} ${y}) scale(${scale})">
        ${aura}
        ${art}
      </g>
    `;
  }

  /* ------------------------------------------------------------------------
     Page Beat Magic Overlays (makes every single page visually distinct!)
     ------------------------------------------------------------------------ */
  function renderBeatOverlay(beat) {
    switch (beat) {
      case 0: // Opening: welcoming golden sparkle arch
        return `
          <path d="M88 214 Q320 96 552 214" fill="none" stroke="#FFE599" stroke-width="2.5" stroke-dasharray="6 10" opacity="0.55"/>
        `;
      case 1: // Discovery: glowing winding trail of wonder
        return `
          <path d="M210 278 Q295 210 385 244 T515 198" fill="none" stroke="#FFE599" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" opacity="0.82"/>
          <circle cx="515" cy="198" r="18" fill="#FFF3C4" opacity="0.45"/>
          <path d="M515 184 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="#FFFDF8"/>
        `;
      case 2: // Gentle Challenge: soft misty twilight swirl & puzzle clouds
        return `
          <g opacity="0.52">
            <path d="M250 166 Q305 130 360 166 Q405 192 340 220 Q285 234 250 198 Z" fill="#D5D2E8"/>
            <path d="M274 186 Q312 162 346 188" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 7"/>
          </g>
          <text x="310" y="192" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="24" fill="#FFF3C4" opacity="0.88">?</text>
        `;
      case 3: // Teamwork: radiant golden rainbow ribbon linking Paisley, Keepsake & Companion
        return `
          <path d="M192 276 Q320 156 446 274" fill="none" stroke="#FFE28A" stroke-width="9" stroke-linecap="round" opacity="0.34"/>
          <path d="M192 276 Q320 156 446 274" fill="none" stroke="#FFF7D6" stroke-width="3" stroke-dasharray="8 7" stroke-linecap="round" opacity="0.92"/>
          <path d="M320 176 l5 13 13 5 -13 5 -5 13 -5 -13 -13 -5 13 -5 z" fill="#FFFDF8"/>
        `;
      case 4: // Celebration: joyful confetti stars, hearts & music notes
        return `
          <g>
            <path d="M132 138 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="#F6CA65"/>
            <path d="M318 106 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5 z" fill="#FFF3C4"/>
            <path d="M498 134 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="#F29B9B"/>
            <circle cx="222" cy="144" r="5" fill="#8BC49E"/>
            <circle cx="412" cy="148" r="5.5" fill="#F6CA65"/>
            <path d="M268 176 c0-6 8-9 12-4 4-5 12-2 12 4 0 7-12 14-12 14s-12-7-12-14z" fill="#E37B7B" opacity="0.88"/>
            <path d="M366 172 c0-5 7-8 10-3 3-5 10-2 10 3 0 6-10 12-10 12s-10-6-10-12z" fill="#F6CA65" opacity="0.88"/>
          </g>
        `;
      case 5: // Goodnight Moon: dreamy floating zzz & lullaby star glow
        return `
          <g fill="#FFF2C2" opacity="0.72" font-family="Caveat, cursive" font-weight="700">
            <text x="236" y="236" font-size="22">z</text>
            <text x="254" y="214" font-size="27">z</text>
            <text x="276" y="190" font-size="32">Z</text>
          </g>
        `;
      default:
        return '';
    }
  }

  /* ------------------------------------------------------------------------
     Main Scene Renderer (640 x 420)
     ------------------------------------------------------------------------ */
  function renderSceneSVG(options) {
    const world = options.world || 'treehouse';
    const companion = options.companion || 'owl';
    const keepsake = options.keepsake || 'bookmark';
    const beat = typeof options.beat === 'number' ? options.beat : 0;
    const twilight = Boolean(options.twilight);

    const uid = nextUid('scene');
    const [skyTop, skyMid, skyBot] = getSkyColors(world, beat, twilight);
    const darkSky = isDarkSky(world, beat, twilight);

    // Character placement varies gracefully by page beat so every page feels freshly composed
    const layouts = [
      { px: 196, py: 292, ps: 1.04, cx: 344, cy: 298, cs: 0.96, kx: 266, ky: 254, ks: 0.95, glow: false },
      { px: 170, py: 294, ps: 1.02, cx: 290, cy: 292, cs: 0.95, kx: 358, ky: 226, ks: 1.15, glow: true },
      { px: 186, py: 298, ps: 1.0,  cx: 416, cy: 300, cs: 0.95, kx: 260, ky: 264, ks: 1.0,  glow: true },
      { px: 188, py: 294, ps: 1.02, cx: 438, cy: 292, cs: 0.98, kx: 318, ky: 214, ks: 1.28, glow: true },
      { px: 220, py: 286, ps: 1.06, cx: 396, cy: 286, cs: 1.02, kx: 312, ky: 198, ks: 1.12, glow: true },
      { px: 228, py: 326, ps: 1.06, cx: 374, cy: 332, cs: 0.92, kx: 308, ky: 274, ks: 0.88, glow: true },
    ];
    const pos = layouts[beat] || layouts[0];

    const skyBody = darkSky
      ? renderMoon(beat === 5 ? 320 : 542, beat === 5 ? 92 : 76, beat === 5 ? 1.25 : 0.92, beat === 5)
      : renderSun(538, 74);

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" role="img" aria-label="Storybook watercolor illustration">
        <defs>
          <linearGradient id="${uid}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${skyTop}"/>
            <stop offset="56%" stop-color="${skyMid}"/>
            <stop offset="100%" stop-color="${skyBot}"/>
          </linearGradient>
          <radialGradient id="${uid}_warmglow" cx="50%" cy="46%" r="55%">
            <stop offset="0%" stop-color="#FFF7DC" stop-opacity="${darkSky ? '0.16' : '0.32'}"/>
            <stop offset="100%" stop-color="#FFF7DC" stop-opacity="0"/>
          </radialGradient>
          <clipPath id="${uid}_frame">
            <rect x="0" y="0" width="640" height="420" rx="14"/>
          </clipPath>
        </defs>

        <g clip-path="url(#${uid}_frame)">
          <!-- Watercolor Sky Wash -->
          <rect width="640" height="420" fill="url(#${uid}_sky)"/>
          <rect width="640" height="420" fill="url(#${uid}_warmglow)"/>

          ${renderSoftClouds(darkSky)}
          ${renderStars(darkSky ? 12 : 5, darkSky)}
          ${skyBody}

          <!-- World Landscape -->
          ${renderWorldBackdrop(world, beat, darkSky)}

          <!-- Page Beat Storytelling Magic -->
          ${renderBeatOverlay(beat)}

          <!-- Paisley Jane, Companion & Magic Keepsake -->
          ${renderCompanion(companion, pos.cx, pos.cy, pos.cs, beat)}
          ${renderPaisley(pos.px, pos.py, pos.ps, beat)}
          ${renderKeepsake(keepsake, pos.kx, pos.ky, pos.ks, pos.glow)}

          <!-- Subtle watercolor vignette border -->
          <rect x="7" y="7" width="626" height="406" rx="11" fill="none" stroke="#FFFDF8" stroke-width="2" opacity="0.45"/>
        </g>
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     Illustrated Book Cover SVG (for Keepsake Shelf & Print Cover)
     ------------------------------------------------------------------------ */
  function renderCoverSVG(story, twilight) {
    return renderSceneSVG({
      world: story.world,
      companion: story.companion,
      keepsake: story.keepsake,
      beat: 0,
      twilight: Boolean(twilight),
    });
  }

  /* ------------------------------------------------------------------------
     Printable Back Cover Vignette SVG
     ------------------------------------------------------------------------ */
  function renderBackCoverSVG() {
    const uid = nextUid('back');
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180" role="img" aria-label="Goodnight moon and stars">
        <defs>
          <radialGradient id="${uid}_g" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFE8A3" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="#FFE8A3" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="140" cy="88" r="78" fill="url(#${uid}_g)"/>
        ${renderMoon(140, 82, 1.35, true)}
        <path d="M58 58 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5 z" fill="#D9A13B"/>
        <path d="M222 54 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="#C76B6B"/>
        <circle cx="88" cy="134" r="4" fill="#5F856B"/>
        <circle cx="196" cy="128" r="4.5" fill="#D9A13B"/>
        <path d="M74 152 Q140 164 206 152" fill="none" stroke="#D9A13B" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 6"/>
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     Bespoke Miniature Icons for Big-Tap Wizard Choice Cards
     ------------------------------------------------------------------------ */
  function renderChoiceIcon(category, id) {
    if (category === 'companion') {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" aria-hidden="true">
        <circle cx="60" cy="54" r="40" fill="#F6E9D2"/>
        ${renderCompanion(id, 60, 56, 0.85, 0)}
      </svg>`;
    }

    if (category === 'keepsake') {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" aria-hidden="true">
        <circle cx="60" cy="52" r="40" fill="#F6E9D2"/>
        ${renderKeepsake(id, 60, 52, 1.35, true)}
      </svg>`;
    }

    if (category === 'world') {
      const uid = nextUid('miniworld');
      const [top, mid, bot] = getSkyColors(id, 0, false);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}_s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${top}"/>
            <stop offset="60%" stop-color="${mid}"/>
            <stop offset="100%" stop-color="${bot}"/>
          </linearGradient>
          <clipPath id="${uid}_c"><rect x="4" y="4" width="132" height="92" rx="16"/></clipPath>
        </defs>
        <g clip-path="url(#${uid}_c)">
          <rect x="4" y="4" width="132" height="92" fill="url(#${uid}_s)"/>
          <g transform="scale(0.218 0.238)">
            ${renderWorldBackdrop(id, 0, id === 'museum' || id === 'zoo')}
          </g>
        </g>
        <rect x="4" y="4" width="132" height="92" rx="16" fill="none" stroke="#D9A13B" stroke-width="2" opacity="0.45"/>
      </svg>`;
    }

    // Heart lessons
    const lessonSvgs = {
      brave: `
        <circle cx="60" cy="50" r="38" fill="#FBE8DF"/>
        <path d="M60 22 L84 32 V52 C84 68 73 79 60 85 C47 79 36 68 36 52 V32 Z" fill="#D9A13B" stroke="#A6741D" stroke-width="2"/>
        <path d="M60 36 l4 10 11 1 -8 7 2 11 -9 -6 -9 6 2 -11 -8 -7 11 -1 z" fill="#FFFDF8"/>
      `,
      kind: `
        <circle cx="60" cy="50" r="38" fill="#FAE4E4"/>
        <path d="M60 76 C60 76 30 58 30 40 C30 28 40 22 50 26 C55 28 58 32 60 36 C62 32 65 28 70 26 C80 22 90 28 90 40 C90 58 60 76 60 76 Z" fill="#C76B6B" stroke="#9C4B4B" stroke-width="2"/>
        <circle cx="48" cy="39" r="5" fill="#FFFDF8" opacity="0.4"/>
      `,
      curious: `
        <circle cx="60" cy="50" r="38" fill="#E4EFE7"/>
        <circle cx="54" cy="46" r="20" fill="#FFFDF8" stroke="#5F856B" stroke-width="4"/>
        <line x1="68" y1="60" x2="86" y2="78" stroke="#B57D49" stroke-width="7" stroke-linecap="round"/>
        <path d="M54 35 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" fill="#D9A13B"/>
      `,
      sleepy: `
        <circle cx="60" cy="50" r="38" fill="#2A3252"/>
        ${renderMoon(56, 52, 0.92, true)}
        <path d="M84 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" fill="#FFE89C"/>
      `,
    };

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" aria-hidden="true">${lessonSvgs[id] || lessonSvgs.kind}</svg>`;
  }

  global.StoryIllustrations = {
    renderSceneSVG,
    renderCoverSVG,
    renderBackCoverSVG,
    renderChoiceIcon,
  };
})(window);
