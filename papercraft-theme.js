/* papercraft-theme.js — Interactive Pop-Up Book Diorama Hero & Handcrafted Cardstock UI Toggle
 * Built for the 4 Natural Science & Maker Main Hubs (bio7 / phychem / earth / maker-srl-hub)
 * Faithfully implements xikhar/papercraft (SKILL.md, paper-ui.md, paper-sound.js):
 *   - Default preserves the original dark tech theme
 *   - One click switches into 📖 紙雕立體書模式 (persisted in localStorage, supports ?style=papercraft)
 *   - Unfolds a 4-layer 3D-perspective cut-paper SVG pop-up diorama tailored to each subject
 *   - Procedural Web Audio warm paper fold foley (< 1.5 kHz, soft & sparse)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'srl_papercraft_mode';
  const curScript = document.currentScript;
  const SUBJECT = (curScript && curScript.dataset && curScript.dataset.subject) || 'bio';

  const SUBJECT_META = {
    bio: {
      accent: '#3e7350',
      accentDark: '#2a5238',
      skyTop: '#d7e6dc',
      skyBot: '#e8e0ca',
      ground: '#cbd6b2',
      badge: 'POP-UP BIOLOGY ATLAS · 翰林國中生物 34 單元',
      caption: '立體紙雕生物探索書｜顯微鏡・細胞葉綠體・DNA 雙螺旋與生態島嶼',
    },
    phychem: {
      accent: '#3e5e8a',
      accentDark: '#2a4162',
      skyTop: '#d4e1ec',
      skyBot: '#eae0cc',
      ground: '#d4ccb8',
      badge: 'POP-UP PHYSICS & CHEMISTRY · 翰林國中理化 16 單元',
      caption: '立體紙雕理化實驗書｜三稜鏡分光・燒瓶反應・原子軌道與電磁力學',
    },
    earth: {
      accent: '#9c5233',
      accentDark: '#753b22',
      skyTop: '#d4dbe8',
      skyBot: '#ebd8c0',
      ground: '#d9c6a6',
      badge: 'POP-UP EARTH & SPACE ATLAS · 翰林國中地球科學 5 單元',
      caption: '立體紙雕地球科學書｜板塊火山剖面・日月地軌道・大氣環流與氣候變遷',
    },
    maker: {
      accent: '#a4512f',
      accentDark: '#7a391e',
      skyTop: '#e3dbc9',
      skyBot: '#efe0c2',
      ground: '#d8c5a3',
      badge: 'POP-UP MAKER WORKSHOP · 數位製造 × Onshape × 創意雷切',
      caption: '立體紙雕創客工坊書｜3D 列印龍門架・雷射切割卡榫・齒輪與摺紙機構',
    },
  };

  const META = SUBJECT_META[SUBJECT] || SUBJECT_META.bio;

  /* ---------- Lightweight Procedural Web Audio Paper Foley ---------- */
  let audioCtx = null;
  let lastFlap = 0;
  function unlockAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { audioCtx = new AC(); } catch {}
  }
  function playPaperFlap(up = true, size = 0.8) {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    if (now - lastFlap < 0.35) return;
    lastFlap = now;
    try {
      const sr = audioCtx.sampleRate;
      const dur = (up ? 0.14 : 0.17) + size * 0.06;
      const n = Math.floor(dur * sr);
      const buf = audioCtx.createBuffer(1, n, sr);
      const ch = buf.getChannelData(0);
      let s = (up ? 13579 : 24681) >>> 0;
      const rng = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const env = Math.sin(Math.min(1, t / 0.01) * Math.PI * 0.5) * Math.exp(-t * (up ? 11.5 : 9.5));
        lp += 0.16 * ((rng() * 2 - 1) - lp);
        const grain = (Math.abs(t - dur * 0.42) < 0.012 && rng() > 0.72) ? (rng() * 2 - 1) * 0.38 : 0;
        ch[i] = (lp * 0.9 + grain) * env;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = up ? 920 : 680;
      bp.Q.value = 0.75;
      const lp2 = audioCtx.createBiquadFilter();
      lp2.type = 'lowpass';
      lp2.frequency.value = up ? 1420 : 1080;
      const gain = audioCtx.createGain();
      gain.gain.value = up ? 0.22 : 0.14;
      src.connect(bp); bp.connect(lp2); lp2.connect(gain); gain.connect(audioCtx.destination);
      src.start(now);
    } catch {}
  }

  /* ---------- Subject-Specific Layered Cut-Paper SVG Pop-Up Cards ---------- */
  function buildDioramaSvg(subj) {
    // Common SVG defs: warm paper cast shadow + subtle cut-edge stroke
    const defs = `
      <defs>
        <filter id="pcShadow" x="-15%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="4" dy="5" stdDeviation="2.4" flood-color="#5a3a28" flood-opacity="0.32"/>
        </filter>
        <filter id="pcShadowSoft" x="-15%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="2" dy="3" stdDeviation="1.4" flood-color="#5a3a28" flood-opacity="0.38"/>
        </filter>
        <linearGradient id="pcSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${META.skyTop}"/>
          <stop offset="100%" stop-color="${META.skyBot}"/>
        </linearGradient>
      </defs>
    `;

    // Back scenic paper hills & clouds layer
    const backLayer = `
      <g class="pc-card-layer pc-layer-back" filter="url(#pcShadow)">
        <path d="M20 175 Q140 95 290 148 Q450 75 610 142 Q760 92 880 175 Z" fill="#dfd2b4" stroke="#5a3a28" stroke-width="2.2"/>
        <path d="M24 173 Q140 99 290 151 Q450 79 610 145 Q760 96 876 173" fill="none" stroke="#fbf6ea" stroke-width="2" opacity="0.72"/>
        <g transform="translate(120,38)" filter="url(#pcShadowSoft)">
          <path d="M0 24 Q8 4 28 8 Q44 -6 66 8 Q84 6 88 24 Z" fill="#f7eedc" stroke="#5a3a28" stroke-width="1.8"/>
        </g>
        <g transform="translate(690,28)" filter="url(#pcShadowSoft)">
          <path d="M0 22 Q10 3 28 7 Q46 -4 64 9 Q80 7 84 22 Z" fill="#f7eedc" stroke="#5a3a28" stroke-width="1.8"/>
        </g>
      </g>
    `;

    let midLayer = '';
    let heroLayer = '';
    let frontLayer = '';

    if (subj === 'bio') {
      midLayer = `
        <g class="pc-card-layer pc-layer-mid" filter="url(#pcShadow)">
          <!-- Cut-paper slotted tree left -->
          <g transform="translate(135,58)">
            <rect x="28" y="68" width="16" height="46" rx="2" fill="#8b6043" stroke="#5a3a28" stroke-width="2"/>
            <path d="M36 6 Q72 24 68 58 Q66 78 36 76 Q6 78 4 58 Q0 24 36 6 Z" fill="#6f9368" stroke="#5a3a28" stroke-width="2.2"/>
            <path d="M36 16 Q60 30 56 54 Q36 62 16 54 Q12 30 36 16 Z" fill="#8aae7c" stroke="#fbf6ea" stroke-width="1.4" opacity="0.85"/>
            <circle cx="24" cy="40" r="5" fill="#d9a441"/><circle cx="48" cy="48" r="4.5" fill="#c98374"/>
          </g>
          <!-- Cut-paper chloroplast leaf right -->
          <g transform="translate(655,62)">
            <path d="M8 92 Q12 22 68 12 Q102 42 84 96 Q44 106 8 92 Z" fill="#5d8a64" stroke="#5a3a28" stroke-width="2.2"/>
            <path d="M18 84 Q42 54 68 22" fill="none" stroke="#efe0c2" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse cx="44" cy="64" rx="14" ry="8" fill="#86ae79" stroke="#5a3a28" stroke-width="1.6"/>
            <ellipse cx="62" cy="48" rx="12" ry="7" fill="#9cbf8d" stroke="#5a3a28" stroke-width="1.6"/>
          </g>
        </g>
      `;
      heroLayer = `
        <g class="pc-card-layer pc-layer-hero" filter="url(#pcShadow)">
          <!-- Handcrafted Pop-Up Microscope Card -->
          <g transform="translate(310,34)">
            <rect x="22" y="128" width="112" height="16" rx="3" fill="#5a3a28" stroke="#3c2519" stroke-width="2"/>
            <path d="M104 128 C126 112 128 62 96 42 L84 52 C108 68 106 104 88 128 Z" fill="#d9a441" stroke="#5a3a28" stroke-width="2.2"/>
            <rect x="44" y="96" width="52" height="9" rx="2" fill="#efe0c2" stroke="#5a3a28" stroke-width="2"/>
            <g transform="rotate(-18 76 58)">
              <rect x="64" y="14" width="24" height="62" rx="3" fill="#f4ead6" stroke="#5a3a28" stroke-width="2.2"/>
              <rect x="61" y="8" width="30" height="11" rx="2" fill="#a4512f" stroke="#5a3a28" stroke-width="2"/>
              <rect x="68" y="76" width="16" height="12" rx="2" fill="#5e9c9a" stroke="#5a3a28" stroke-width="2"/>
            </g>
            <circle cx="102" cy="78" r="10" fill="#fbf6ea" stroke="#5a3a28" stroke-width="2.2"/>
            <circle cx="102" cy="78" r="4" fill="#a4512f"/>
          </g>
          <!-- Cut-Paper DNA Double Helix Tower -->
          <g transform="translate(490,42)">
            <path d="M18 134 C58 104 -2 74 38 44 C64 24 22 10 18 4" fill="none" stroke="#4f8c8a" stroke-width="7" stroke-linecap="round"/>
            <path d="M52 134 C12 104 72 74 32 44 C6 24 48 10 52 4" fill="none" stroke="#b9603f" stroke-width="7" stroke-linecap="round"/>
            <line x1="22" y1="114" x2="48" y2="114" stroke="#efe0c2" stroke-width="4" stroke-linecap="round"/>
            <line x1="20" y1="88" x2="50" y2="88" stroke="#d9a441" stroke-width="4" stroke-linecap="round"/>
            <line x1="22" y1="62" x2="48" y2="62" stroke="#efe0c2" stroke-width="4" stroke-linecap="round"/>
            <line x1="24" y1="36" x2="46" y2="36" stroke="#8e9a5b" stroke-width="4" stroke-linecap="round"/>
            <rect x="8" y="130" width="54" height="10" rx="2" fill="#d8c29a" stroke="#5a3a28" stroke-width="2"/>
          </g>
        </g>
      `;
      frontLayer = `
        <g class="pc-card-layer pc-layer-front" filter="url(#pcShadowSoft)">
          <path d="M68 184 Q88 152 108 184 Q124 162 142 184 Z" fill="#8fa874" stroke="#5a3a28" stroke-width="1.8"/>
          <path d="M746 184 Q766 150 788 184 Q808 160 826 184 Z" fill="#8fa874" stroke="#5a3a28" stroke-width="1.8"/>
          <!-- Paper butterfly cutout -->
          <g transform="translate(245,92) rotate(-12)">
            <ellipse cx="10" cy="10" rx="10" ry="7" fill="#d9a441" stroke="#5a3a28" stroke-width="1.6"/>
            <ellipse cx="26" cy="10" rx="10" ry="7" fill="#c98374" stroke="#5a3a28" stroke-width="1.6"/>
            <line x1="18" y1="4" x2="18" y2="18" stroke="#5a3a28" stroke-width="2.2" stroke-linecap="round"/>
          </g>
        </g>
      `;
    } else if (subj === 'phychem') {
      midLayer = `
        <g class="pc-card-layer pc-layer-mid" filter="url(#pcShadow)">
          <!-- Erlenmeyer Flask Cutout Left -->
          <g transform="translate(135,54)">
            <path d="M36 16 L54 16 L54 46 L78 106 Q82 118 68 118 L22 118 Q8 118 12 106 L36 46 Z" fill="#f4ead6" stroke="#5a3a28" stroke-width="2.2"/>
            <path d="M22 86 L68 86 L74 106 Q77 114 66 114 L24 114 Q13 114 16 106 Z" fill="#5e9c9a" stroke="#5a3a28" stroke-width="1.6"/>
            <circle cx="38" cy="100" r="4" fill="#fbf6ea"/><circle cx="52" cy="96" r="3" fill="#fbf6ea"/><circle cx="45" cy="72" r="4.5" fill="#d9a441" stroke="#5a3a28" stroke-width="1.4"/>
          </g>
          <!-- Paper Magnet & Coil Right -->
          <g transform="translate(665,64)">
            <path d="M18 18 L18 76 A32 32 0 0 0 82 76 L82 18 L64 18 L64 74 A14 14 0 0 1 36 74 L36 18 Z" fill="#b9603f" stroke="#5a3a28" stroke-width="2.2"/>
            <rect x="18" y="18" width="18" height="16" fill="#efe0c2" stroke="#5a3a28" stroke-width="1.8"/>
            <rect x="64" y="18" width="18" height="16" fill="#4f749c" stroke="#5a3a28" stroke-width="1.8"/>
          </g>
        </g>
      `;
      heroLayer = `
        <g class="pc-card-layer pc-layer-hero" filter="url(#pcShadow)">
          <!-- Cut-Paper Optical Prism & Paper Spectrum Ribbon -->
          <g transform="translate(300,36)">
            <polygon points="75,18 134,132 16,132" fill="#e6eff2" stroke="#5a3a28" stroke-width="2.4"/>
            <polygon points="75,26 122,126 75,126" fill="#cddfe5" opacity="0.8"/>
            <line x1="-22" y1="88" x2="46" y2="74" stroke="#fbf6ea" stroke-width="6" stroke-linecap="round"/>
            <path d="M104 72 L188 54" stroke="#c9614a" stroke-width="5" stroke-linecap="round"/>
            <path d="M106 78 L190 66" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>
            <path d="M108 84 L190 79" stroke="#6f9368" stroke-width="5" stroke-linecap="round"/>
            <path d="M110 90 L188 92" stroke="#4f8c8a" stroke-width="5" stroke-linecap="round"/>
          </g>
          <!-- Pop-Up Atom Model Card -->
          <g transform="translate(505,48)">
            <ellipse cx="52" cy="64" rx="46" ry="18" fill="none" stroke="#4f749c" stroke-width="4" transform="rotate(28 52 64)"/>
            <ellipse cx="52" cy="64" rx="46" ry="18" fill="none" stroke="#b9603f" stroke-width="4" transform="rotate(-28 52 64)"/>
            <circle cx="52" cy="64" r="14" fill="#d9a441" stroke="#5a3a28" stroke-width="2.2"/>
            <circle cx="90" cy="48" r="6" fill="#fbf6ea" stroke="#5a3a28" stroke-width="1.8"/>
            <circle cx="14" cy="80" r="6" fill="#fbf6ea" stroke="#5a3a28" stroke-width="1.8"/>
          </g>
        </g>
      `;
      frontLayer = `
        <g class="pc-card-layer pc-layer-front" filter="url(#pcShadowSoft)">
          <rect x="85" y="168" width="90" height="14" rx="2" fill="#d8c29a" stroke="#5a3a28" stroke-width="1.8"/>
          <rect x="725" y="168" width="90" height="14" rx="2" fill="#d8c29a" stroke="#5a3a28" stroke-width="1.8"/>
        </g>
      `;
    } else if (subj === 'earth') {
      midLayer = `
        <g class="pc-card-layer pc-layer-mid" filter="url(#pcShadow)">
          <!-- Cut-Paper Strata & Tectonic Volcano Left -->
          <g transform="translate(120,48)">
            <polygon points="62,24 118,126 6,126" fill="#8b6b56" stroke="#5a3a28" stroke-width="2.2"/>
            <path d="M46 54 L62 24 L78 54 Q62 46 46 54 Z" fill="#c9614a" stroke="#5a3a28" stroke-width="1.8"/>
            <circle cx="62" cy="10" r="10" fill="#efe0c2" stroke="#5a3a28" stroke-width="1.6"/>
            <circle cx="78" cy="2" r="7" fill="#f4ead6" stroke="#5a3a28" stroke-width="1.5"/>
          </g>
          <!-- Vintage Paper Compass Rose Right -->
          <g transform="translate(675,64)">
            <circle cx="48" cy="52" r="42" fill="#f4ead6" stroke="#5a3a28" stroke-width="2.2"/>
            <polygon points="48,14 57,52 48,44 39,52" fill="#a4512f" stroke="#5a3a28" stroke-width="1.5"/>
            <polygon points="48,90 57,52 48,60 39,52" fill="#5a3a28"/>
            <polygon points="86,52 48,61 56,52 48,43" fill="#5e9c9a"/>
            <polygon points="10,52 48,61 40,52 48,43" fill="#d9a441"/>
          </g>
        </g>
      `;
      heroLayer = `
        <g class="pc-card-layer pc-layer-hero" filter="url(#pcShadow)">
          <!-- Sun-Earth-Moon Layered Cutout Orrery -->
          <g transform="translate(310,36)">
            <ellipse cx="140" cy="78" rx="124" ry="42" fill="none" stroke="#5a3a28" stroke-width="2" stroke-dasharray="6 5"/>
            <circle cx="74" cy="74" r="32" fill="#e5a93c" stroke="#5a3a28" stroke-width="2.4"/>
            <circle cx="74" cy="74" r="22" fill="#f2c45a" opacity="0.85"/>
            <circle cx="192" cy="72" r="22" fill="#5e9c9a" stroke="#5a3a28" stroke-width="2.2"/>
            <path d="M182 62 Q194 58 202 68 Q196 80 184 78 Z" fill="#84a46e"/>
            <circle cx="238" cy="52" r="9" fill="#efe0c2" stroke="#5a3a28" stroke-width="1.8"/>
          </g>
        </g>
      `;
      frontLayer = `
        <g class="pc-card-layer pc-layer-front" filter="url(#pcShadowSoft)">
          <path d="M40 184 L165 162 L285 184 Z" fill="#c79e72" stroke="#5a3a28" stroke-width="1.8"/>
          <path d="M620 184 L745 160 L860 184 Z" fill="#b48a62" stroke="#5a3a28" stroke-width="1.8"/>
        </g>
      `;
    } else {
      // Maker: 3D Printer Gantry, Laser Gear, Truss Bridge & Paper Lamp
      midLayer = `
        <g class="pc-card-layer pc-layer-mid" filter="url(#pcShadow)">
          <!-- Cut-Paper Laser Truss Bridge Left -->
          <g transform="translate(105,82)">
            <rect x="6" y="76" width="144" height="12" rx="2" fill="#c9935b" stroke="#5a3a28" stroke-width="2"/>
            <polygon points="18,76 48,30 78,76 108,30 138,76" fill="none" stroke="#a4512f" stroke-width="6" stroke-linejoin="round"/>
            <line x1="48" y1="30" x2="108" y2="30" stroke="#5a3a28" stroke-width="4.5" stroke-linecap="round"/>
          </g>
          <!-- Accordion Origami Lamp Right -->
          <g transform="translate(675,54)">
            <rect x="20" y="106" width="60" height="12" rx="2" fill="#8b6043" stroke="#5a3a28" stroke-width="2"/>
            <polygon points="24,106 16,66 30,28 70,28 84,66 76,106" fill="#f7e3b2" stroke="#5a3a28" stroke-width="2.2"/>
            <polyline points="20,66 50,54 80,66" fill="none" stroke="#a4512f" stroke-width="2"/>
            <polyline points="24,86 50,74 76,86" fill="none" stroke="#a4512f" stroke-width="2"/>
            <rect x="26" y="18" width="48" height="10" rx="2" fill="#8b6043" stroke="#5a3a28" stroke-width="2"/>
          </g>
        </g>
      `;
      heroLayer = `
        <g class="pc-card-layer pc-layer-hero" filter="url(#pcShadow)">
          <!-- Handcrafted Pop-Up 3D Printer Frame -->
          <g transform="translate(310,32)">
            <rect x="14" y="128" width="136" height="16" rx="3" fill="#5a3a28" stroke="#3c2519" stroke-width="2"/>
            <rect x="22" y="22" width="14" height="108" fill="#d8c29a" stroke="#5a3a28" stroke-width="2.2"/>
            <rect x="128" y="22" width="14" height="108" fill="#d8c29a" stroke="#5a3a28" stroke-width="2.2"/>
            <rect x="20" y="18" width="124" height="14" rx="2" fill="#a4512f" stroke="#5a3a28" stroke-width="2.2"/>
            <rect x="34" y="54" width="96" height="9" fill="#5e9c9a" stroke="#5a3a28" stroke-width="1.8"/>
            <rect x="68" y="48" width="28" height="24" rx="3" fill="#f4ead6" stroke="#5a3a28" stroke-width="2"/>
            <polygon points="78,72 86,72 82,84" fill="#d9a441" stroke="#5a3a28" stroke-width="1.6"/>
            <rect x="54" y="92" width="56" height="36" rx="2" fill="#efe0c2" stroke="#5a3a28" stroke-width="2"/>
            <polygon points="82,96 98,122 66,122" fill="#6f9368" stroke="#5a3a28" stroke-width="1.8"/>
          </g>
          <!-- Cut-Paper Interlocking Gear Card -->
          <g transform="translate(505,58)">
            <circle cx="48" cy="56" r="36" fill="#d9a441" stroke="#5a3a28" stroke-width="2.4" stroke-dasharray="10 6"/>
            <circle cx="48" cy="56" r="27" fill="#e5ba62" stroke="#5a3a28" stroke-width="2"/>
            <circle cx="48" cy="56" r="11" fill="#efe0c2" stroke="#5a3a28" stroke-width="2"/>
          </g>
        </g>
      `;
      frontLayer = `
        <g class="pc-card-layer pc-layer-front" filter="url(#pcShadowSoft)">
          <rect x="75" y="168" width="110" height="14" rx="2" fill="#efe0c2" stroke="#5a3a28" stroke-width="1.8"/>
          <line x1="90" y1="168" x2="90" y2="176" stroke="#5a3a28" stroke-width="1.5"/>
          <line x1="110" y1="168" x2="110" y2="178" stroke="#5a3a28" stroke-width="1.5"/>
          <line x1="130" y1="168" x2="130" y2="176" stroke="#5a3a28" stroke-width="1.5"/>
          <line x1="150" y1="168" x2="150" y2="178" stroke="#5a3a28" stroke-width="1.5"/>
        </g>
      `;
    }


    // Handcrafted Origami Teacher Otter standing cutout guide on the diorama floor
    const otterGuide = `
      <g class="pc-card-layer pc-layer-hero" transform="translate(18,54) scale(0.56)" filter="url(#pcShadow)">
        <polygon points="154,218 208,196 198,236 150,240" fill="#8b5a40" stroke="#5a3a28" stroke-width="2.6" stroke-linejoin="round"/>
        <polygon points="74,150 120,138 166,150 184,244 120,254 56,244" fill="#2e8571" stroke="#5a3a28" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="74,150 100,192 56,244" fill="#46a38d" stroke="#5a3a28" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="166,150 184,244 140,192" fill="#216858" stroke="#5a3a28" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="100,150 120,144 140,150 144,228 120,242 96,228" fill="#f5e7cc" stroke="#5a3a28" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="120,156 104,149 107,164" fill="#c9614a" stroke="#5a3a28" stroke-width="2"/>
        <polygon points="120,156 136,149 133,164" fill="#a44834" stroke="#5a3a28" stroke-width="2"/>
        <polygon points="120,180 125,191 136,196 125,201 120,212 115,201 104,196 115,191" fill="#e5a93c" stroke="#5a3a28" stroke-width="2"/>
        <polygon points="62,84 44,72 48,54 66,48 82,56" fill="#8d5b40" stroke="#5a3a28" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="178,84 196,72 192,54 174,48 158,56" fill="#734731" stroke="#5a3a28" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="120,34 162,48 182,88 172,130 120,148 68,130 58,88 78,48" fill="#a87354" stroke="#5a3a28" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="120,34 78,48 120,76" fill="#c7926e" stroke="#5a3a28" stroke-width="2"/>
        <polygon points="120,34 162,48 120,76" fill="#b37c5a" stroke="#5a3a28" stroke-width="2"/>
        <polygon points="120,94 152,112 144,136 120,148 96,136 88,112" fill="#f5e7cc" stroke="#5a3a28" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="109,106 131,106 120,118" fill="#4a2c1d"/>
        <polyline points="108,128 120,134 132,128" fill="none" stroke="#5a3a28" stroke-width="3" stroke-linecap="round"/>
        <polygon points="75,85 88,76 106,78 112,92 103,104 83,104 74,94" fill="#fbf6ea" fill-opacity="0.52" stroke="#3a2820" stroke-width="3.6" stroke-linejoin="round"/>
        <polygon points="165,85 152,76 134,78 128,92 137,104 157,104 166,94" fill="#fbf6ea" fill-opacity="0.52" stroke="#3a2820" stroke-width="3.6" stroke-linejoin="round"/>
        <line x1="112" y1="88" x2="128" y2="88" stroke="#3a2820" stroke-width="3.6"/>
        <polygon points="94,85 100,91 94,97 88,91" fill="#321f17"/>
        <polygon points="146,85 152,91 146,97 140,91" fill="#321f17"/>
        <g transform="translate(18,176) rotate(-10)">
          <polygon points="4,22 46,22 39,34 11,34" fill="#efe0c2" stroke="#5a3a28" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="11,22 25,4 39,22" fill="#fbf6ea" stroke="#5a3a28" stroke-width="2.4" stroke-linejoin="round"/>
        </g>
      </g>
    `;

    return `
      <svg class="pc-diorama-svg" viewBox="0 0 900 205" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${defs}
        <rect width="900" height="205" fill="url(#pcSky)"/>
        <!-- Book center spine shadow -->
        <rect x="444" y="0" width="12" height="205" fill="#5a3a28" opacity="0.09"/>
        <line x1="450" y1="0" x2="450" y2="205" stroke="#fbf6ea" stroke-width="1.2" opacity="0.5"/>
        <!-- Printed ground page -->
        <rect x="0" y="162" width="900" height="43" fill="${META.ground}"/>
        <line x1="0" y1="162" x2="900" y2="162" stroke="#5a3a28" stroke-width="1.5" stroke-dasharray="7 6" opacity="0.4"/>
        ${backLayer}
        ${midLayer}
        ${heroLayer}
        ${frontLayer}
        ${otterGuide}
      </svg>
    `;
  }

  /* ---------- Scoped Handcrafted Paper UI CSS (paper-ui.md faithful) ---------- */
  function injectStyles() {
    if (document.getElementById('papercraft-hub-style')) return;
    const st = document.createElement('style');
    st.id = 'papercraft-hub-style';
    st.textContent = `
:root {
  --pc-paper-tile: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9 .62' numOctaves='2' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .24 0 0 0 0 .15 .32 0 0 0 -.14'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E");
  --pc-ink: #5a3a28;
  --pc-ink-soft: #77553f;
  --pc-page: #efe0c2;
  --pc-card: #f4ead6;
  --pc-core: #fbf6ea;
  --pc-edge: #d8c29a;
  --pc-accent: ${META.accent};
  --pc-accent-dark: ${META.accentDark};
  --pc-cut: inset 1px 1px 0 rgba(251,246,234,0.82), 0 0 0 1px rgba(74,44,34,0.74), 1px 1px 0 1px rgba(74,44,34,0.68);
  --pc-contact: 2px 3px 2px rgba(74,44,34,0.34);
  --pc-cast: 8px 11px 20px rgba(74,44,34,0.18);
  --pc-up: linear(0, .14, .44, .76, .98, 1.09, 1.11, 1.07, 1.02, .99, 1);
}

.pc-hub-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1.5px solid rgba(251, 191, 36, 0.55);
  background: linear-gradient(135deg, rgba(164,81,47,0.92), rgba(217,119,6,0.92));
  color: #fbf6ea;
  font-size: 0.84rem;
  font-weight: 800;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(164, 81, 47, 0.35);
  transition: transform .14s ease, box-shadow .14s ease;
}
.pc-hub-toggle:hover { transform: translateY(-1px); }

/* Pop-Up Book Diorama Stage (hidden in default dark mode, unfolds in Papercraft Mode!) */
#pc-popup-stage {
  display: none;
  position: relative;
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 6px 8px 7px 6px;
  background: var(--pc-paper-tile), var(--pc-card);
  box-shadow: var(--pc-cut), 2px 3px 0 var(--pc-edge), var(--pc-contact), var(--pc-cast);
  perspective: 1100px;
  overflow: hidden;
}
html[data-papercraft="1"] #pc-popup-stage { display: block; }

.pc-stage-viewport {
  position: relative;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: inset 0 0 0 2px rgba(90, 58, 40, 0.55), inset 0 0 28px rgba(90, 58, 40, 0.18);
  transform-style: preserve-3d;
  transition: transform 0.25s ease-out;
}
.pc-diorama-svg {
  display: block;
  width: 100%;
  height: clamp(148px, 20vw, 205px);
}
.pc-card-layer {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  transition: transform 0.95s var(--pc-up), opacity 0.25s ease;
}
.pc-layer-back { transition-delay: 0.02s; }
.pc-layer-mid { transition-delay: 0.11s; }
.pc-layer-hero { transition-delay: 0.20s; }
.pc-layer-front { transition-delay: 0.29s; }

#pc-popup-stage.pc-folded .pc-card-layer {
  transform: scaleY(0.05) skewX(-6deg);
  opacity: 0.55;
  transition: transform 0.55s cubic-bezier(.4, 0, .2, 1), opacity 0.35s ease;
}
.pc-stage-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px dashed rgba(90, 58, 40, 0.32);
  font-size: 0.84rem;
  color: var(--pc-ink);
}
.pc-stage-badge {
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--pc-accent);
  font-size: 0.76rem;
}
.pc-fold-btn {
  border: 0;
  border-radius: 3px 5px 4px 5px;
  padding: 5px 12px;
  background: var(--pc-paper-tile), var(--pc-core);
  color: var(--pc-ink);
  font: 700 0.8rem/1.2 inherit;
  cursor: pointer;
  box-shadow: var(--pc-cut), 1px 2px 0 var(--pc-edge), 2px 2px 2px rgba(74,44,34,0.3);
}
.pc-fold-btn:active { transform: translate(1px, 2px); box-shadow: var(--pc-cut); }

@media (prefers-reduced-motion: reduce) {
  .pc-card-layer, .pc-stage-viewport { transition: none !important; }
}

/* ---------- Full Handcrafted Cardstock UI Override (html[data-papercraft="1"]) ---------- */
html[data-papercraft="1"] body {
  background: var(--pc-paper-tile), var(--pc-page) !important;
  color: var(--pc-ink) !important;
  font-family: "LXGW WenKai TC", "Noto Serif TC", Georgia, "Microsoft JhengHei", serif !important;
}

html[data-papercraft="1"] .island-link {
  background: var(--pc-paper-tile), var(--pc-core) !important;
  color: var(--pc-ink) !important;
  border: 0 !important;
  border-radius: 3px 5px 4px 5px !important;
  box-shadow: var(--pc-cut), 1px 2px 0 var(--pc-edge), 2px 2px 2px rgba(74,44,34,0.28) !important;
}
html[data-papercraft="1"] .island-link.active,
html[data-papercraft="1"] .pc-hub-toggle {
  background: var(--pc-accent) !important;
  color: var(--pc-core) !important;
  border: 0 !important;
  border-radius: 3px 5px 4px 5px !important;
  box-shadow: var(--pc-cut), 1px 2px 0 var(--pc-accent-dark), 2px 3px 3px rgba(74,44,34,0.36) !important;
}

html[data-papercraft="1"] .hero,
html[data-papercraft="1"] .control-bar,
html[data-papercraft="1"] .filter-group-wrap,
html[data-papercraft="1"] .unit-card,
html[data-papercraft="1"] .card,
html[data-papercraft="1"] .feature-banner,
html[data-papercraft="1"] .comics-banner,
html[data-papercraft="1"] .history-banner,
html[data-papercraft="1"] .creative-card,
html[data-papercraft="1"] .modal-content,
html[data-papercraft="1"] .qr-modal-box,
html[data-papercraft="1"] footer {
  background: var(--pc-paper-tile), var(--pc-card) !important;
  color: var(--pc-ink) !important;
  border: 0 !important;
  border-radius: 4px 6px 5px 6px !important;
  box-shadow: var(--pc-cut), 1px 2px 0 var(--pc-edge), var(--pc-contact), var(--pc-cast) !important;
}

/* Keep nested inner boxes softer */
html[data-papercraft="1"] .hero-qr,
html[data-papercraft="1"] .role-switch,
html[data-papercraft="1"] .unit-meta,
html[data-papercraft="1"] .card-meta,
html[data-papercraft="1"] .unit-desc,
html[data-papercraft="1"] .status-box,
html[data-papercraft="1"] .cloud-bar,
html[data-papercraft="1"] [style*="background:rgba(15,23,42"],
html[data-papercraft="1"] [style*="background: rgba(15, 23, 42"],
html[data-papercraft="1"] [style*="background:linear-gradient(135deg,#0f172a"],
html[data-papercraft="1"] [style*="background: linear-gradient(135deg, rgba(15"] {
  background: var(--pc-paper-tile), var(--pc-core) !important;
  color: var(--pc-ink) !important;
  border: 1px solid rgba(90, 58, 40, 0.35) !important;
  box-shadow: var(--pc-contact) !important;
}

/* Text readability & WCAG contrast on warm cream cardstock */
html[data-papercraft="1"] h1,
html[data-papercraft="1"] h2,
html[data-papercraft="1"] h3,
html[data-papercraft="1"] h4,
html[data-papercraft="1"] strong,
html[data-papercraft="1"] .unit-title,
html[data-papercraft="1"] .card-title {
  color: var(--pc-ink) !important;
}
html[data-papercraft="1"] p,
html[data-papercraft="1"] li,
html[data-papercraft="1"] .muted,
html[data-papercraft="1"] .unit-sub,
html[data-papercraft="1"] .hero p,
html[data-papercraft="1"] .filter-label,
html[data-papercraft="1"] .cloud-pill,
html[data-papercraft="1"] small {
  color: var(--pc-ink-soft) !important;
}
html[data-papercraft="1"] .hero-tag,
html[data-papercraft="1"] .chapter-badge,
html[data-papercraft="1"] .unit-badge,
html[data-papercraft="1"] .badge {
  background: rgba(164, 81, 47, 0.12) !important;
  border: 1px solid rgba(90, 58, 40, 0.38) !important;
  color: var(--pc-accent-dark) !important;
}

/* Buttons & Filter Chips press physically like cardstock */
html[data-papercraft="1"] .filter-btn,
html[data-papercraft="1"] .role-btn,
html[data-papercraft="1"] .action-btn,
html[data-papercraft="1"] .btn,
html[data-papercraft="1"] .card a {
  background: var(--pc-paper-tile), var(--pc-core) !important;
  color: var(--pc-ink) !important;
  border: 0 !important;
  border-radius: 3px 4px 3px 5px !important;
  box-shadow: var(--pc-cut), 1px 2px 0 var(--pc-edge), 2px 2px 2px rgba(74,44,34,0.28) !important;
}
html[data-papercraft="1"] .filter-btn.active,
html[data-papercraft="1"] .role-btn.active-stu,
html[data-papercraft="1"] .role-btn.active-tch,
html[data-papercraft="1"] .btn-primary,
html[data-papercraft="1"] .action-btn.primary {
  background: var(--pc-accent) !important;
  color: var(--pc-core) !important;
  box-shadow: var(--pc-cut), 1px 2px 0 var(--pc-accent-dark), 2px 2px 2px rgba(74,44,34,0.36) !important;
}
html[data-papercraft="1"] button:active,
html[data-papercraft="1"] .card a:active {
  transform: translate(1px, 2px) !important;
  box-shadow: var(--pc-cut), 1px 1px 1px rgba(74,44,34,0.4) !important;
}
html[data-papercraft="1"] button:focus-visible,
html[data-papercraft="1"] a:focus-visible {
  outline: 2px dashed var(--pc-ink) !important;
  outline-offset: 3px !important;
}
html[data-papercraft="1"] input,
html[data-papercraft="1"] select {
  background: var(--pc-core) !important;
  color: var(--pc-ink) !important;
  border: 1.5px solid rgba(90, 58, 40, 0.45) !important;
  border-radius: 4px !important;
}
html[data-papercraft="1"] footer a { color: var(--pc-accent) !important; font-weight: 700; }
`;
    document.head.appendChild(st);
  }

  function mount() {
    injectStyles();
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });

    // 1. Mount interactive Pop-Up Book Diorama Stage right before .hero
    const hero = document.querySelector('.hero');
    let stage = document.getElementById('pc-popup-stage');
    if (hero && !stage) {
      stage = document.createElement('section');
      stage.id = 'pc-popup-stage';
      stage.className = 'pc-folded';
      stage.setAttribute('aria-label', '立體紙雕書互動舞台');
      stage.innerHTML = `
        <div class="pc-stage-viewport">${buildDioramaSvg(SUBJECT)}</div>
        <div class="pc-stage-bar">
          <div>
            <div class="pc-stage-badge">${META.badge}</div>
            <div>${META.caption}</div>
          </div>
          <button type="button" class="pc-fold-btn" id="pcFoldReplayBtn">📖 摺起 / 展開立體書</button>
        </div>
      `;
      hero.parentNode.insertBefore(stage, hero);

      // Gentle mouse parallax tilt on desktop (honors prefers-reduced-motion)
      const vp = stage.querySelector('.pc-stage-viewport');
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (vp && !reduced) {
        stage.addEventListener('pointermove', (e) => {
          const r = stage.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
          const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
          vp.style.transform = `rotateY(${(nx * 3.5).toFixed(2)}deg) rotateX(${(-ny * 2.5).toFixed(2)}deg)`;
        });
        stage.addEventListener('pointerleave', () => { vp.style.transform = ''; });
      }

      const foldBtn = stage.querySelector('#pcFoldReplayBtn');
      if (foldBtn) {
        foldBtn.addEventListener('click', () => {
          unlockAudio();
          const willFold = !stage.classList.contains('pc-folded');
          stage.classList.toggle('pc-folded', willFold);
          playPaperFlap(!willFold, 0.88);
          if (willFold) {
            setTimeout(() => {
              if (document.documentElement.dataset.papercraft === '1') {
                stage.classList.remove('pc-folded');
                playPaperFlap(true, 0.92);
              }
            }, 680);
          }
        });
      }
    }

    // 2. Mount toggle button into .island-nav
    const nav = document.querySelector('.island-nav');
    let btn = document.getElementById('pcHubToggleBtn');
    if (nav && !btn) {
      btn = document.createElement('button');
      btn.id = 'pcHubToggleBtn';
      btn.type = 'button';
      btn.className = 'pc-hub-toggle';
      btn.textContent = '📖 紙雕立體書模式';
      btn.title = '在原本科技深色主題與手做立體紙雕書風格之間自由切換';
      nav.appendChild(btn);
    }

    let isPaper = false;
    function setMode(on, playSfx) {
      isPaper = !!on;
      document.documentElement.dataset.papercraft = isPaper ? '1' : '0';
      try { localStorage.setItem(STORAGE_KEY, isPaper ? '1' : '0'); } catch {}
      if (btn) {
        btn.textContent = isPaper ? '🌌 切回深色科技風' : '📖 紙雕立體書模式';
        btn.setAttribute('aria-pressed', isPaper ? 'true' : 'false');
      }
      if (stage) {
        if (isPaper) {
          stage.classList.add('pc-folded');
          requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('pc-folded')));
        } else {
          stage.classList.add('pc-folded');
        }
      }
      if (playSfx) playPaperFlap(isPaper, 0.85);
    }

    if (btn) {
      btn.addEventListener('click', () => {
        unlockAudio();
        setMode(!isPaper, true);
      });
    }

    // Restore preference or honor ?style=papercraft (default preserves original dark theme!)
    const sp = new URLSearchParams(location.search);
    const urlMode = sp.get('style');
    let saved = false;
    try { saved = localStorage.getItem(STORAGE_KEY) === '1'; } catch {}
    if (urlMode === 'papercraft' || (urlMode !== 'dark' && saved)) {
      setMode(true, false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
