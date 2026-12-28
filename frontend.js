// Aincrad: Cardinal System v4.0.0 — Full 1:1 SAO Cascading Menu & TideTheme Edition
// Zero raw HTML injection, DOMPurify-safe programmatic DOM/SVG, Dual Dark/Light, Desktop + Android Mobile.

const STORAGE_KEY = 'ac_cardinal_v4_prefs';
const BOOKMARKS_KEY = 'ac_cardinal_v4_bookmarks';
const TOUR_KEY = 'ac_cardinal_v4_tour_done';

const SVG_NS = 'http://www.w3.org/2000/svg';

const DEFAULT_PREFS = {
  polarity: 'auto',          // 'auto' | 'dark' | 'light'
  mood: 'obsidian',          // 'obsidian' | 'noon' | 'dusk' | 'lowglare'
  scene: 'city',             // 'hall' | 'city' | 'port' | 'gate' | 'rain' | 'off'
  particles: 'shards',       // 'shards' | 'petals' | 'rain' | 'stars' | 'off'
  particleDensity: 1.0,      // 0.3 .. 1.6
  parallax: true,
  auraTint: true,
  diveOnBoot: true,
  arriveOnSwitch: true,
  hudSidebars: true,
  leftFolded: false,
  rightFolded: false,
  arcDial: true,
  quickChain: true,
  glassTier: 'blur',         // 'blur' | 'solid'
  blurPx: 14,                // 0 .. 20
  glassOpacity: 0.78,        // 0.45 .. 0.96
  portraitMode: 'full',      // 'full' | 'compact' | 'banner' | 'prose'
  portraitHeight: 240,       // 140 .. 360
  chatWidth: 880,            // 620 .. 1280
  fontSize: 15,              // 13 .. 20
  lineHeight: 1.65,          // 1.35 .. 2.0
  focusMode: false,
  cursor: true,
  favicon: 'auto',           // 'auto' | 'night' | 'day' | 'dusk' | 'neon'
  sound: true,
  soundVolume: 0.45,         // 0.05 .. 1.0
  ambientBed: false,
  haptics: true,
  batterySaver: false,
  reducedMotion: false,
  twoFingerGesture: true,
  orbSide: 'left'            // 'left' | 'right'
};

const MOOD_PRESETS = {
  obsidian: { label: 'Floor 22 Night', polarity: 'dark',  amber: '#F2A922', cyan: '#7FD3DD', bgTint: 'rgba(12, 16, 23, 0.78)' },
  noon:     { label: 'Aincrad Noon',   polarity: 'light', amber: '#EAA62B', cyan: '#04789F', bgTint: 'rgba(244, 247, 250, 0.80)' },
  dusk:     { label: 'Golden Dusk',    polarity: 'dark',  amber: '#F59E0B', cyan: '#FBBF24', bgTint: 'rgba(24, 17, 14, 0.78)' },
  lowglare: { label: 'Low-Glare Ink',  polarity: 'dark',  amber: '#D99B38', cyan: '#6BA3B5', bgTint: 'rgba(14, 15, 18, 0.88)' }
};

const SCENES = {
  hall: { name: 'Observatory',   sub: '观测厅', lum: 0.41, darkTop: '#080c12', darkBot: '#152030', lightTop: '#dbe8f4', lightBot: '#eef4f8', accent: '#7fd3dd' },
  city: { name: 'Floating City', sub: '雾城',   lum: 0.51, darkTop: '#0a0e16', darkBot: '#1b2738', lightTop: '#d7e6f2', lightBot: '#f1f5f9', accent: '#f2a922' },
  port: { name: 'Skyport',       sub: '空港',   lum: 0.47, darkTop: '#09101a', darkBot: '#1d2d44', lightTop: '#cfe3f5', lightBot: '#edf2f7', accent: '#60a5fa' },
  gate: { name: 'Ring Gate',     sub: '圆门',   lum: 0.45, darkTop: '#100c12', darkBot: '#241b2e', lightTop: '#e6e0f0', lightBot: '#f5f2fa', accent: '#f0b964' },
  rain: { name: 'Rain Arcade',   sub: '雨廊',   lum: 0.43, darkTop: '#070b10', darkBot: '#131d26', lightTop: '#cfdce5', lightBot: '#e4ecf0', accent: '#5eead4' },
  off:  { name: 'Off (Native)',  sub: '关闭',   lum: 0.50, darkTop: 'transparent', darkBot: 'transparent', lightTop: 'transparent', lightBot: 'transparent', accent: '#eaa62b' }
};

// Crisp 24x24 monochrome SVG icon paths
const ICONS = {
  dive:      ['M12 2v4', 'M12 18v4', 'M4.93 4.93l2.83 2.83', 'M16.24 16.24l2.83 2.83', 'M2 12h4', 'M18 12h4', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
  world:     ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'],
  chronicle: ['M12 2l7 4v12l-7 4-7-4V6l7-4z', 'M5 6l7 4 7-4', 'M12 10v12'],
  intel:     ['M3 12h4l3-8 4 16 3-8h4'],
  media:     ['M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', 'M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M21 15l-5-5L5 19'],
  audio:     ['M11 5L6 9H2v6h4l5 4V5z', 'M15.54 8.46a5 5 0 0 1 0 7.07', 'M19.07 4.93a10 10 0 0 1 0 14.14'],
  studio:    ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M2 14h4', 'M10 8h4', 'M18 16h4'],
  search:    ['M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M21 21l-4.35-4.35'],
  bookmark:  ['M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z'],
  refresh:   ['M21 12a9 9 0 1 1-2.64-6.36', 'M21 3v6h-6'],
  play:      ['M6 4l14 8-14 8V4z'],
  chevronR:  ['M9 6l6 6-6 6'],
  chevronL:  ['M15 6l-6 6 6 6'],
  down:      ['M6 9l6 6 6-6'],
  layers:    ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
  eye:       ['M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  sparkles:  ['M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z'],
  reset:     ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  confirmO:  ['M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z'],
  cancelX:   ['M7 7l10 10', 'M17 7L7 17'],
  compass:   ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z'],
  sliders:   ['M3 7h18', 'M3 17h18', 'M8 7a2 2 0 1 0 0 .01', 'M16 17a2 2 0 1 0 0 .01']
};

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = String(v);
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'dataset' && typeof v === 'object') {
        for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = String(dv);
      } else {
        node.setAttribute(k, v === true ? '' : String(v));
      }
    }
  }
  if (children) {
    const arr = Array.isArray(children) ? children : [children];
    for (const c of arr) {
      if (c == null || c === false) continue;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
  }
  return node;
}

function svgIcon(name, size) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size || 20));
  svg.setAttribute('height', String(size || 20));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const paths = ICONS[name] || ICONS.sparkles;
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

function niceNum(n) {
  const v = Number(n) || 0;
  if (v >= 1000000) return (v / 1000000).toFixed(1) + 'M';
  if (v >= 1000) return (v / 1000).toFixed(1) + 'k';
  return String(Math.round(v));
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// ============================================================================
// 16-CUE PROCEDURAL WEB AUDIO SYNTHESIZER + HAPTICS + 20S IDLE AUTO-SUSPEND
// ============================================================================
class CardinalAudio {
  constructor(getPrefs) {
    this.getPrefs = getPrefs;
    this.ctx = null;
    this.idleTimer = null;
    this.bedNodes = null;
    this.unlocked = false;
  }

  ensureCtx() {
    const p = this.getPrefs();
    if (!p.sound) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    this.bumpIdle();
    return this.ctx;
  }

  bumpIdle() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      if (this.ctx && !this.bedNodes && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }, 20000);
  }

  haptic(ms) {
    const p = this.getPrefs();
    if (!p.haptics) return;
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 7);
    } catch (_) {}
  }

  tone(freq, endFreq, dur, type, gainMul, delay) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const p = this.getPrefs();
    const vol = clamp(p.soundVolume, 0.05, 1) * (gainMul || 0.16);
    const now = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + Math.min(0.015, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  play(cue, arg) {
    const p = this.getPrefs();
    if (!p.sound) return;
    switch (cue) {
      case 'open':
        this.tone(784, 1175, 0.14, 'triangle', 0.14, 0);
        this.tone(1568, 1760, 0.18, 'sine', 0.08, 0.03);
        this.haptic(7);
        break;
      case 'close':
        this.tone(620, 340, 0.11, 'sine', 0.12, 0);
        this.haptic(5);
        break;
      case 'window':
        this.tone(660, 990, 0.10, 'triangle', 0.12, 0);
        this.tone(1320, 1320, 0.12, 'sine', 0.06, 0.02);
        this.haptic(6);
        break;
      case 'shut':
        this.tone(520, 260, 0.12, 'triangle', 0.11, 0);
        break;
      case 'gather':
        this.tone(440, 880, 0.22, 'sine', 0.11, 0);
        this.tone(660, 1320, 0.24, 'triangle', 0.08, 0.04);
        break;
      case 'warp':
        this.tone(240, 1280, 0.36, 'sawtooth', 0.06, 0);
        this.tone(520, 1760, 0.34, 'sine', 0.10, 0.05);
        this.haptic(12);
        break;
      case 'dive':
        this.tone(330, 660, 0.35, 'sine', 0.12, 0);
        this.tone(495, 990, 0.42, 'triangle', 0.09, 0.06);
        this.tone(990, 1980, 0.50, 'sine', 0.07, 0.12);
        this.haptic(14);
        break;
      case 'sense': {
        const idx = clamp(Number(arg) || 1, 1, 5);
        const base = 440 + idx * 125;
        this.tone(base, base * 1.25, 0.14, 'triangle', 0.12, 0);
        this.tone(base * 2, base * 2, 0.18, 'sine', 0.05, 0.02);
        this.haptic(5);
        break;
      }
      case 'step': {
        const ratio = clamp(Number(arg) || 0.5, 0, 1);
        const f = 900 + ratio * 700;
        this.tone(f, f * 1.08, 0.032, 'triangle', 0.06, 0);
        this.haptic(4);
        break;
      }
      case 'move':
        this.tone(2100, 1900, 0.022, 'triangle', 0.035, 0);
        break;
      case 'pick':
        this.tone(880, 1320, 0.09, 'sine', 0.12, 0);
        this.haptic(6);
        break;
      case 'on':
        this.tone(680, 1020, 0.08, 'sine', 0.11, 0);
        this.haptic(6);
        break;
      case 'off':
        this.tone(540, 380, 0.08, 'sine', 0.10, 0);
        this.haptic(4);
        break;
      case 'bad':
        this.tone(260, 190, 0.16, 'sawtooth', 0.08, 0);
        this.tone(220, 160, 0.18, 'sine', 0.08, 0.06);
        this.haptic(15);
        break;
      default:
        this.tone(880, 1100, 0.07, 'sine', 0.09, 0);
    }
  }

  setAmbientBed(enabled) {
    if (!enabled) {
      if (this.bedNodes) {
        try { this.bedNodes.src.stop(); } catch (_) {}
        try { this.bedNodes.gain.disconnect(); } catch (_) {}
        this.bedNodes = null;
      }
      return;
    }
    const ctx = this.ensureCtx();
    if (!ctx || this.bedNodes) return;
    try {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2) * 0.18;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      const gain = ctx.createGain();
      gain.gain.value = clamp(this.getPrefs().soundVolume, 0.05, 1) * 0.14;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      this.bedNodes = { src, filter, gain };
    } catch (_) {}
  }

  destroy() {
    this.setAmbientBed(false);
    if (this.idleTimer) clearTimeout(this.idleTimer);
    if (this.ctx) {
      try { this.ctx.close(); } catch (_) {}
      this.ctx = null;
    }
  }
}

// ============================================================================
// MAIN EXTENSION CONTROLLER
// ============================================================================
export async function setup(ctx) {
  const cleanups = [];
  const state = {
    prefs: loadLocalPrefs(),
    bookmarks: loadLocalBookmarks(),
    isMobile: window.innerWidth <= 640,
    isNarrow: window.innerWidth < 1200,
    effectiveMode: 'dark',
    generating: false,
    genStartMs: 0,
    genCharCount: 0,
    chatId: null,
    characterName: 'Aincrad',
    floors: [],
    intel: null,
    menuOpen: false,
    activeL1: null,
    activeL2: null,
    deckFace: 0,             // -1 chronicle, 0 chat, +1 intel
    dialAngle: 0,
    dialVel: 0,
    lastNotch: 0,
    hoveredFloor: -1,
    slowMode: false,
    mouseX: 0.5,
    mouseY: 0.5,
    gyroX: 0,
    gyroY: 0,
    shards: [],
    particles: [],
    lastActivityMs: Date.now(),
    pendingRpc: new Map(),
    rpcSeq: 1,
    origTitle: document.title,
    origFaviconHref: null,
    wakeLock: null,
    closeWatcher: null,
    lastChatSignature: ''
  };

  const audio = new CardinalAudio(() => state.prefs);
  cleanups.push(() => audio.destroy());

  function loadLocalPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign({}, DEFAULT_PREFS, JSON.parse(raw));
    } catch (_) {}
    return Object.assign({}, DEFAULT_PREFS);
  }

  function savePrefs() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prefs)); } catch (_) {}
    sendRpc('ac:save-prefs', { prefs: state.prefs, bookmarks: state.bookmarks }).catch(() => {});
  }

  function loadLocalBookmarks() {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (_) {}
    return [];
  }

  function saveBookmarks() {
    try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(state.bookmarks)); } catch (_) {}
    sendRpc('ac:save-prefs', { prefs: state.prefs, bookmarks: state.bookmarks }).catch(() => {});
  }

  // Backend RPC bridge (gracefully degrades if backend not attached)
  function sendRpc(type, payload) {
    return new Promise((resolve) => {
      if (!ctx || typeof ctx.sendToBackend !== 'function') {
        resolve(null);
        return;
      }
      const reqId = 'ac_' + (state.rpcSeq++);
      const timer = setTimeout(() => {
        state.pendingRpc.delete(reqId);
        resolve(null);
      }, 2800);
      state.pendingRpc.set(reqId, (data) => {
        clearTimeout(timer);
        resolve(data);
      });
      try {
        ctx.sendToBackend({ type, reqId, payload });
      } catch (_) {
        clearTimeout(timer);
        state.pendingRpc.delete(reqId);
        resolve(null);
      }
    });
  }

  if (ctx && typeof ctx.onBackendMessage === 'function') {
    const u = ctx.onBackendMessage((msg) => {
      if (!msg || typeof msg !== 'object' || !msg.reqId) return;
      const fn = state.pendingRpc.get(msg.reqId);
      if (fn) {
        state.pendingRpc.delete(msg.reqId);
        fn(msg.data);
      }
    });
    if (typeof u === 'function') cleanups.push(u);
  }

  // Hydrate prefs from backend userStorage if present
  sendRpc('ac:load-prefs', {}).then((res) => {
    if (res && res.ok && res.data) {
      if (res.data.prefs) {
        state.prefs = Object.assign({}, DEFAULT_PREFS, res.data.prefs);
        applyAllVisualPrefs();
      }
      if (Array.isArray(res.data.bookmarks) && res.data.bookmarks.length > state.bookmarks.length) {
        state.bookmarks = res.data.bookmarks;
        renderChroniclePanel();
      }
    }
  });

  // ============================================================================
  // STYLESHEET INJECTION (DUAL-MODE DARK & LIGHT + AUTHENTIC SAO GEOMETRY)
  // ============================================================================
  const CSS = `
    :root, [data-ac-mode="light"] {
      --ac-amber: #EAA62B;
      --ac-amber-bright: #F2A922;
      --ac-amber-glow: rgba(234, 166, 43, 0.42);
      --ac-cyan: #04789F;
      --ac-confirm: #2F79D4;
      --ac-cancel: #CB3749;
      --ac-orb-outer: rgba(255, 255, 255, 0.82);
      --ac-orb-inner: rgba(242, 246, 250, 0.78);
      --ac-orb-icon: #2B333E;
      --ac-panel-bg: rgba(244, 247, 251, 0.78);
      --ac-panel-solid: rgba(244, 247, 251, 0.96);
      --ac-row-bg: rgba(255, 255, 255, 0.78);
      --ac-row-border: rgba(255, 255, 255, 0.88);
      --ac-hairline: rgba(43, 51, 62, 0.14);
      --ac-text: #1B2430;
      --ac-text-muted: #556170;
      --ac-spine: rgba(255, 255, 255, 0.95);
      --ac-badge-bg: rgba(36, 46, 58, 0.88);
      --ac-badge-fg: #FFFFFF;
      --ac-shadow: 0 10px 28px rgba(15, 23, 42, 0.16);
      --ac-modal-band: rgba(248, 250, 252, 0.92);
      --ac-modal-mid: rgba(226, 232, 240, 0.86);
      --ac-modal-inset: inset 0 0 18px rgba(100, 116, 139, 0.24);
      --ac-blur: 14px;
      --ac-opacity: 0.78;
      --ac-aura: rgba(234, 166, 43, 0.18);
      --ac-ease: cubic-bezier(0.22, 1, 0.36, 1);
    }

    [data-ac-mode="dark"] {
      --ac-amber: #F2A922;
      --ac-amber-bright: #FFB838;
      --ac-amber-glow: rgba(242, 169, 34, 0.48);
      --ac-cyan: #7FD3DD;
      --ac-confirm: #3B8EF0;
      --ac-cancel: #E04659;
      --ac-orb-outer: rgba(220, 230, 244, 0.38);
      --ac-orb-inner: rgba(20, 26, 36, 0.76);
      --ac-orb-icon: #EBF1F8;
      --ac-panel-bg: rgba(14, 19, 27, 0.78);
      --ac-panel-solid: rgba(16, 21, 30, 0.96);
      --ac-row-bg: rgba(25, 33, 45, 0.74);
      --ac-row-border: rgba(255, 255, 255, 0.16);
      --ac-hairline: rgba(255, 255, 255, 0.12);
      --ac-text: #F0EDE4;
      --ac-text-muted: #98A4B5;
      --ac-spine: rgba(224, 232, 244, 0.62);
      --ac-badge-bg: rgba(255, 255, 255, 0.14);
      --ac-badge-fg: #F8FAFC;
      --ac-shadow: 0 14px 36px rgba(0, 0, 0, 0.52);
      --ac-modal-band: rgba(22, 29, 40, 0.92);
      --ac-modal-mid: rgba(11, 15, 22, 0.88);
      --ac-modal-inset: inset 0 0 22px rgba(0, 0, 0, 0.58);
    }

    /* Prevent Android pull-to-refresh conflict during 2-finger SAO swipe */
    html, body { overscroll-behavior-y: contain; }

    /* Shared World & FX Canvas Layer */
    #ac-world-canvas {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
      opacity: 0.85;
      transition: opacity 280ms ease;
    }

    /* Custom Faceted Crystal Cursor (fine pointer desktop only) */
    @media (hover: hover) and (pointer: fine) {
      html.ac-cursor-on, html.ac-cursor-on * {
        cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpolygon points='3,2 19,11 11,13 9,21' fill='%23ffffff' fill-opacity='0.92' stroke='%23EAA62B' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E") 3 2, auto !important;
      }
    }

    /* Live Typography & Portrait Layout Controls */
    html.ac-studio-active [data-lumiverse-surface="chat-column"] {
      max-width: var(--ac-chat-width, 880px) !important;
    }
    html.ac-studio-active [data-component="MessageContent"] [class*="_prose_"] {
      font-size: var(--ac-font-size, 15px) !important;
      line-height: var(--ac-line-height, 1.65) !important;
    }
    html.ac-portrait-compact [data-component="MinimalMessage"] [class*="_avatar_"] {
      width: 56px !important;
      height: 56px !important;
      max-height: 56px !important;
    }
    html.ac-portrait-banner [data-component="MinimalMessage"] [class*="_avatar_"] {
      width: 100% !important;
      height: 175px !important;
      border-radius: 10px !important;
      object-fit: cover !important;
    }
    html.ac-portrait-prose [data-component="MinimalMessage"] [class*="_avatar_"],
    html.ac-portrait-prose [data-component="MinimalMessage"] [class*="_avatarFallback_"] {
      display: none !important;
    }
    html.ac-focus-mode [data-component="LandingPageHeader"],
    html.ac-focus-mode .ac-hud-panel,
    html.ac-focus-mode #ac-arc-dial {
      opacity: 0 !important;
      pointer-events: none !important;
    }

    /* Arrival sweep glow on new messages */
    @keyframes ac-msg-sweep {
      0% { box-shadow: inset 0 0 0 1px var(--ac-amber-glow), 0 0 18px var(--ac-amber-glow); }
      100% { box-shadow: none; }
    }
    .ac-new {
      animation: ac-msg-sweep 1.2s var(--ac-ease) both;
    }

    /* ========================================================================
       AUTHENTIC 3-LEVEL SAO CASCADING MENU
       ======================================================================== */
    #ac-sao-root {
      position: fixed;
      inset: 0;
      z-index: 9500;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding: 16px;
      font-family: "Inter", system-ui, -apple-system, sans-serif;
    }
    #ac-sao-root.is-right { justify-content: flex-end; }
    #ac-sao-root.is-open { pointer-events: auto; }

    .ac-sao-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(6, 10, 16, 0.24);
      opacity: 0;
      transition: opacity 180ms ease;
      pointer-events: none;
    }
    #ac-sao-root.is-open .ac-sao-backdrop {
      opacity: 1;
      pointer-events: auto;
    }

    .ac-sao-stage {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      max-height: calc(100vh - 36px);
      opacity: 0;
      transform: translateY(-14px);
      transition: opacity 160ms var(--ac-ease), transform 180ms var(--ac-ease);
      pointer-events: none;
    }
    #ac-sao-root.is-open .ac-sao-stage {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .ac-orb-rail {
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex-shrink: 0;
    }
    .ac-orb-rail.has-active .ac-orb:not(.is-active) {
      opacity: 0.56;
    }

    .ac-orb {
      position: relative;
      width: 52px;
      height: 52px;
      padding: 0;
      border-radius: 50%;
      border: 1.5px solid var(--ac-orb-outer);
      background: transparent;
      display: grid;
      place-items: center;
      cursor: pointer;
      color: var(--ac-orb-icon);
      box-shadow: var(--ac-shadow);
      transition: border-color 140ms var(--ac-ease), box-shadow 140ms var(--ac-ease), transform 110ms var(--ac-ease), opacity 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }
    .ac-orb::before {
      content: "";
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--ac-orb-inner);
      border: 1px solid var(--ac-row-border);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
      transition: background-color 140ms var(--ac-ease), border-color 140ms var(--ac-ease);
    }
    .ac-orb svg {
      position: absolute;
      width: 20px;
      height: 20px;
      pointer-events: none;
    }
    .ac-orb:hover, .ac-orb.is-active {
      border-color: var(--ac-amber);
      box-shadow: 0 0 18px var(--ac-amber-glow), var(--ac-shadow);
      color: #FFFFFF;
      opacity: 1 !important;
    }
    .ac-orb:hover::before, .ac-orb.is-active::before {
      background: var(--ac-amber);
      border-color: rgba(255, 255, 255, 0.45);
    }
    .ac-orb:active { transform: scale(0.94); }

    .ac-orb-tip {
      position: absolute;
      left: 60px;
      white-space: nowrap;
      padding: 4px 9px;
      border-radius: 3px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      background: var(--ac-panel-solid);
      color: var(--ac-text);
      border: 1px solid var(--ac-row-border);
      opacity: 0;
      pointer-events: none;
      transform: translateX(-4px);
      transition: opacity 120ms ease, transform 120ms ease;
    }
    .ac-orb-rail:not(.has-active) .ac-orb:hover .ac-orb-tip {
      opacity: 1;
      transform: translateX(0);
    }

    /* Level-2 & Level-3 Cascading Panels with Triangle Bridge & Fading Spine */
    .ac-cascade-col {
      position: relative;
      margin-left: 14px;
      padding: 4px 0 4px 14px;
      display: none;
      max-height: calc(100vh - 48px);
    }
    .ac-cascade-col.is-open { display: block; }

    .ac-cascade-col::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 1px;
      background: linear-gradient(to bottom, transparent, var(--ac-spine) 16%, var(--ac-spine) 84%, transparent);
      pointer-events: none;
    }
    .ac-cascade-col::after {
      content: "";
      position: absolute;
      left: -10px;
      top: var(--ac-anchor-y, 50%);
      transform: translateY(-50%);
      width: 0;
      height: 0;
      border-right: 10px solid var(--ac-spine);
      border-top: 6px solid transparent;
      border-bottom: 6px solid transparent;
      pointer-events: none;
    }
    .ac-hover-bridge {
      position: absolute;
      left: -18px;
      top: 0;
      bottom: 0;
      width: 20px;
    }

    .ac-panel-surface {
      background: var(--ac-panel-solid);
      border: 1px solid var(--ac-row-border);
      border-radius: 4px;
      box-shadow: var(--ac-shadow);
      padding: 6px;
      min-width: 214px;
      max-height: calc(100vh - 64px);
      overflow-y: auto;
    }
    html.ac-glass-blur .ac-panel-surface,
    html.ac-glass-blur .ac-hud-win,
    html.ac-glass-blur .ac-modal,
    html.ac-glass-blur .ac-find-box {
      background: var(--ac-panel-bg);
      -webkit-backdrop-filter: blur(var(--ac-blur)) saturate(140%);
      backdrop-filter: blur(var(--ac-blur)) saturate(140%);
    }

    .ac-l3-surface {
      min-width: 268px;
      max-width: 316px;
      padding: 10px 12px;
    }

    .ac-col-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 4px 6px 8px;
      margin-bottom: 6px;
      border-bottom: 1px solid var(--ac-hairline);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--ac-amber);
    }

    .ac-back-btn {
      display: none;
      align-items: center;
      gap: 4px;
      background: transparent;
      border: 1px solid var(--ac-hairline);
      border-radius: 3px;
      color: var(--ac-text);
      font-size: 11px;
      font-weight: 600;
      padding: 3px 7px;
      cursor: pointer;
    }

    @keyframes ac-cascade-in {
      from { opacity: 0; transform: translateX(-10px); }
      to   { opacity: 1; transform: translateX(0); }
    }

    .ac-sao-row {
      width: 100%;
      min-height: 42px;
      padding: 6px 10px;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--ac-row-bg);
      border: 1px solid var(--ac-row-border);
      border-radius: 3px;
      color: var(--ac-text);
      font-size: 13px;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
      transition: background-color 110ms var(--ac-ease), color 110ms var(--ac-ease), transform 110ms var(--ac-ease);
      animation: ac-cascade-in 175ms var(--ac-ease) both;
      animation-delay: calc(var(--i, 0) * 26ms);
    }
    .ac-sao-row:last-child { margin-bottom: 0; }
    .ac-row-badge {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--ac-badge-bg);
      color: var(--ac-badge-fg);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .ac-row-badge svg { width: 14px; height: 14px; }
    .ac-row-meta {
      margin-left: auto;
      font-size: 11px;
      font-weight: 500;
      color: var(--ac-text-muted);
    }
    .ac-sao-row:hover, .ac-sao-row.is-active {
      background: var(--ac-amber);
      border-color: rgba(255, 255, 255, 0.35);
      color: #FFFFFF;
    }
    .ac-sao-row:hover .ac-row-badge, .ac-sao-row.is-active .ac-row-badge {
      background: #FFFFFF;
      color: var(--ac-amber);
    }
    .ac-sao-row:hover .ac-row-meta, .ac-sao-row.is-active .ac-row-meta {
      color: rgba(255, 255, 255, 0.92);
    }

    /* Level-3 Controls */
    .ac-ctrl-group {
      margin-bottom: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--ac-hairline);
    }
    .ac-ctrl-group:last-child { margin-bottom: 0; padding-bottom: 0; border-bottom: none; }
    .ac-ctrl-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      font-weight: 600;
      color: var(--ac-text);
      margin-bottom: 6px;
    }
    .ac-ctrl-val { font-size: 11px; color: var(--ac-amber); font-variant-numeric: tabular-nums; }
    .ac-slider {
      width: 100%;
      accent-color: var(--ac-amber);
      cursor: pointer;
    }
    .ac-chip-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    .ac-chip {
      padding: 7px 8px;
      border-radius: 3px;
      border: 1px solid var(--ac-hairline);
      background: var(--ac-row-bg);
      color: var(--ac-text);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
      transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
    }
    .ac-chip:hover { border-color: var(--ac-amber); }
    .ac-chip.is-on {
      background: var(--ac-amber);
      border-color: rgba(255, 255, 255, 0.4);
      color: #FFFFFF;
    }
    .ac-toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 3px;
      background: var(--ac-row-bg);
      border: 1px solid var(--ac-hairline);
      margin-bottom: 6px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--ac-text);
      cursor: pointer;
    }
    .ac-pill-state {
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      padding: 2px 7px;
      border-radius: 2px;
      background: var(--ac-hairline);
      color: var(--ac-text-muted);
    }
    .ac-toggle-row.is-on .ac-pill-state {
      background: var(--ac-amber);
      color: #FFFFFF;
    }

    /* Mobile Portrait Adaptation (<= 640px): Zero Overflow Breadcrumb Swap */
    @media (max-width: 640px) {
      #ac-sao-root { padding: 10px 8px; }
      .ac-orb { width: 44px; height: 44px; }
      .ac-orb::before { width: 34px; height: 34px; }
      .ac-orb svg { width: 17px; height: 17px; }
      .ac-orb-tip { display: none !important; }
      .ac-cascade-col {
        margin-left: 8px;
        padding-left: 10px;
        width: calc(100vw - 72px);
        max-width: 340px;
      }
      .ac-panel-surface, .ac-l3-surface {
        min-width: 0;
        width: 100%;
        max-width: 100%;
      }
      .ac-sao-stage.has-l3 #ac-sao-l2 { display: none !important; }
      .ac-sao-stage.has-l3 .ac-back-btn { display: inline-flex; }
    }

    /* ========================================================================
       AUTHENTIC SAO SPLIT-BAND O / X CONFIRMATION MODAL
       ======================================================================== */
    @keyframes ac-modal-unfold {
      from { opacity: 0; transform: perspective(720px) rotateX(68deg) scale(0.96); }
      to   { opacity: 1; transform: perspective(720px) rotateX(0deg) scale(1); }
    }
    .ac-modal-wrap {
      position: fixed;
      inset: 0;
      z-index: 9900;
      display: grid;
      place-items: center;
      background: rgba(5, 8, 14, 0.48);
      padding: 16px;
    }
    .ac-modal {
      width: min(350px, calc(100vw - 32px));
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid var(--ac-row-border);
      box-shadow: var(--ac-shadow);
      animation: ac-modal-unfold 200ms var(--ac-ease) both;
    }
    .ac-modal-head {
      padding: 13px 18px;
      background: var(--ac-modal-band);
      color: var(--ac-text);
      text-align: center;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      border-bottom: 1px solid var(--ac-row-border);
    }
    .ac-modal-body {
      padding: 22px 20px;
      background: var(--ac-modal-mid);
      box-shadow: var(--ac-modal-inset);
      color: var(--ac-text);
      text-align: center;
      font-size: 13.5px;
      line-height: 1.5;
    }
    .ac-modal-foot {
      padding: 15px 24px;
      background: var(--ac-modal-band);
      border-top: 1px solid var(--ac-row-border);
      display: flex;
      justify-content: space-evenly;
    }
    .ac-ox {
      position: relative;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: transparent;
      padding: 0;
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: transform 110ms var(--ac-ease), box-shadow 140ms var(--ac-ease);
    }
    .ac-ox::before {
      content: "";
      width: 34px;
      height: 34px;
      border-radius: 50%;
    }
    .ac-ox svg {
      position: absolute;
      width: 18px;
      height: 18px;
      color: #FFFFFF;
      pointer-events: none;
    }
    .ac-ox.is-confirm { border: 1.5px solid var(--ac-confirm); }
    .ac-ox.is-confirm::before { background: var(--ac-confirm); }
    .ac-ox.is-cancel { border: 1.5px solid var(--ac-cancel); }
    .ac-ox.is-cancel::before { background: var(--ac-cancel); }
    .ac-ox:hover { transform: scale(1.08); }
    .ac-ox:active { transform: scale(0.94); }

    /* ========================================================================
       DUAL DESKTOP SIDEBARS (>= 1200px) & MOBILE 3-FACE 3D CUBE DECK
       ======================================================================== */
    .ac-hud-panel {
      position: fixed;
      top: 66px;
      bottom: 74px;
      width: 248px;
      z-index: 9100;
      transition: transform 240ms var(--ac-ease), opacity 220ms ease;
      perspective: 900px;
      pointer-events: auto;
    }
    #ac-hud-left { left: 12px; }
    #ac-hud-right { right: 12px; }
    .ac-hud-panel.is-folded#ac-hud-left { transform: translateX(-276px); opacity: 0; pointer-events: none; }
    .ac-hud-panel.is-folded#ac-hud-right { transform: translateX(276px); opacity: 0; pointer-events: none; }

    /* Mobile / Narrow 3-Face Cube Deck Drawer Mode */
    @media (max-width: 1199px) {
      .ac-hud-panel {
        top: 52px;
        bottom: 64px;
        width: min(312px, calc(100vw - 24px));
      }
      #ac-hud-left {
        left: 12px;
        transform: perspective(900px) rotateY(75deg) translateX(-120%);
        opacity: 0;
        pointer-events: none;
      }
      #ac-hud-right {
        right: 12px;
        transform: perspective(900px) rotateY(-75deg) translateX(120%);
        opacity: 0;
        pointer-events: none;
      }
      html[data-ac-deck="-1"] #ac-hud-left {
        transform: perspective(900px) rotateY(0deg) translateX(0);
        opacity: 1;
        pointer-events: auto;
      }
      html[data-ac-deck="1"] #ac-hud-right {
        transform: perspective(900px) rotateY(0deg) translateX(0);
        opacity: 1;
        pointer-events: auto;
      }
    }

    .ac-hud-win {
      height: 100%;
      display: flex;
      flex-direction: column;
      background: var(--ac-panel-solid);
      border: 1px solid var(--ac-row-border);
      border-radius: 6px;
      box-shadow: var(--ac-shadow);
      overflow: hidden;
      transition: transform 120ms ease-out;
    }
    .ac-hud-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 10px;
      border-bottom: 1px solid var(--ac-hairline);
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ac-amber);
    }
    .ac-hud-fold-btn {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1px solid var(--ac-hairline);
      background: transparent;
      color: var(--ac-text);
      display: grid;
      place-items: center;
      cursor: pointer;
    }
    .ac-hud-body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ac-hud-foot {
      padding: 6px 8px;
      border-top: 1px solid var(--ac-hairline);
      display: flex;
      gap: 6px;
    }
    .ac-mini-btn {
      flex: 1;
      padding: 6px 8px;
      border-radius: 3px;
      border: 1px solid var(--ac-hairline);
      background: var(--ac-row-bg);
      color: var(--ac-text);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      text-align: center;
    }
    .ac-mini-btn:hover { background: var(--ac-amber); color: #fff; border-color: transparent; }

    /* Edge Recall Tabs (Desktop folded + Mobile 3-Face Cube Edge Handles) */
    .ac-edge-tab {
      position: fixed;
      top: 50%;
      transform: translateY(-50%);
      z-index: 9090;
      padding: 12px 5px;
      border: 1px solid var(--ac-row-border);
      background: var(--ac-panel-solid);
      color: var(--ac-amber);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.12em;
      writing-mode: vertical-rl;
      cursor: pointer;
      box-shadow: var(--ac-shadow);
      opacity: 0.72;
      transition: opacity 150ms ease, background-color 150ms ease;
    }
    .ac-edge-tab:hover { opacity: 1; background: var(--ac-amber); color: #fff; }
    #ac-edge-left { left: 0; border-left: none; border-radius: 0 5px 5px 0; }
    #ac-edge-right { right: 0; border-right: none; border-radius: 5px 0 0 5px; }

    /* Chronicle Split: Hexagonal Glass Story Tower Canvas + Floor List */
    .ac-chronicle-split {
      display: flex;
      gap: 6px;
      flex: 1;
      min-height: 0;
    }
    #ac-tower-canvas {
      width: 66px;
      height: 100%;
      flex-shrink: 0;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.14);
      cursor: ns-resize;
    }
    .ac-floor-list {
      flex: 1;
      min-width: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .ac-floor-row {
      padding: 5px 7px;
      border-radius: 3px;
      border-left: 2px solid var(--ac-cyan);
      background: var(--ac-row-bg);
      color: var(--ac-text);
      font-size: 11.5px;
      cursor: pointer;
      text-align: left;
      border-top: none;
      border-right: none;
      border-bottom: none;
    }
    .ac-floor-row.is-user { border-left-color: var(--ac-amber); }
    .ac-floor-row.is-active, .ac-floor-row:hover {
      background: var(--ac-amber);
      color: #FFFFFF;
    }
    .ac-floor-num { font-weight: 700; font-size: 10.5px; opacity: 0.85; margin-right: 4px; }
    .ac-floor-snippet { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: 0.9; }

    /* Turn Intel (本轮) Token Bar & Triggered World Books */
    .ac-intel-card {
      padding: 8px;
      border-radius: 4px;
      background: var(--ac-row-bg);
      border: 1px solid var(--ac-hairline);
    }
    .ac-intel-title {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 700;
      color: var(--ac-text-muted);
      margin-bottom: 6px;
    }
    .ac-intel-title.is-warn { color: var(--ac-cancel); }
    .ac-token-bar {
      height: 7px;
      border-radius: 4px;
      overflow: hidden;
      display: flex;
      background: var(--ac-hairline);
      margin-bottom: 6px;
    }
    .ac-tok-seg { height: 100%; transition: width 260ms var(--ac-ease); }
    .ac-tok-legend {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 3px 6px;
      font-size: 10.5px;
      color: var(--ac-text-muted);
    }
    .ac-wb-item {
      width: 100%;
      text-align: left;
      padding: 5px 7px;
      margin-top: 4px;
      border-radius: 3px;
      border: 1px solid var(--ac-hairline);
      background: transparent;
      color: var(--ac-text);
      font-size: 11.5px;
      cursor: pointer;
    }
    .ac-wb-item:hover { border-color: var(--ac-amber); color: var(--ac-amber); }

    /* Floating World Info Preview Card (#ac-peek) */
    #ac-peek {
      position: fixed;
      z-index: 9800;
      width: min(300px, calc(100vw - 32px));
      padding: 10px 12px;
      border-radius: 5px;
      background: var(--ac-panel-solid);
      border: 1px solid var(--ac-amber);
      box-shadow: var(--ac-shadow);
      color: var(--ac-text);
      font-size: 12px;
      line-height: 1.45;
      pointer-events: none;
      display: none;
    }

    /* ========================================================================
       DIVE (5-CHECK LINK START) & ARRIVE OVERLAYS
       ======================================================================== */
    #ac-dive-overlay {
      position: fixed;
      inset: 0;
      z-index: 9990;
      background: radial-gradient(circle at center, #0e1624 0%, #05080e 75%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #F0EDE4;
      cursor: pointer;
      transition: opacity 420ms var(--ac-ease);
    }
    #ac-dive-overlay.is-fading { opacity: 0; pointer-events: none; }
    #ac-dive-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .ac-dive-center {
      position: relative;
      z-index: 2;
      text-align: center;
      padding: 20px;
    }
    .ac-dive-title {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: 0.28em;
      color: #FFFFFF;
      text-shadow: 0 0 24px rgba(242, 169, 34, 0.72);
      margin-bottom: 18px;
    }
    .ac-sense-list {
      list-style: none;
      padding: 0;
      margin: 0 auto 18px;
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
    }
    .ac-sense-item {
      padding: 5px 10px;
      border-radius: 3px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(12, 18, 28, 0.72);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: rgba(255, 255, 255, 0.45);
      transition: all 180ms var(--ac-ease);
    }
    .ac-sense-item.is-ready {
      border-color: #F2A922;
      color: #FFFFFF;
      background: rgba(242, 169, 34, 0.24);
      box-shadow: 0 0 14px rgba(242, 169, 34, 0.45);
    }
    .ac-dive-hint { font-size: 11px; letter-spacing: 0.14em; opacity: 0.65; }

    /* Enter-Chat Arrive Banner (#ac-enter) */
    #ac-enter {
      position: fixed;
      inset: 0;
      z-index: 9850;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at center, rgba(10, 15, 24, 0.62) 0%, transparent 72%);
      opacity: 0;
      transition: opacity 380ms var(--ac-ease);
    }
    #ac-enter.is-show { opacity: 1; }
    .ac-enter-name {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      font-weight: 800;
      letter-spacing: 0.14em;
      color: #FFFFFF;
      text-shadow: 0 2px 24px rgba(242, 169, 34, 0.65);
    }
    .ac-enter-name q {
      quotes: none;
      display: inline-block;
      opacity: 0;
      transform: translateX(16px);
      animation: ac-char-in 340ms var(--ac-ease) forwards;
      animation-delay: calc(var(--ci, 0) * 32ms);
    }
    @keyframes ac-char-in {
      to { opacity: 1; transform: translateX(0); }
    }
    .ac-enter-floor {
      margin-top: 8px;
      padding: 4px 14px;
      border-top: 1px solid rgba(242, 169, 34, 0.6);
      border-bottom: 1px solid rgba(242, 169, 34, 0.6);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.22em;
      color: #F2A922;
      text-transform: uppercase;
    }

    /* ========================================================================
       QUICK SAO VERTICAL CHAIN ($ui_quick) & MOBILE ROTATING ARC DIAL ($ui_dial)
       ======================================================================== */
    #ac-quick-chain {
      position: fixed;
      z-index: 9650;
      display: none;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
    }
    #ac-quick-chain.is-open { display: flex; }
    #ac-quick-chain::before {
      content: "";
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      background: linear-gradient(to bottom, transparent, var(--ac-amber) 15%, var(--ac-amber) 85%, transparent);
    }
    .ac-quick-orb {
      position: relative;
      z-index: 2;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1.5px solid var(--ac-orb-outer);
      background: var(--ac-panel-solid);
      color: var(--ac-text);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow: var(--ac-shadow);
      animation: ac-cascade-in 160ms var(--ac-ease) both;
      animation-delay: calc(var(--i, 0) * 24ms);
    }
    .ac-quick-orb:hover { background: var(--ac-amber); color: #FFFFFF; border-color: #FFFFFF; }
    .ac-quick-label {
      position: absolute;
      left: 52px;
      white-space: nowrap;
      padding: 4px 9px;
      border-radius: 3px;
      background: var(--ac-panel-solid);
      border: 1px solid var(--ac-row-border);
      color: var(--ac-text);
      font-size: 11.5px;
      font-weight: 600;
      pointer-events: none;
    }

    /* Mobile Rotating Curved Arc Dial (#ac-arc-dial) */
    #ac-arc-dial {
      position: fixed;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 9200;
      width: min(320px, calc(100vw - 24px));
      height: 54px;
      display: none;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border-radius: 28px;
      background: var(--ac-panel-solid);
      border: 1px solid var(--ac-row-border);
      box-shadow: var(--ac-shadow);
      touch-action: pan-y;
      transition: transform 200ms var(--ac-ease), opacity 200ms ease;
    }
    @media (max-width: 900px) {
      html.ac-dial-on #ac-arc-dial { display: flex; }
    }
    #ac-arc-dial.is-hidden { transform: translate(-50%, -72px); opacity: 0; pointer-events: none; }
    .ac-dial-btn {
      position: absolute;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 1px solid var(--ac-hairline);
      background: var(--ac-row-bg);
      color: var(--ac-text);
      display: grid;
      place-items: center;
      cursor: pointer;
    }
    .ac-dial-btn.is-center {
      border-color: var(--ac-amber);
      background: var(--ac-amber);
      color: #FFFFFF;
      box-shadow: 0 0 12px var(--ac-amber-glow);
    }

    /* Global Quick Search (#ac-find) & Scroll-to-Bottom (#ac-down) */
    #ac-find-wrap {
      position: fixed;
      inset: 0;
      z-index: 9750;
      display: none;
      align-items: flex-start;
      justify-content: center;
      padding-top: 12vh;
      background: rgba(5, 8, 14, 0.42);
    }
    #ac-find-wrap.is-open { display: flex; }
    .ac-find-box {
      width: min(480px, calc(100vw - 28px));
      border-radius: 6px;
      border: 1px solid var(--ac-amber);
      background: var(--ac-panel-solid);
      box-shadow: var(--ac-shadow);
      overflow: hidden;
    }
    .ac-find-input {
      width: 100%;
      padding: 13px 16px;
      border: none;
      border-bottom: 1px solid var(--ac-hairline);
      background: transparent;
      color: var(--ac-text);
      font-size: 14px;
      outline: none;
    }
    .ac-find-results {
      max-height: 320px;
      overflow-y: auto;
      padding: 6px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    #ac-down {
      position: fixed;
      right: 18px;
      bottom: 88px;
      z-index: 9150;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1.5px solid var(--ac-amber);
      background: var(--ac-panel-solid);
      color: var(--ac-amber);
      display: none;
      place-items: center;
      cursor: pointer;
      box-shadow: var(--ac-shadow);
    }
    #ac-down.is-show { display: grid; }

    /* Portrait Lightbox */
    #ac-lightbox {
      position: fixed;
      inset: 0;
      z-index: 9920;
      background: rgba(4, 7, 12, 0.88);
      display: none;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    #ac-lightbox.is-open { display: flex; }
    #ac-lightbox img {
      max-width: 92vw;
      max-height: 86vh;
      border-radius: 6px;
      border: 1px solid rgba(242, 169, 34, 0.5);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7);
      cursor: grab;
      user-select: none;
      transition: transform 80ms linear;
    }

    /* Floating Sidebar Trigger Orb */
    .ac-sidebar-trigger {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1.5px solid var(--ac-amber);
      background: var(--ac-orb-inner);
      color: var(--ac-amber);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow: 0 0 12px var(--ac-amber-glow);
      margin: 6px auto;
    }
    .ac-sidebar-trigger:hover { background: var(--ac-amber); color: #FFFFFF; }

    @media (prefers-reduced-motion: reduce) {
      .ac-sao-row, .ac-modal, .ac-quick-orb, .ac-enter-name q, .ac-new {
        animation: none !important;
      }
    }
  `;

  if (ctx && ctx.dom && typeof ctx.dom.addStyle === 'function') {
    const rmStyle = ctx.dom.addStyle(CSS);
    if (typeof rmStyle === 'function') cleanups.push(rmStyle);
  } else {
    const st = el('style', { id: 'ac-cardinal-v4-style', text: CSS });
    document.head.appendChild(st);
    cleanups.push(() => st.remove());
  }

  // ============================================================================
  // POLARITY, MOOD, FAVICON, CURSOR, PORTRAIT & STUDIO PREFS ENGINE
  // ============================================================================
  function detectHostDark() {
    const attr = document.documentElement.getAttribute('data-theme-mode');
    if (attr === 'light') return false;
    if (attr === 'dark') return true;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function updateFavicon() {
    const mode = state.prefs.favicon === 'auto'
      ? (state.effectiveMode === 'light' ? 'day' : 'night')
      : state.prefs.favicon;
    const palette = {
      night: { bg: '#090C0F', ring: '#F2A922', core: '#7FD3DD' },
      day:   { bg: '#DBE8F1', ring: '#EAA62B', core: '#04789F' },
      dusk:  { bg: '#1C1310', ring: '#F59E0B', core: '#FBBF24' },
      neon:  { bg: '#070914', ring: '#38BDF8', core: '#F472B6' }
    }[mode] || { bg: '#090C0F', ring: '#F2A922', core: '#7FD3DD' };

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${palette.bg}"/><circle cx="32" cy="32" r="22" fill="none" stroke="${palette.ring}" stroke-width="3.5"/><polygon points="32,14 44,32 32,50 20,32" fill="${palette.core}" fill-opacity="0.88"/></svg>`;
    const href = 'data:image/svg+xml,' + encodeURIComponent(svg);
    let link = document.querySelector('link[rel*="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (state.origFaviconHref === null) state.origFaviconHref = link.href || '';
    link.href = href;

    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = palette.bg;
  }

  function applyAllVisualPrefs() {
    const p = state.prefs;
    const root = document.documentElement;
    state.effectiveMode = p.polarity === 'auto' ? (detectHostDark() ? 'dark' : 'light') : p.polarity;
    root.setAttribute('data-ac-mode', state.effectiveMode);

    const mood = MOOD_PRESETS[p.mood] || MOOD_PRESETS.obsidian;
    root.style.setProperty('--ac-amber', mood.amber);
    root.style.setProperty('--ac-cyan', mood.cyan);
    root.style.setProperty('--ac-blur', p.glassTier === 'blur' ? (p.blurPx + 'px') : '0px');
    root.style.setProperty('--ac-opacity', String(p.glassOpacity));
    root.style.setProperty('--ac-chat-width', p.chatWidth + 'px');
    root.style.setProperty('--ac-font-size', p.fontSize + 'px');
    root.style.setProperty('--ac-line-height', String(p.lineHeight));

    root.classList.toggle('ac-glass-blur', p.glassTier === 'blur' && p.blurPx > 0);
    root.classList.toggle('ac-cursor-on', Boolean(p.cursor));
    root.classList.toggle('ac-studio-active', true);
    root.classList.toggle('ac-focus-mode', Boolean(p.focusMode));
    root.classList.toggle('ac-dial-on', Boolean(p.arcDial));

    root.classList.remove('ac-portrait-compact', 'ac-portrait-banner', 'ac-portrait-prose');
    if (p.portraitMode === 'compact') root.classList.add('ac-portrait-compact');
    else if (p.portraitMode === 'banner') root.classList.add('ac-portrait-banner');
    else if (p.portraitMode === 'prose') root.classList.add('ac-portrait-prose');

    if (saoRoot) saoRoot.classList.toggle('is-right', p.orbSide === 'right');
    if (worldCanvas) worldCanvas.style.display = p.scene === 'off' && p.particles === 'off' ? 'none' : 'block';

    updateFavicon();
    audio.setAmbientBed(Boolean(p.sound && p.ambientBed));
    syncHudFoldState();
  }

  // Dominant Avatar Color Aura Extractor (24x32 offscreen canvas)
  function extractAvatarAura() {
    if (!state.prefs.auraTint) return;
    const img = document.querySelector('[data-component="MinimalMessage"][data-part="character"] img, [class*="_portraitSide_"] img');
    if (!img || !img.complete || !img.naturalWidth) return;
    try {
      const c = document.createElement('canvas');
      c.width = 24;
      c.height = 32;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0, 24, 32);
      const data = g.getImageData(0, 0, 24, 32).data;
      let rSum = 0, gSum = 0, bSum = 0, wSum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], gr = data[i + 1], b = data[i + 2];
        const max = Math.max(r, gr, b), min = Math.min(r, gr, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        const w = 0.2 + sat * 2.2;
        rSum += r * w; gSum += gr * w; bSum += b * w; wSum += w;
      }
      if (wSum > 0) {
        const r = Math.round(rSum / wSum), gr = Math.round(gSum / wSum), b = Math.round(bSum / wSum);
        document.documentElement.style.setProperty('--ac-aura', `rgba(${r}, ${gr}, ${b}, 0.22)`);
      }
    } catch (_) {}
  }

  // ============================================================================
  // SHARED GPU 2D WORLD + PARTICLES + SHATTER FX ENGINE
  // ============================================================================
  const worldCanvas = el('canvas', { id: 'ac-world-canvas' });
  document.body.appendChild(worldCanvas);
  cleanups.push(() => worldCanvas.remove());
  const wCtx = worldCanvas.getContext('2d');

  function resizeWorld() {
    const dpr = Math.min(window.devicePixelRatio || 1, state.slowMode ? 1 : 1.5);
    worldCanvas.width = Math.floor(window.innerWidth * dpr);
    worldCanvas.height = Math.floor(window.innerHeight * dpr);
    wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeWorld();
  const onResize = () => {
    state.isMobile = window.innerWidth <= 640;
    state.isNarrow = window.innerWidth < 1200;
    resizeWorld();
    resizeTowerCanvas();
  };
  window.addEventListener('resize', onResize);
  cleanups.push(() => window.removeEventListener('resize', onResize));

  function seedParticles() {
    state.particles = [];
    const count = Math.round(44 * clamp(state.prefs.particleDensity, 0.3, 1.6));
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.25 + Math.random() * 0.85,
        size: 2 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.03,
        alpha: 0.22 + Math.random() * 0.48
      });
    }
  }
  seedParticles();

  function spawnShatter(x, y, color) {
    if (state.prefs.reducedMotion) return;
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
      const spd = 1.8 + Math.random() * 4.2;
      state.shards.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        size: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
        life: 1,
        color: color || (state.effectiveMode === 'dark' ? '#F2A922' : '#04789F')
      });
    }
  }

  let rafId = 0;
  let lastFrameMs = performance.now();
  const frameDeltas = [];

  function drawWorldFrame(now) {
    rafId = requestAnimationFrame(drawWorldFrame);
    if (document.hidden) return;
    const dt = now - lastFrameMs;
    const isIdle = (Date.now() - state.lastActivityMs) > 2600 && !state.generating && state.shards.length === 0;
    const targetGap = (state.prefs.batterySaver || isIdle) ? 33 : 16;
    if (dt < targetGap) return;
    lastFrameMs = now;

    if (frameDeltas.length < 30) {
      frameDeltas.push(dt);
    } else if (!state.slowMode) {
      const sorted = frameDeltas.slice().sort((a, b) => a - b);
      if (sorted[15] > 26) {
        state.slowMode = true;
        document.documentElement.setAttribute('data-ac-slow', 'true');
        resizeWorld();
      }
    }

    const W = window.innerWidth, H = window.innerHeight;
    wCtx.clearRect(0, 0, W, H);

    const sc = SCENES[state.prefs.scene] || SCENES.city;
    const isDark = state.effectiveMode === 'dark';
    const px = state.prefs.parallax ? ((state.mouseX - 0.5) * 18 + state.gyroX * 14) : 0;
    const py = state.prefs.parallax ? ((state.mouseY - 0.5) * 12 + state.gyroY * 10) : 0;

    // 1. Atmospheric Scene Layers (5 scenes: hall, city, port, gate, rain)
    if (state.prefs.scene !== 'off') {
      const grad = wCtx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, isDark ? sc.darkTop : sc.lightTop);
      grad.addColorStop(1, isDark ? sc.darkBot : sc.lightBot);
      wCtx.globalAlpha = isDark ? 0.26 : 0.22;
      wCtx.fillStyle = grad;
      wCtx.fillRect(0, 0, W, H);

      // Subtle architectural geometry per scene
      wCtx.globalAlpha = isDark ? 0.14 : 0.12;
      wCtx.strokeStyle = sc.accent;
      wCtx.lineWidth = 1;
      if (state.prefs.scene === 'gate' || state.prefs.scene === 'hall') {
        const cx = W * 0.5 + px * 0.7;
        const cy = H * 0.42 + py * 0.7;
        for (let r = 1; r <= 3; r++) {
          wCtx.beginPath();
          wCtx.ellipse(cx, cy, r * 110, r * 38, 0, 0, Math.PI * 2);
          wCtx.stroke();
        }
      } else if (state.prefs.scene === 'city' || state.prefs.scene === 'port') {
        for (let i = 0; i < 6; i++) {
          const bx = ((i + 0.5) / 6) * W + px * (0.4 + i * 0.08);
          const bh = 90 + (i % 3) * 65;
          wCtx.strokeRect(bx - 18, H - bh + py * 0.3, 36, bh);
        }
      }
      wCtx.globalAlpha = 1;
    }

    // 2. Particles (shards, petals, rain, stars)
    const pMode = state.prefs.particles;
    if (pMode !== 'off' && !state.prefs.reducedMotion) {
      const wind = state.generating ? 2.4 : 0.25;
      for (const pt of state.particles) {
        pt.x += pt.vx + (pMode === 'rain' ? -0.8 : wind * 0.35);
        pt.y += pMode === 'rain' ? pt.vy * 7.5 : (pMode === 'stars' ? pt.vy * 0.15 : pt.vy);
        pt.rot += pt.vrot;
        if (pt.y > H + 12) { pt.y = -12; pt.x = Math.random() * W; }
        if (pt.x > W + 12) pt.x = -12;
        if (pt.x < -12) pt.x = W + 12;

        wCtx.save();
        wCtx.translate(pt.x + px * 0.35, pt.y + py * 0.35);
        wCtx.rotate(pt.rot);
        wCtx.globalAlpha = pt.alpha;
        if (pMode === 'rain') {
          wCtx.strokeStyle = isDark ? '#7FD3DD' : '#04789F';
          wCtx.lineWidth = 1;
          wCtx.beginPath();
          wCtx.moveTo(0, 0);
          wCtx.lineTo(-2, pt.size * 3.4);
          wCtx.stroke();
        } else if (pMode === 'petals') {
          wCtx.fillStyle = isDark ? '#F6B9C8' : '#E28BA2';
          wCtx.beginPath();
          wCtx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
          wCtx.fill();
        } else if (pMode === 'stars') {
          wCtx.fillStyle = isDark ? '#FFF7D6' : '#EAA62B';
          wCtx.fillRect(-pt.size * 0.4, -pt.size * 0.4, pt.size * 0.8, pt.size * 0.8);
        } else {
          wCtx.fillStyle = isDark ? '#7FD3DD' : '#EAA62B';
          wCtx.beginPath();
          wCtx.moveTo(0, -pt.size);
          wCtx.lineTo(pt.size * 0.65, 0);
          wCtx.lineTo(0, pt.size);
          wCtx.lineTo(-pt.size * 0.65, 0);
          wCtx.closePath();
          wCtx.fill();
        }
        wCtx.restore();
      }
    }

    // 3. Click/Action Glass Shatter Bursts
    for (let i = state.shards.length - 1; i >= 0; i--) {
      const sh = state.shards[i];
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.vy += 0.14;
      sh.rot += sh.vrot;
      sh.life -= 0.032;
      if (sh.life <= 0) {
        state.shards.splice(i, 1);
        continue;
      }
      wCtx.save();
      wCtx.translate(sh.x, sh.y);
      wCtx.rotate(sh.rot);
      wCtx.globalAlpha = sh.life;
      wCtx.fillStyle = sh.color;
      wCtx.beginPath();
      wCtx.moveTo(0, -sh.size);
      wCtx.lineTo(sh.size * 0.7, sh.size * 0.5);
      wCtx.lineTo(-sh.size * 0.7, sh.size * 0.5);
      wCtx.closePath();
      wCtx.fill();
      wCtx.restore();
    }
  }
  rafId = requestAnimationFrame(drawWorldFrame);
  cleanups.push(() => cancelAnimationFrame(rafId));

  // Mouse & Gyroscope Parallax + Activity Tracker
  const onPointerMove = (e) => {
    state.lastActivityMs = Date.now();
    state.mouseX = e.clientX / Math.max(1, window.innerWidth);
    state.mouseY = e.clientY / Math.max(1, window.innerHeight);
    if (!state.isNarrow && state.prefs.hudSidebars) {
      const tiltY = (state.mouseX - 0.5) * 6;
      const tiltX = (0.5 - state.mouseY) * 4;
      if (hudLeftWin) hudLeftWin.style.transform = `rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`;
      if (hudRightWin) hudRightWin.style.transform = `rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`;
    }
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  cleanups.push(() => window.removeEventListener('pointermove', onPointerMove));

  const onDeviceOrient = (e) => {
    if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
      state.gyroX = clamp(e.gamma / 45, -1, 1);
      state.gyroY = clamp((e.beta - 45) / 45, -1, 1);
    }
  };
  window.addEventListener('deviceorientation', onDeviceOrient, { passive: true });
  cleanups.push(() => window.removeEventListener('deviceorientation', onDeviceOrient));

  // ============================================================================
  // AUTHENTIC SAO SPLIT-BAND O / X CONFIRMATION MODAL
  // ============================================================================
  function showSaoConfirm({ title, body, onConfirm, onCancel }) {
    audio.play('window');
    const wrap = el('div', { class: 'ac-modal-wrap', role: 'alertdialog', 'aria-modal': 'true' });
    const close = () => {
      wrap.remove();
      audio.play('shut');
    };
    const modal = el('div', { class: 'ac-modal' }, [
      el('header', { class: 'ac-modal-head', text: title || 'System Alert' }),
      el('div', { class: 'ac-modal-body', text: body || '' }),
      el('footer', { class: 'ac-modal-foot' }, [
        el('button', {
          type: 'button',
          class: 'ac-ox is-confirm',
          'aria-label': 'Confirm',
          onClick: (e) => {
            spawnShatter(e.clientX, e.clientY, '#2F79D4');
            close();
            if (onConfirm) onConfirm();
          }
        }, [svgIcon('confirmO', 18)]),
        el('button', {
          type: 'button',
          class: 'ac-ox is-cancel',
          'aria-label': 'Cancel',
          onClick: (e) => {
            spawnShatter(e.clientX, e.clientY, '#CB3749');
            close();
            if (onCancel) onCancel();
          }
        }, [svgIcon('cancelX', 18)])
      ])
    ]);
    wrap.appendChild(modal);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    document.body.appendChild(wrap);
  }

  // ============================================================================
  // 5-CHECK LINK START DIVE SEQUENCE ($ui_dive) & ARRIVE SEQUENCE ($ui_arrive)
  // ============================================================================
  function runDiveSequence() {
    const existing = document.getElementById('ac-dive-overlay');
    if (existing) existing.remove();

    const canvas = el('canvas', { id: 'ac-dive-canvas' });
    const checks = [
      { id: 'eye',   label: 'EYE · VISUAL' },
      { id: 'ear',   label: 'EAR · AUDIO' },
      { id: 'voice', label: 'VOICE · PRESET' },
      { id: 'mind',  label: 'MIND · CHRONICLE' },
      { id: 'hand',  label: 'HAND · HOST' }
    ];
    const checkNodes = checks.map((c) => el('li', { class: 'ac-sense-item', text: c.label }));
    const overlay = el('div', { id: 'ac-dive-overlay' }, [
      canvas,
      el('div', { class: 'ac-dive-center' }, [
        el('div', { class: 'ac-dive-title', text: 'LINK START' }),
        el('ol', { class: 'ac-sense-list' }, checkNodes),
        el('div', { class: 'ac-dive-hint', text: 'TAP OR PRESS ANY KEY TO ENTER' })
      ])
    ]);
    document.body.appendChild(overlay);

    const g = canvas.getContext('2d');
    const W = canvas.width = window.innerWidth;
    const H = canvas.height = window.innerHeight;
    const streaks = [];
    const count = state.isMobile ? 220 : 480;
    const colors = ['#F2A922', '#7FD3DD', '#FFFFFF', '#38BDF8', '#F59E0B'];
    for (let i = 0; i < count; i++) {
      streaks.push({
        ang: Math.random() * Math.PI * 2,
        z: 0.08 + Math.random() * 1.4,
        len: 14 + Math.random() * 44,
        color: colors[i % colors.length]
      });
    }

    let speed = 0.022;
    let ringPhase = 0;
    let diveRaf = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      audio.play('dive');
      overlay.classList.add('is-fading');
      window.removeEventListener('keydown', onSkip);
      setTimeout(() => {
        cancelAnimationFrame(diveRaf);
        overlay.remove();
      }, 430);
    };
    const onSkip = (e) => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) finish();
    };
    overlay.addEventListener('click', finish);
    window.addEventListener('keydown', onSkip);

    // Trigger 5 real sensory checks sequentially
    checks.forEach((_, idx) => {
      setTimeout(() => {
        if (finished) return;
        checkNodes[idx].classList.add('is-ready');
        speed += 0.011;
        audio.play('sense', idx + 1);
      }, 150 + idx * 190);
    });
    setTimeout(finish, 1450);

    function drawDive() {
      diveRaf = requestAnimationFrame(drawDive);
      g.fillStyle = 'rgba(5, 8, 14, 0.28)';
      g.fillRect(0, 0, W, H);
      const cx = W * 0.5, cy = H * 0.5;

      // 4 concentric amber-dashed 3D metal ring gates
      ringPhase += 0.04;
      for (let r = 0; r < 4; r++) {
        const rad = ((ringPhase * 70 + r * 95) % 380) + 30;
        g.save();
        g.translate(cx, cy);
        g.strokeStyle = 'rgba(242, 169, 34, ' + (1 - rad / 420).toFixed(2) + ')';
        g.lineWidth = 2;
        g.setLineDash([12, 8]);
        g.beginPath();
        g.ellipse(0, 0, rad, rad * 0.42, r * 0.25 + ringPhase * 0.3, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }

      // High-speed light pillars
      for (const s of streaks) {
        s.z -= speed;
        if (s.z <= 0.02) {
          s.z = 1.4;
          s.ang = Math.random() * Math.PI * 2;
        }
        const k = 280 / s.z;
        const x1 = cx + Math.cos(s.ang) * k * 0.5;
        const y1 = cy + Math.sin(s.ang) * k * 0.5;
        const x2 = cx + Math.cos(s.ang) * (k * 0.5 + s.len / s.z);
        const y2 = cy + Math.sin(s.ang) * (k * 0.5 + s.len / s.z);
        g.strokeStyle = s.color;
        g.lineWidth = Math.max(1, 2.2 / s.z);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      }
    }
    drawDive();
  }

  let arriveTimer = null;
  function runArriveSequence(name, floorCount) {
    if (!state.prefs.arriveOnSwitch) return;
    let banner = document.getElementById('ac-enter');
    if (banner) banner.remove();

    const cleanName = (name || 'Aincrad').trim();
    const fontSize = cleanName.length > 18 ? '22px' : (cleanName.length > 11 ? '28px' : '34px');
    const qNodes = [];
    for (let i = 0; i < cleanName.length; i++) {
      const ch = cleanName[i] === ' ' ? '\u00A0' : cleanName[i];
      const q = el('q', { text: ch });
      q.style.setProperty('--ci', String(i));
      qNodes.push(q);
    }
    banner = el('div', { id: 'ac-enter' }, [
      el('div', { class: 'ac-enter-name', style: { fontSize } }, qNodes),
      el('div', { class: 'ac-enter-floor', text: floorCount > 0 ? `FLOOR ${floorCount}` : 'NEW CHRONICLE' })
    ]);
    document.body.appendChild(banner);
    audio.play('warp');
    requestAnimationFrame(() => banner.classList.add('is-show'));
    if (arriveTimer) clearTimeout(arriveTimer);
    arriveTimer = setTimeout(() => {
      banner.classList.remove('is-show');
      setTimeout(() => banner.remove(), 420);
    }, 1550);
  }

  // ============================================================================
  // HEXAGONAL GLASS STORY TOWER ($ui_tower) + CHRONICLE & TURN INTEL SIDEBARS
  // ============================================================================
  const hudLeftWin = el('div', { class: 'ac-hud-win' });
  const hudLeft = el('aside', { id: 'ac-hud-left', class: 'ac-hud-panel' }, [hudLeftWin]);
  const hudRightWin = el('div', { class: 'ac-hud-win' });
  const hudRight = el('aside', { id: 'ac-hud-right', class: 'ac-hud-panel' }, [hudRightWin]);
  const edgeLeft = el('button', { id: 'ac-edge-left', class: 'ac-edge-tab', text: 'CHRONICLE', onClick: () => toggleSidePanel('left') });
  const edgeRight = el('button', { id: 'ac-edge-right', class: 'ac-edge-tab', text: 'INTEL', onClick: () => toggleSidePanel('right') });
  const peekCard = el('div', { id: 'ac-peek' });

  document.body.append(hudLeft, hudRight, edgeLeft, edgeRight, peekCard);
  cleanups.push(() => { hudLeft.remove(); hudRight.remove(); edgeLeft.remove(); edgeRight.remove(); peekCard.remove(); });

  const towerCanvas = el('canvas', { id: 'ac-tower-canvas', role: 'slider', tabindex: '0', 'aria-label': 'Glass Story Tower' });
  const floorListEl = el('div', { class: 'ac-floor-list' });
  const floorSearchInput = el('input', {
    type: 'search',
    placeholder: 'Filter floors...',
    style: {
      width: '100%', padding: '5px 8px', borderRadius: '3px',
      border: '1px solid var(--ac-hairline)', background: 'var(--ac-row-bg)',
      color: 'var(--ac-text)', fontSize: '11.5px', outline: 'none'
    },
    onInput: () => renderChronicleListOnly()
  });

  // Build Left HUD structure
  hudLeftWin.append(
    el('div', { class: 'ac-hud-head' }, [
      el('span', { text: 'CHRONICLE · 剧情' }),
      el('button', { class: 'ac-hud-fold-btn', title: 'Collapse', onClick: (e) => { spawnShatter(e.clientX, e.clientY); toggleSidePanel('left'); } }, [svgIcon('chevronL', 14)])
    ]),
    el('div', { class: 'ac-hud-body' }, [
      floorSearchInput,
      el('div', { class: 'ac-chronicle-split' }, [towerCanvas, floorListEl])
    ]),
    el('div', { class: 'ac-hud-foot' }, [
      el('button', { class: 'ac-mini-btn', text: '+ Bookmark', onClick: () => addCurrentBookmark() }),
      el('button', { class: 'ac-mini-btn', text: 'Latest ↓', onClick: () => scrollToBottom() })
    ])
  );

  // Build Right HUD structure (Turn Intel / 本轮)
  const intelBodyEl = el('div', { class: 'ac-hud-body' });
  hudRightWin.append(
    el('div', { class: 'ac-hud-head' }, [
      el('span', { text: 'TURN INTEL · 本轮' }),
      el('button', { class: 'ac-hud-fold-btn', title: 'Collapse', onClick: (e) => { spawnShatter(e.clientX, e.clientY); toggleSidePanel('right'); } }, [svgIcon('chevronR', 14)])
    ]),
    intelBodyEl,
    el('div', { class: 'ac-hud-foot' }, [
      el('button', { class: 'ac-mini-btn', text: 'Refresh', onClick: () => refreshTurnIntel(true) }),
      el('button', { class: 'ac-mini-btn', text: 'SAO Menu', onClick: () => openSaoMenu('intel') })
    ])
  );

  function syncHudFoldState() {
    if (!state.prefs.hudSidebars) {
      hudLeft.style.display = 'none';
      hudRight.style.display = 'none';
      edgeLeft.style.display = 'none';
      edgeRight.style.display = 'none';
      return;
    }
    hudLeft.style.display = '';
    hudRight.style.display = '';
    if (state.isNarrow) {
      hudLeft.classList.remove('is-folded');
      hudRight.classList.remove('is-folded');
      edgeLeft.style.display = state.deckFace === -1 ? 'none' : '';
      edgeRight.style.display = state.deckFace === 1 ? 'none' : '';
      document.documentElement.setAttribute('data-ac-deck', String(state.deckFace));
    } else {
      hudLeft.classList.toggle('is-folded', Boolean(state.prefs.leftFolded));
      hudRight.classList.toggle('is-folded', Boolean(state.prefs.rightFolded));
      edgeLeft.style.display = state.prefs.leftFolded ? '' : 'none';
      edgeRight.style.display = state.prefs.rightFolded ? '' : 'none';
      document.documentElement.setAttribute('data-ac-deck', '0');
    }
  }

  function toggleSidePanel(side) {
    audio.play('window');
    if (state.isNarrow) {
      const target = side === 'left' ? -1 : 1;
      state.deckFace = state.deckFace === target ? 0 : target;
    } else {
      if (side === 'left') state.prefs.leftFolded = !state.prefs.leftFolded;
      else state.prefs.rightFolded = !state.prefs.rightFolded;
      savePrefs();
    }
    syncHudFoldState();
    resizeTowerCanvas();
    drawStoryTower();
  }

  // Mobile 3-Face 3D Cube Deck Swipe Handler (protects code blocks, tables, and last-message swipe)
  let deckStartX = 0, deckStartY = 0, deckTracking = false;
  window.addEventListener('touchstart', (e) => {
    if (!state.isNarrow || !state.prefs.hudSidebars || e.touches.length !== 1) return;
    const t = e.touches[0];
    const target = e.target;
    if (target && target.closest && target.closest('pre, code, table, input, textarea, #ac-sao-root, #ac-arc-dial')) return;
    const nearEdge = t.clientX < 34 || t.clientX > window.innerWidth - 34 || state.deckFace !== 0;
    if (!nearEdge) return;
    deckStartX = t.clientX;
    deckStartY = t.clientY;
    deckTracking = true;
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (!deckTracking || !e.changedTouches.length) return;
    deckTracking = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - deckStartX;
    const dy = t.clientY - deckStartY;
    if (Math.abs(dx) < 56 || Math.abs(dy) > 48) return;
    if (dx > 0 && state.deckFace > -1) {
      state.deckFace -= 1;
      audio.play('window');
      syncHudFoldState();
    } else if (dx < 0 && state.deckFace < 1) {
      state.deckFace += 1;
      audio.play('window');
      syncHudFoldState();
    }
  }, { passive: true });

  // Hexagonal-Plate 3D Canvas Story Tower
  const tCtx = towerCanvas.getContext('2d');
  function resizeTowerCanvas() {
    const rect = towerCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    towerCanvas.width = Math.floor(rect.width * dpr);
    towerCanvas.height = Math.floor(rect.height * dpr);
    tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStoryTower();
  }

  function drawStoryTower() {
    const rect = towerCanvas.getBoundingClientRect();
    const W = rect.width || 66, H = rect.height || 300;
    tCtx.clearRect(0, 0, W, H);
    const floors = state.floors;
    if (!floors.length) return;

    const maxShow = Math.min(floors.length, 160);
    const startIdx = Math.max(0, floors.length - maxShow);
    const stepY = Math.max(3.5, Math.min(14, (H - 28) / Math.max(1, maxShow)));
    const wide = Math.max(200, ...floors.map((f) => f.length || 120));
    const cx = W * 0.5;
    const bmIds = new Set(state.bookmarks.map((b) => b.id));

    for (let i = 0; i < maxShow; i++) {
      const f = floors[startIdx + i];
      const y = 14 + i * stepY;
      const wHalf = clamp(Math.sqrt((f.length || 80) / wide) * (W * 0.42), 8, W * 0.44);
      const isHover = (startIdx + i) === state.hoveredFloor;
      const pull = isHover ? 5 : 0;

      tCtx.beginPath();
      tCtx.moveTo(cx - wHalf + pull, y);
      tCtx.lineTo(cx - wHalf * 0.55 + pull, y - 2.6);
      tCtx.lineTo(cx + wHalf * 0.55 + pull, y - 2.6);
      tCtx.lineTo(cx + wHalf + pull, y);
      tCtx.lineTo(cx + wHalf * 0.55 + pull, y + 2.6);
      tCtx.lineTo(cx - wHalf * 0.55 + pull, y + 2.6);
      tCtx.closePath();

      const stroke = f.role === 'user' ? '#F2A922' : '#7FD3DD';
      tCtx.fillStyle = isHover ? 'rgba(242, 169, 34, 0.55)' : (f.role === 'user' ? 'rgba(242, 169, 34, 0.22)' : 'rgba(127, 211, 221, 0.18)');
      tCtx.strokeStyle = isHover ? '#FFFFFF' : stroke;
      tCtx.lineWidth = isHover ? 1.5 : 0.9;
      tCtx.fill();
      tCtx.stroke();

      if (f.isCheckpoint || bmIds.has(f.id)) {
        tCtx.fillStyle = '#F2A922';
        tCtx.beginPath();
        tCtx.moveTo(W - 6, y - 3);
        tCtx.lineTo(W - 3, y);
        tCtx.lineTo(W - 6, y + 3);
        tCtx.lineTo(W - 9, y);
        tCtx.closePath();
        tCtx.fill();
      }
    }

    // Live generation hexagonal scan pulse at bottom of tower
    if (state.generating) {
      const y = 14 + maxShow * stepY + 6;
      tCtx.strokeStyle = '#F2A922';
      tCtx.lineWidth = 1.4;
      tCtx.setLineDash([4, 3]);
      tCtx.strokeRect(cx - 16, y - 3, 32, 6);
      tCtx.setLineDash([]);
    }
  }

  towerCanvas.addEventListener('pointermove', (e) => {
    if (!state.floors.length) return;
    const rect = towerCanvas.getBoundingClientRect();
    const ratio = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 0.999);
    const maxShow = Math.min(state.floors.length, 160);
    const startIdx = Math.max(0, state.floors.length - maxShow);
    const idx = startIdx + Math.floor(ratio * maxShow);
    if (idx !== state.hoveredFloor) {
      state.hoveredFloor = idx;
      audio.play('step', ratio);
      drawStoryTower();
    }
  });
  towerCanvas.addEventListener('pointerleave', () => { state.hoveredFloor = -1; drawStoryTower(); });
  towerCanvas.addEventListener('click', () => {
    if (state.hoveredFloor >= 0 && state.floors[state.hoveredFloor]) {
      jumpToFloor(state.floors[state.hoveredFloor]);
    }
  });

  function jumpToFloor(floor) {
    audio.play('pick');
    let domEl = null;
    if (ctx && ctx.dom && typeof ctx.dom.findMessageElement === 'function') {
      try { domEl = ctx.dom.findMessageElement(floor.id); } catch (_) {}
    }
    if (!domEl) {
      const mounted = document.querySelectorAll('[data-component="MinimalMessage"]');
      const idx = floor.index - 1;
      if (mounted[idx]) domEl = mounted[idx];
    }
    if (domEl && typeof domEl.scrollIntoView === 'function') {
      domEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      domEl.classList.add('ac-new');
      setTimeout(() => domEl.classList.remove('ac-new'), 1200);
    } else {
      // Off-screen virtualized floor: show SAO Excerpt Card modal cleanly
      showSaoConfirm({
        title: `Floor ${floor.index} · ${floor.name}`,
        body: floor.preview || 'This floor is outside the current virtualized scroll window.'
      });
    }
  }

  function addCurrentBookmark() {
    const latest = state.floors[state.floors.length - 1];
    if (!latest) return;
    if (!state.bookmarks.some((b) => b.id === latest.id)) {
      state.bookmarks.unshift({
        id: latest.id,
        index: latest.index,
        name: latest.name,
        preview: latest.preview,
        ts: Date.now()
      });
      if (state.bookmarks.length > 40) state.bookmarks.pop();
      saveBookmarks();
      audio.play('gather');
      renderChroniclePanel();
    }
  }

  function renderChronicleListOnly() {
    floorListEl.textContent = '';
    const q = (floorSearchInput.value || '').trim().toLowerCase();
    const list = state.floors.filter((f) => !q || f.preview.toLowerCase().includes(q) || String(f.index).includes(q));
    const slice = list.slice(-120).reverse();
    if (!slice.length) {
      floorListEl.appendChild(el('div', { style: { fontSize: '11px', opacity: '0.6', padding: '6px' }, text: 'No floors indexed yet.' }));
      return;
    }
    for (const f of slice) {
      floorListEl.appendChild(el('button', {
        type: 'button',
        class: 'ac-floor-row' + (f.role === 'user' ? ' is-user' : ''),
        onClick: () => jumpToFloor(f)
      }, [
        el('span', { class: 'ac-floor-num', text: 'F' + f.index }),
        el('span', { class: 'ac-floor-snippet', text: f.preview || '(empty)' })
      ]));
    }
  }

  function renderChroniclePanel() {
    renderChronicleListOnly();
    resizeTowerCanvas();
    drawStoryTower();
  }

  function renderTurnIntelPanel() {
    intelBodyEl.textContent = '';
    const intel = state.intel;
    const tok = intel ? intel.tokens : { story: 0, worldInfo: 0, charPersona: 0, preset: 0, total: 0, limit: 32768 };
    const pct = Math.min(100, Math.round((tok.total / Math.max(1, tok.limit)) * 100));
    const warn = pct >= 85;
    const sum = Math.max(1, tok.total);

    // 1. Context Usage + 4-Category Segmented Token Bar
    intelBodyEl.appendChild(el('div', { class: 'ac-intel-card' }, [
      el('div', { class: 'ac-intel-title' + (warn ? ' is-warn' : '') }, [
        el('span', { text: 'CONTEXT USAGE' }),
        el('span', { text: `${pct}% · ${niceNum(tok.total)} / ${niceNum(tok.limit)}` })
      ]),
      el('div', { class: 'ac-token-bar' }, [
        el('div', { class: 'ac-tok-seg', style: { width: ((tok.story / sum) * 100) + '%', background: '#F2A922' } }),
        el('div', { class: 'ac-tok-seg', style: { width: ((tok.worldInfo / sum) * 100) + '%', background: '#7FD3DD' } }),
        el('div', { class: 'ac-tok-seg', style: { width: ((tok.charPersona / sum) * 100) + '%', background: '#A78BFA' } }),
        el('div', { class: 'ac-tok-seg', style: { width: ((tok.preset / sum) * 100) + '%', background: '#94A3B8' } })
      ]),
      el('div', { class: 'ac-tok-legend' }, [
        el('span', { text: '● Story ' + niceNum(tok.story) }),
        el('span', { text: '● World ' + niceNum(tok.worldInfo) }),
        el('span', { text: '● Char ' + niceNum(tok.charPersona) }),
        el('span', { text: '● Preset ' + niceNum(tok.preset) })
      ])
    ]));

    // 2. Triggered World Info (with #ac-peek hover/tap preview)
    const wbs = intel && Array.isArray(intel.worldBooks) ? intel.worldBooks : [];
    const wbCard = el('div', { class: 'ac-intel-card' }, [
      el('div', { class: 'ac-intel-title' }, [
        el('span', { text: 'WORLD BOOKS · 世界书' }),
        el('span', { text: String(wbs.length) })
      ])
    ]);
    if (!wbs.length) {
      wbCard.appendChild(el('div', { style: { fontSize: '11px', opacity: '0.65' }, text: 'No triggered entries this turn.' }));
    } else {
      const showWb = wbs.slice(0, 7);
      for (const entry of showWb) {
        const btn = el('button', {
          type: 'button',
          class: 'ac-wb-item',
          text: entry.name,
          onPointerEnter: (e) => showPeek(e.clientX, e.clientY, entry),
          onPointerLeave: () => { peekCard.style.display = 'none'; },
          onClick: () => showSaoConfirm({ title: `${entry.name} (${entry.worldName})`, body: entry.content || 'No preview text.' })
        });
        wbCard.appendChild(btn);
      }
      if (wbs.length > 7) {
        wbCard.appendChild(el('div', { style: { fontSize: '10.5px', opacity: '0.7', marginTop: '4px' }, text: `+${wbs.length - 7} more entries` }));
      }
    }
    intelBodyEl.appendChild(wbCard);

    // 3. Live Generation Telemetry
    const durSec = state.genStartMs ? ((Date.now() - state.genStartMs) / 1000).toFixed(1) : '0.0';
    intelBodyEl.appendChild(el('div', { class: 'ac-intel-card' }, [
      el('div', { class: 'ac-intel-title' }, [
        el('span', { text: 'TELEMETRY' }),
        el('span', { text: state.generating ? 'STREAMING' : 'READY' })
      ]),
      el('div', { style: { fontSize: '11.5px', color: 'var(--ac-text)', display: 'grid', gap: '3px' } }, [
        el('span', { text: 'Character: ' + state.characterName }),
        el('span', { text: 'Floors Indexed: ' + state.floors.length }),
        el('span', { text: `Last Gen: ${durSec}s · ${state.genCharCount} chars` })
      ])
    ]));
  }

  function showPeek(x, y, entry) {
    peekCard.textContent = '';
    peekCard.append(
      el('div', { style: { fontWeight: '700', color: 'var(--ac-amber)', marginBottom: '4px' }, text: `${entry.name} · ${entry.worldName}` }),
      el('div', { text: entry.content || '' })
    );
    peekCard.style.left = clamp(x - 315, 12, window.innerWidth - 312) + 'px';
    peekCard.style.top = clamp(y - 20, 12, window.innerHeight - 160) + 'px';
    peekCard.style.display = 'block';
  }

  // Gather floors + Turn Intel (Backend RPC first, graceful DOM fallback)
  async function refreshTurnIntel(userTriggered) {
    if (userTriggered) audio.play('gather');
    let chatId = state.chatId;
    try {
      if (ctx && ctx.composer && typeof ctx.composer.getState === 'function') {
        const cs = ctx.composer.getState();
        if (cs && cs.chatId) chatId = cs.chatId;
      }
    } catch (_) {}
    state.chatId = chatId;

    const rpcRes = await sendRpc('ac:turn-intel', { chatId });
    if (rpcRes && rpcRes.available && Array.isArray(rpcRes.floors) && rpcRes.floors.length > 0) {
      state.intel = rpcRes;
      state.floors = rpcRes.floors;
      if (rpcRes.characterName) state.characterName = rpcRes.characterName;
    } else {
      // Live DOM fallback when backend permissions are not granted
      const nodes = document.querySelectorAll('[data-component="MinimalMessage"]');
      const domFloors = [];
      let totalChars = 0;
      nodes.forEach((node, idx) => {
        const isUser = node.getAttribute('data-part') === 'user';
        const nameEl = node.querySelector('[class*="_name_"]');
        const proseEl = node.querySelector('[data-component="MessageContent"]');
        const text = (proseEl ? proseEl.textContent : node.textContent || '').replace(/\s+/g, ' ').trim();
        totalChars += text.length;
        const msgId = (ctx && ctx.dom && typeof ctx.dom.getMessageId === 'function')
          ? (ctx.dom.getMessageId(node) || ('dom_' + idx))
          : ('dom_' + idx);
        if (!isUser && nameEl && nameEl.textContent) state.characterName = nameEl.textContent.trim();
        domFloors.push({
          id: String(msgId),
          index: idx + 1,
          role: isUser ? 'user' : 'assistant',
          name: nameEl ? nameEl.textContent.trim() : (isUser ? 'You' : state.characterName),
          length: text.length,
          preview: text.slice(0, 140),
          isCheckpoint: false
        });
      });
      state.floors = domFloors;
      const estStory = Math.ceil(totalChars / 3.8);
      state.intel = {
        available: false,
        tokens: { story: estStory, worldInfo: 0, charPersona: 450, preset: 320, total: estStory + 770, limit: 32768 },
        worldBooks: []
      };
    }

    const sig = (state.chatId || state.characterName) + ':' + (state.floors[0] ? state.floors[0].id : '0');
    if (sig !== state.lastChatSignature && state.floors.length > 0) {
      const hadPrev = Boolean(state.lastChatSignature);
      state.lastChatSignature = sig;
      extractAvatarAura();
      if (hadPrev) runArriveSequence(state.characterName, state.floors.length);
    }

    renderChroniclePanel();
    renderTurnIntelPanel();
  }

  // ============================================================================
  // AUTHENTIC 3-LEVEL SAO CASCADING MENU ENGINE
  // ============================================================================
  const MENU_TREE = [
    {
      id: 'dive', label: 'Dive', icon: 'dive',
      items: [
        { id: 'link_start', label: 'Link Start', icon: 'play', meta: 'WARP', action: () => { closeSaoMenu(); runDiveSequence(); } },
        { id: 'arrive_now', label: 'Arrive Transition', icon: 'sparkles', meta: 'PLAY', action: () => { closeSaoMenu(); runArriveSequence(state.characterName, state.floors.length); } },
        { id: 'deck_ctrl',  label: '3-Face Cube Deck', icon: 'layers', meta: '3D' },
        { id: 'quick_ctrl', label: 'Quick Chain & Dial', icon: 'compass', meta: 'HUD' },
        { id: 'tour',       label: 'Guided Tour', icon: 'eye', meta: 'GUIDE', action: () => { closeSaoMenu(); runGuidedTour(); } }
      ]
    },
    {
      id: 'world', label: 'World', icon: 'world',
      items: [
        { id: 'scenes',    label: '5 World Scenes', icon: 'world', meta: () => (SCENES[state.prefs.scene] || SCENES.city).name },
        { id: 'particles', label: 'Ambience & FX', icon: 'sparkles', meta: () => state.prefs.particles.toUpperCase() },
        { id: 'parallax',  label: 'Parallax & Aura', icon: 'compass', meta: () => state.prefs.parallax ? 'ON' : 'OFF' }
      ]
    },
    {
      id: 'chronicle', label: 'Chronicle', icon: 'chronicle',
      items: [
        { id: 'open_tower', label: 'Glass Story Tower', icon: 'chronicle', meta: () => state.floors.length + 'F', action: () => { closeSaoMenu(); openSidePanel('left'); } },
        { id: 'bookmarks',  label: 'Bookmarks & Pins', icon: 'bookmark', meta: () => String(state.bookmarks.length) },
        { id: 'global_find', label: 'Global Search (/)', icon: 'search', meta: '/', action: () => { closeSaoMenu(); openGlobalFind(); } }
      ]
    },
    {
      id: 'intel', label: 'Intel', icon: 'intel',
      items: [
        { id: 'open_intel', label: 'Turn Intel Panel', icon: 'intel', meta: '本轮', action: () => { closeSaoMenu(); openSidePanel('right'); } },
        { id: 'sync_now',   label: 'Rescan Telemetry', icon: 'refresh', meta: 'RPC', action: () => { refreshTurnIntel(true); } },
        { id: 'chat_acts',  label: 'Session Actions', icon: 'play', meta: 'CHAT' }
      ]
    },
    {
      id: 'media', label: 'Media', icon: 'media',
      items: [
        { id: 'lightbox',  label: 'Portrait Lightbox', icon: 'media', meta: 'ZOOM', action: () => { closeSaoMenu(); openLatestPortraitLightbox(); } },
        { id: 'portraits', label: 'Portrait Layout', icon: 'layers', meta: () => state.prefs.portraitMode.toUpperCase() }
      ]
    },
    {
      id: 'audio', label: 'Audio', icon: 'audio',
      items: [
        { id: 'sound_cfg', label: 'Sound & Haptics', icon: 'audio', meta: () => state.prefs.sound ? 'ON' : 'MUTE' },
        { id: 'sfx_bench', label: '16-Cue SFX Bench', icon: 'sparkles', meta: 'TEST' }
      ]
    },
    {
      id: 'studio', label: 'Studio', icon: 'studio',
      items: [
        { id: 'polarity', label: 'Polarity & Moods', icon: 'eye', meta: () => state.effectiveMode.toUpperCase() },
        { id: 'glass',    label: 'Glass & Typography', icon: 'sliders', meta: () => state.prefs.blurPx + 'px' },
        { id: 'system',   label: 'Cursor, Icons & JSON', icon: 'reset', meta: 'SYS' }
      ]
    }
  ];

  function openSidePanel(side) {
    if (!state.prefs.hudSidebars) {
      state.prefs.hudSidebars = true;
      savePrefs();
    }
    if (state.isNarrow) {
      state.deckFace = side === 'left' ? -1 : 1;
    } else {
      if (side === 'left') state.prefs.leftFolded = false;
      else state.prefs.rightFolded = false;
      savePrefs();
    }
    syncHudFoldState();
    resizeTowerCanvas();
    drawStoryTower();
  }

  const saoBackdrop = el('div', { class: 'ac-sao-backdrop', onClick: () => closeSaoMenu() });
  const orbRail = el('div', { class: 'ac-orb-rail' });
  const l2Col = el('div', { id: 'ac-sao-l2', class: 'ac-cascade-col' });
  const l3Col = el('div', { id: 'ac-sao-l3', class: 'ac-cascade-col' });
  const saoStage = el('div', { class: 'ac-sao-stage' }, [orbRail, l2Col, l3Col]);
  const saoRoot = el('div', { id: 'ac-sao-root' }, [saoBackdrop, saoStage]);
  document.body.appendChild(saoRoot);
  cleanups.push(() => saoRoot.remove());

  let hoverGraceTimer = null;

  function renderOrbRail() {
    orbRail.textContent = '';
    orbRail.classList.toggle('has-active', Boolean(state.activeL1));
    for (const cat of MENU_TREE) {
      const isAct = state.activeL1 === cat.id;
      const btn = el('button', {
        type: 'button',
        class: 'ac-orb' + (isAct ? ' is-active' : ''),
        'aria-label': cat.label,
        onClick: (e) => {
          audio.play('open');
          state.activeL1 = (state.activeL1 === cat.id) ? null : cat.id;
          state.activeL2 = null;
          const rect = btn.getBoundingClientRect();
          const stageRect = saoStage.getBoundingClientRect();
          l2Col.style.setProperty('--ac-anchor-y', Math.max(24, rect.top - stageRect.top + rect.height / 2) + 'px');
          renderSaoColumns();
        }
      }, [
        svgIcon(cat.icon, 20),
        el('span', { class: 'ac-orb-tip', text: cat.label })
      ]);
      orbRail.appendChild(btn);
    }
  }

  function renderSaoColumns() {
    renderOrbRail();
    saoStage.classList.toggle('has-l3', Boolean(state.activeL2));

    // Level 2
    l2Col.textContent = '';
    const cat = MENU_TREE.find((c) => c.id === state.activeL1);
    if (!cat) {
      l2Col.classList.remove('is-open');
      l3Col.classList.remove('is-open');
      return;
    }
    l2Col.classList.add('is-open');
    const l2Surf = el('div', { class: 'ac-panel-surface' }, [
      el('div', { class: 'ac-col-head' }, [el('span', { text: cat.label })])
    ]);
    cat.items.forEach((item, idx) => {
      const metaVal = typeof item.meta === 'function' ? item.meta() : item.meta;
      const row = el('button', {
        type: 'button',
        class: 'ac-sao-row' + (state.activeL2 === item.id ? ' is-active' : ''),
        style: { '--i': String(idx) },
        onPointerEnter: () => {
          if (state.isMobile) return;
          audio.play('move');
          if (!item.action) {
            if (hoverGraceTimer) clearTimeout(hoverGraceTimer);
            state.activeL2 = item.id;
            const r = row.getBoundingClientRect();
            const sr = saoStage.getBoundingClientRect();
            l3Col.style.setProperty('--ac-anchor-y', Math.max(24, r.top - sr.top + r.height / 2) + 'px');
            renderL3(cat, item);
          }
        },
        onClick: (e) => {
          if (item.action) {
            spawnShatter(e.clientX, e.clientY);
            item.action();
            return;
          }
          audio.play('window');
          state.activeL2 = item.id;
          saoStage.classList.add('has-l3');
          const r = row.getBoundingClientRect();
          const sr = saoStage.getBoundingClientRect();
          l3Col.style.setProperty('--ac-anchor-y', Math.max(24, r.top - sr.top + r.height / 2) + 'px');
          renderL3(cat, item);
          pushHistoryLevel('l3');
        }
      }, [
        el('span', { class: 'ac-row-badge' }, [svgIcon(item.icon, 14)]),
        el('span', { text: item.label }),
        el('span', { class: 'ac-row-meta', text: metaVal || '' })
      ]);
      l2Surf.appendChild(row);
    });
    l2Col.append(el('div', { class: 'ac-hover-bridge' }), l2Surf);

    const activeItem = cat.items.find((it) => it.id === state.activeL2);
    if (activeItem && !activeItem.action) renderL3(cat, activeItem);
    else l3Col.classList.remove('is-open');
  }

  function makeToggle(label, key, onAfter) {
    const isOn = Boolean(state.prefs[key]);
    const row = el('button', {
      type: 'button',
      class: 'ac-toggle-row' + (isOn ? ' is-on' : ''),
      onClick: () => {
        state.prefs[key] = !state.prefs[key];
        audio.play(state.prefs[key] ? 'on' : 'off');
        savePrefs();
        applyAllVisualPrefs();
        if (onAfter) onAfter();
        renderSaoColumns();
      }
    }, [
      el('span', { text: label }),
      el('span', { class: 'ac-pill-state', text: isOn ? 'ON' : 'OFF' })
    ]);
    return row;
  }

  function makeSlider(label, key, min, max, step, suffix, onAfter) {
    const valNode = el('span', { class: 'ac-ctrl-val', text: String(state.prefs[key]) + (suffix || '') });
    const input = el('input', {
      type: 'range',
      class: 'ac-slider',
      min: String(min), max: String(max), step: String(step),
      value: String(state.prefs[key]),
      onInput: (e) => {
        const v = Number(e.target.value);
        state.prefs[key] = v;
        valNode.textContent = v + (suffix || '');
        audio.play('step', (v - min) / Math.max(0.001, max - min));
        applyAllVisualPrefs();
        if (onAfter) onAfter(v);
      },
      onChange: () => savePrefs()
    });
    return el('div', { class: 'ac-ctrl-group' }, [
      el('div', { class: 'ac-ctrl-label' }, [el('span', { text: label }), valNode]),
      input
    ]);
  }

  function renderL3(cat, item) {
    l3Col.textContent = '';
    l3Col.classList.add('is-open');
    const surf = el('div', { class: 'ac-panel-surface ac-l3-surface' });
    surf.appendChild(el('div', { class: 'ac-col-head' }, [
      el('button', {
        type: 'button',
        class: 'ac-back-btn',
        text: '‹ ' + cat.label,
        onClick: () => {
          audio.play('close');
          state.activeL2 = null;
          renderSaoColumns();
        }
      }),
      el('span', { text: item.label })
    ]));

    // Populate Level-3 Controls per item
    if (item.id === 'deck_ctrl') {
      surf.append(
        makeToggle('Dual Sidebars / 3-Face Deck', 'hudSidebars'),
        el('div', { class: 'ac-chip-grid', style: { marginTop: '8px' } }, [
          el('button', { class: 'ac-chip', text: 'Face -1: Chronicle', onClick: () => { closeSaoMenu(); openSidePanel('left'); } }),
          el('button', { class: 'ac-chip', text: 'Face +1: Turn Intel', onClick: () => { closeSaoMenu(); openSidePanel('right'); } })
        ]),
        makeToggle('Link Start Dive on Boot', 'diveOnBoot'),
        makeToggle('Arrive Reveal on Chat Switch', 'arriveOnSwitch')
      );
    } else if (item.id === 'quick_ctrl') {
      surf.append(
        makeToggle('Quick Vertical Chain (Right-Click)', 'quickChain'),
        makeToggle('Mobile Rotating Arc Dial', 'arcDial'),
        makeToggle('Two-Finger Swipe Down Menu', 'twoFingerGesture'),
        el('div', { class: 'ac-ctrl-group', style: { marginTop: '8px' } }, [
          el('div', { class: 'ac-ctrl-label' }, [el('span', { text: 'SAO Orb Dock Side' })]),
          el('div', { class: 'ac-chip-grid' }, ['left', 'right'].map((s) =>
            el('button', {
              class: 'ac-chip' + (state.prefs.orbSide === s ? ' is-on' : ''),
              text: s.toUpperCase(),
              onClick: () => { state.prefs.orbSide = s; savePrefs(); applyAllVisualPrefs(); renderSaoColumns(); }
            })
          ))
        ])
      );
    } else if (item.id === 'scenes') {
      const grid = el('div', { class: 'ac-chip-grid' });
      for (const [k, sc] of Object.entries(SCENES)) {
        grid.appendChild(el('button', {
          class: 'ac-chip' + (state.prefs.scene === k ? ' is-on' : ''),
          text: `${sc.name} (${sc.sub})`,
          onClick: () => {
            state.prefs.scene = k;
            audio.play('pick');
            savePrefs();
            applyAllVisualPrefs();
            renderSaoColumns();
          }
        }));
      }
      surf.appendChild(grid);
    } else if (item.id === 'particles') {
      const grid = el('div', { class: 'ac-chip-grid' });
      for (const mode of ['shards', 'petals', 'rain', 'stars', 'off']) {
        grid.appendChild(el('button', {
          class: 'ac-chip' + (state.prefs.particles === mode ? ' is-on' : ''),
          text: mode.toUpperCase(),
          onClick: () => {
            state.prefs.particles = mode;
            audio.play('pick');
            savePrefs();
            seedParticles();
            applyAllVisualPrefs();
            renderSaoColumns();
          }
        }));
      }
      surf.append(
        el('div', { class: 'ac-ctrl-group' }, [grid]),
        makeSlider('Particle Density', 'particleDensity', 0.3, 1.6, 0.1, 'x', () => seedParticles()),
        makeToggle('30FPS Battery Saver', 'batterySaver')
      );
    } else if (item.id === 'parallax') {
      surf.append(
        makeToggle('Mouse & Gyro Parallax', 'parallax'),
        makeToggle('Avatar Dominant Aura Tint', 'auraTint', () => extractAvatarAura()),
        makeToggle('Reduced Motion', 'reducedMotion')
      );
    } else if (item.id === 'bookmarks') {
      surf.appendChild(el('button', {
        class: 'ac-chip is-on',
        style: { width: '100%', textAlign: 'center', marginBottom: '8px' },
        text: '+ Pin Current Floor (Alt+B)',
        onClick: () => { addCurrentBookmark(); renderSaoColumns(); }
      }));
      if (!state.bookmarks.length) {
        surf.appendChild(el('div', { style: { fontSize: '12px', opacity: '0.7' }, text: 'No pinned floors yet.' }));
      } else {
        for (const bm of state.bookmarks.slice(0, 10)) {
          surf.appendChild(el('div', { class: 'ac-toggle-row' }, [
            el('span', {
              style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: '1' },
              text: `F${bm.index}: ${bm.preview || bm.name}`,
              onClick: () => { closeSaoMenu(); jumpToFloor(bm); }
            }),
            el('button', {
              type: 'button',
              class: 'ac-pill-state',
              text: '×',
              onClick: () => {
                state.bookmarks = state.bookmarks.filter((x) => x.id !== bm.id);
                saveBookmarks();
                renderChroniclePanel();
                renderSaoColumns();
              }
            })
          ]));
        }
      }
    } else if (item.id === 'chat_acts') {
      surf.append(
        el('button', { class: 'ac-chip', style: { width: '100%', marginBottom: '6px' }, text: 'Trigger Continue / Next', onClick: () => { closeSaoMenu(); triggerComposerAction('continue'); } }),
        el('button', { class: 'ac-chip', style: { width: '100%', marginBottom: '6px' }, text: 'Focus Mode (Alt+F)', onClick: () => { state.prefs.focusMode = !state.prefs.focusMode; savePrefs(); applyAllVisualPrefs(); } }),
        el('button', { class: 'ac-chip', style: { width: '100%' }, text: 'Jump to Latest Floor', onClick: () => { closeSaoMenu(); scrollToBottom(); } })
      );
    } else if (item.id === 'portraits') {
      const grid = el('div', { class: 'ac-chip-grid' });
      for (const m of ['full', 'compact', 'banner', 'prose']) {
        grid.appendChild(el('button', {
          class: 'ac-chip' + (state.prefs.portraitMode === m ? ' is-on' : ''),
          text: m.toUpperCase(),
          onClick: () => { state.prefs.portraitMode = m; audio.play('pick'); savePrefs(); applyAllVisualPrefs(); renderSaoColumns(); }
        }));
      }
      surf.append(grid);
    } else if (item.id === 'sound_cfg') {
      surf.append(
        makeToggle('UI Sound Effects', 'sound'),
        makeToggle('Mobile Haptics (Vibrate)', 'haptics'),
        makeToggle('Ambient Rain/Wind Bed', 'ambientBed'),
        makeSlider('Master Volume', 'soundVolume', 0.05, 1.0, 0.05, '')
      );
    } else if (item.id === 'sfx_bench') {
      const grid = el('div', { class: 'ac-chip-grid' });
      for (const cue of ['open', 'close', 'window', 'shut', 'gather', 'warp', 'dive', 'sense', 'step', 'pick', 'on', 'bad']) {
        grid.appendChild(el('button', {
          class: 'ac-chip',
          text: cue.toUpperCase(),
          onClick: () => audio.play(cue, cue === 'sense' ? 3 : 0.7)
        }));
      }
      surf.appendChild(grid);
    } else if (item.id === 'polarity') {
      const polGrid = el('div', { class: 'ac-chip-grid', style: { marginBottom: '8px' } });
      for (const pol of ['auto', 'dark', 'light']) {
        polGrid.appendChild(el('button', {
          class: 'ac-chip' + (state.prefs.polarity === pol ? ' is-on' : ''),
          text: pol.toUpperCase(),
          onClick: () => { state.prefs.polarity = pol; audio.play('pick'); savePrefs(); applyAllVisualPrefs(); renderSaoColumns(); }
        }));
      }
      const moodGrid = el('div', { class: 'ac-chip-grid' });
      for (const [k, m] of Object.entries(MOOD_PRESETS)) {
        moodGrid.appendChild(el('button', {
          class: 'ac-chip' + (state.prefs.mood === k ? ' is-on' : ''),
          text: m.label,
          onClick: () => {
            state.prefs.mood = k;
            state.prefs.polarity = m.polarity;
            audio.play('pick');
            savePrefs();
            applyAllVisualPrefs();
            renderSaoColumns();
          }
        }));
      }
      surf.append(
        el('div', { class: 'ac-ctrl-group' }, [el('div', { class: 'ac-ctrl-label' }, [el('span', { text: 'Polarity' })]), polGrid]),
        el('div', { class: 'ac-ctrl-group' }, [el('div', { class: 'ac-ctrl-label' }, [el('span', { text: 'Mood Palettes' })]), moodGrid])
      );
    } else if (item.id === 'glass') {
      surf.append(
        el('div', { class: 'ac-chip-grid', style: { marginBottom: '8px' } }, ['blur', 'solid'].map((tier) =>
          el('button', {
            class: 'ac-chip' + (state.prefs.glassTier === tier ? ' is-on' : ''),
            text: tier === 'blur' ? 'Frosted Glass' : 'Solid Crisp',
            onClick: () => { state.prefs.glassTier = tier; savePrefs(); applyAllVisualPrefs(); renderSaoColumns(); }
          })
        )),
        makeSlider('Glass Blur', 'blurPx', 0, 20, 1, 'px'),
        makeSlider('Chat Max Width', 'chatWidth', 620, 1280, 20, 'px'),
        makeSlider('Prose Font Size', 'fontSize', 13, 20, 0.5, 'px'),
        makeSlider('Prose Line Height', 'lineHeight', 1.35, 2.0, 0.05, '')
      );
    } else if (item.id === 'system') {
      const favGrid = el('div', { class: 'ac-chip-grid', style: { marginBottom: '8px' } });
      for (const fav of ['auto', 'night', 'day', 'dusk', 'neon']) {
        favGrid.appendChild(el('button', {
          class: 'ac-chip' + (state.prefs.favicon === fav ? ' is-on' : ''),
          text: fav.toUpperCase(),
          onClick: () => { state.prefs.favicon = fav; audio.play('pick'); savePrefs(); applyAllVisualPrefs(); renderSaoColumns(); }
        }));
      }
      surf.append(
        makeToggle('Crystal Cursor (Desktop)', 'cursor'),
        el('div', { class: 'ac-ctrl-group' }, [el('div', { class: 'ac-ctrl-label' }, [el('span', { text: 'Tab Favicon' })]), favGrid]),
        el('div', { class: 'ac-chip-grid' }, [
          el('button', {
            class: 'ac-chip',
            text: 'Copy Preset JSON',
            onClick: () => {
              navigator.clipboard && navigator.clipboard.writeText(JSON.stringify(state.prefs, null, 2));
              audio.play('gather');
            }
          }),
          el('button', {
            class: 'ac-chip',
            text: 'Reset Defaults',
            onClick: () => {
              showSaoConfirm({
                title: 'Reset Cardinal System',
                body: 'Restore all Aincrad menus, glass sliders, scenes, and audio preferences to defaults?',
                onConfirm: () => {
                  state.prefs = Object.assign({}, DEFAULT_PREFS);
                  savePrefs();
                  applyAllVisualPrefs();
                  renderSaoColumns();
                }
              });
            }
          })
        ])
      );
    }

    l3Col.append(el('div', { class: 'ac-hover-bridge' }), surf);
  }

  function pushHistoryLevel(lvl) {
    try {
      history.pushState({ acSao: lvl }, '');
    } catch (_) {}
  }

  function openSaoMenu(defaultCat) {
    state.menuOpen = true;
    state.activeL1 = defaultCat || state.activeL1 || 'dive';
    state.activeL2 = null;
    saoRoot.classList.add('is-open');
    renderSaoColumns();
    audio.play('open');
    pushHistoryLevel('l1');
    if (window.CloseWatcher && !state.closeWatcher) {
      try {
        const cw = new window.CloseWatcher();
        cw.onclose = () => {
          state.closeWatcher = null;
          popSaoLevel();
        };
        state.closeWatcher = cw;
      } catch (_) {}
    }
  }

  function closeSaoMenu() {
    if (!state.menuOpen) return;
    state.menuOpen = false;
    state.activeL2 = null;
    saoRoot.classList.remove('is-open');
    audio.play('close');
    if (state.closeWatcher) {
      try { state.closeWatcher.destroy(); } catch (_) {}
      state.closeWatcher = null;
    }
  }

  function popSaoLevel() {
    if (state.activeL2) {
      state.activeL2 = null;
      renderSaoColumns();
      audio.play('close');
    } else if (state.menuOpen) {
      closeSaoMenu();
    } else if (state.deckFace !== 0) {
      state.deckFace = 0;
      syncHudFoldState();
    }
  }

  window.addEventListener('popstate', () => {
    if (state.menuOpen || state.deckFace !== 0) popSaoLevel();
  });

  // Two-finger downward swipe to open authentic SAO Menu
  let twoStartY = 0, twoActive = false;
  window.addEventListener('touchstart', (e) => {
    if (!state.prefs.twoFingerGesture || e.touches.length !== 2) return;
    twoStartY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    twoActive = true;
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (!twoActive) return;
    twoActive = false;
    if (!e.changedTouches.length) return;
    const endY = e.changedTouches[0].clientY;
    if (endY - twoStartY > 52) {
      if (state.menuOpen) closeSaoMenu();
      else openSaoMenu();
    }
  }, { passive: true });

  // ============================================================================
  // QUICK SAO VERTICAL CHAIN ($ui_quick) & MOBILE ROTATING ARC DIAL ($ui_dial)
  // ============================================================================
  const quickChain = el('div', { id: 'ac-quick-chain' });
  document.body.appendChild(quickChain);
  cleanups.push(() => quickChain.remove());

  const QUICK_ACTIONS = [
    { label: 'SAO Main Menu', icon: 'dive',      fn: () => openSaoMenu() },
    { label: 'Story Tower',   icon: 'chronicle', fn: () => openSidePanel('left') },
    { label: 'Turn Intel',    icon: 'intel',     fn: () => openSidePanel('right') },
    { label: 'Bookmark Floor',icon: 'bookmark',  fn: () => addCurrentBookmark() },
    { label: 'Global Search', icon: 'search',    fn: () => openGlobalFind() },
    { label: 'Continue Chat', icon: 'play',      fn: () => triggerComposerAction('continue') }
  ];

  function openQuickChain(x, y) {
    if (!state.prefs.quickChain) return;
    quickChain.textContent = '';
    QUICK_ACTIONS.forEach((act, idx) => {
      quickChain.appendChild(el('button', {
        type: 'button',
        class: 'ac-quick-orb',
        style: { '--i': String(idx) },
        onClick: (e) => {
          e.stopPropagation();
          spawnShatter(e.clientX, e.clientY);
          closeQuickChain();
          act.fn();
        }
      }, [
        svgIcon(act.icon, 18),
        el('span', { class: 'ac-quick-label', text: act.label })
      ]));
    });
    const left = clamp(x - 22, 16, window.innerWidth - 190);
    const top = clamp(y - 22, 16, window.innerHeight - 330);
    quickChain.style.left = left + 'px';
    quickChain.style.top = top + 'px';
    quickChain.classList.add('is-open');
    audio.play('open');
  }

  function closeQuickChain() {
    quickChain.classList.remove('is-open');
  }

  window.addEventListener('contextmenu', (e) => {
    if (!state.prefs.quickChain || e.ctrlKey || e.metaKey || state.isMobile) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, a, button, [data-component="MessageContent"], #ac-sao-root')) return;
    e.preventDefault();
    openQuickChain(e.clientX, e.clientY);
  });
  window.addEventListener('click', (e) => {
    if (!quickChain.contains(e.target)) closeQuickChain();
  });

  // Mobile Rotating Curved Arc Dial (#ac-arc-dial)
  const arcDial = el('div', { id: 'ac-arc-dial', role: 'toolbar', 'aria-label': 'SAO Arc Dial' });
  document.body.appendChild(arcDial);
  cleanups.push(() => arcDial.remove());

  const DIAL_ITEMS = [
    { id: 'menu',      icon: 'dive',      label: 'SAO Menu',   fn: () => openSaoMenu() },
    { id: 'chronicle', icon: 'chronicle', label: 'Chronicle',  fn: () => toggleSidePanel('left') },
    { id: 'intel',     icon: 'intel',     label: 'Turn Intel', fn: () => toggleSidePanel('right') },
    { id: 'search',    icon: 'search',    label: 'Search',     fn: () => openGlobalFind() },
    { id: 'bookmark',  icon: 'bookmark',  label: 'Bookmark',   fn: () => addCurrentBookmark() },
    { id: 'studio',    icon: 'studio',    label: 'Studio',     fn: () => openSaoMenu('studio') }
  ];
  const dialBtns = DIAL_ITEMS.map((item) =>
    el('button', {
      type: 'button',
      class: 'ac-dial-btn',
      'aria-label': item.label,
      onClick: () => { audio.play('pick'); item.fn(); }
    }, [svgIcon(item.icon, 16)])
  );
  dialBtns.forEach((b) => arcDial.appendChild(b));

  function layoutArcDial() {
    const n = dialBtns.length;
    const spacing = 50;
    const centerX = (arcDial.clientWidth || 300) / 2;
    let closestIdx = 0, closestDist = 9999;
    for (let i = 0; i < n; i++) {
      let off = ((i * spacing + state.dialAngle) % (n * spacing));
      if (off > (n * spacing) / 2) off -= n * spacing;
      if (off < -(n * spacing) / 2) off += n * spacing;
      const dist = Math.abs(off);
      if (dist < closestDist) { closestDist = dist; closestIdx = i; }
      const yCurve = (off * off) / 2600;
      const scale = clamp(1 - dist / 260, 0.72, 1.06);
      dialBtns[i].style.transform = `translate(${(off).toFixed(1)}px, ${yCurve.toFixed(1)}px) scale(${scale.toFixed(2)})`;
      dialBtns[i].style.left = (centerX - 19) + 'px';
      dialBtns[i].style.opacity = String(clamp(1 - dist / 180, 0.2, 1));
    }
    dialBtns.forEach((b, i) => b.classList.toggle('is-center', i === closestIdx));
    if (closestIdx !== state.lastNotch) {
      state.lastNotch = closestIdx;
      audio.play('step', closestIdx / n);
    }
  }
  layoutArcDial();

  let dialDragX = 0, dialDragging = false;
  arcDial.addEventListener('pointerdown', (e) => { dialDragging = true; dialDragX = e.clientX; });
  window.addEventListener('pointermove', (e) => {
    if (!dialDragging) return;
    const dx = e.clientX - dialDragX;
    dialDragX = e.clientX;
    state.dialAngle += dx;
    layoutArcDial();
  }, { passive: true });
  window.addEventListener('pointerup', () => { dialDragging = false; });

  // ============================================================================
  // GLOBAL QUICK SEARCH (/), SCROLL-TO-BOTTOM (#ac-down), PORTRAIT LIGHTBOX, TOUR
  // ============================================================================
  const findInput = el('input', { type: 'search', class: 'ac-find-input', placeholder: 'Search SAO menus, floors, or bookmarks...' });
  const findResults = el('div', { class: 'ac-find-results' });
  const findWrap = el('div', { id: 'ac-find-wrap' }, [
    el('div', { class: 'ac-find-box' }, [findInput, findResults])
  ]);
  findWrap.addEventListener('click', (e) => { if (e.target === findWrap) closeGlobalFind(); });
  document.body.appendChild(findWrap);
  cleanups.push(() => findWrap.remove());

  function renderGlobalFind() {
    findResults.textContent = '';
    const q = (findInput.value || '').trim().toLowerCase();
    const hits = [];
    for (const cat of MENU_TREE) {
      for (const item of cat.items) {
        const txt = `${cat.label} ${item.label}`.toLowerCase();
        if (!q || txt.includes(q)) {
          hits.push({
            badge: cat.label,
            title: item.label,
            fn: () => {
              closeGlobalFind();
              if (item.action) item.action();
              else { openSaoMenu(cat.id); state.activeL2 = item.id; renderSaoColumns(); }
            }
          });
        }
      }
    }
    for (const f of state.floors.slice(-80).reverse()) {
      if (q && (f.preview.toLowerCase().includes(q) || ('f' + f.index).includes(q))) {
        hits.push({
          badge: 'F' + f.index,
          title: f.preview,
          fn: () => { closeGlobalFind(); jumpToFloor(f); }
        });
      }
    }
    for (const h of hits.slice(0, 12)) {
      findResults.appendChild(el('button', {
        type: 'button',
        class: 'ac-sao-row',
        onClick: h.fn
      }, [
        el('span', { class: 'ac-pill-state', text: h.badge }),
        el('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, text: h.title })
      ]));
    }
  }
  findInput.addEventListener('input', renderGlobalFind);

  function openGlobalFind() {
    findWrap.classList.add('is-open');
    findInput.value = '';
    renderGlobalFind();
    audio.play('window');
    setTimeout(() => findInput.focus(), 20);
  }
  function closeGlobalFind() {
    findWrap.classList.remove('is-open');
  }

  // Scroll-to-Bottom Orb (#ac-down)
  const downBtn = el('button', { id: 'ac-down', title: 'Jump to latest floor', onClick: () => scrollToBottom() }, [svgIcon('down', 18)]);
  document.body.appendChild(downBtn);
  cleanups.push(() => downBtn.remove());

  function scrollToBottom() {
    const msgs = document.querySelectorAll('[data-component="MinimalMessage"]');
    const last = msgs[msgs.length - 1];
    if (last) last.scrollIntoView({ behavior: 'smooth', block: 'end' });
    audio.play('pick');
  }

  function triggerComposerAction(kind) {
    if (kind === 'continue') {
      const btn = document.querySelector('[data-component="InputArea"] button[aria-label*="Continue"], button[title*="Continue"]');
      if (btn) { btn.click(); return; }
      if (ctx && ctx.composer && typeof ctx.composer.focus === 'function') ctx.composer.focus();
    }
  }

  // Portrait Lightbox (Double-click any portrait image)
  const lbImg = el('img', { alt: 'Portrait Preview' });
  const lightbox = el('div', { id: 'ac-lightbox' }, [lbImg]);
  let lbScale = 1, lbX = 0, lbY = 0, lbDrag = false, lbSX = 0, lbSY = 0;
  function updateLb() { lbImg.style.transform = `translate(${lbX}px, ${lbY}px) scale(${lbScale})`; }
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) { lightbox.classList.remove('is-open'); audio.play('shut'); } });
  lightbox.addEventListener('wheel', (e) => {
    e.preventDefault();
    lbScale = clamp(lbScale + (e.deltaY < 0 ? 0.14 : -0.14), 0.6, 4);
    updateLb();
  }, { passive: false });
  lbImg.addEventListener('pointerdown', (e) => { lbDrag = true; lbSX = e.clientX - lbX; lbSY = e.clientY - lbY; });
  window.addEventListener('pointermove', (e) => { if (!lbDrag) return; lbX = e.clientX - lbSX; lbY = e.clientY - lbSY; updateLb(); }, { passive: true });
  window.addEventListener('pointerup', () => { lbDrag = false; });
  document.body.appendChild(lightbox);
  cleanups.push(() => lightbox.remove());

  function openPortraitLightbox(src) {
    if (!src) return;
    lbImg.src = src;
    lbScale = 1; lbX = 0; lbY = 0;
    updateLb();
    lightbox.classList.add('is-open');
    audio.play('window');
  }
  function openLatestPortraitLightbox() {
    const img = document.querySelector('[data-component="MinimalMessage"][data-part="character"] img, [class*="_portraitSide_"] img');
    if (img && img.src) openPortraitLightbox(img.src);
    else showSaoConfirm({ title: 'Portrait Lightbox', body: 'No character portrait image is currently visible on screen.' });
  }
  document.addEventListener('dblclick', (e) => {
    const img = e.target && e.target.closest && e.target.closest('[class*="_avatar_"] img, [class*="_portraitSide_"] img');
    if (img && img.src) openPortraitLightbox(img.src);
  });

  function runGuidedTour() {
    showSaoConfirm({
      title: 'Aincrad Cardinal System v4.0',
      body: 'Tap the amber SAO orb (or two-finger swipe down / press Alt+M) for the 3-level cascading menu. Swipe from left/right edges on mobile for the 3-Face Cube Deck (Chronicle Tower & Turn Intel), or press / for Global Search.',
      onConfirm: () => {
        try { localStorage.setItem(TOUR_KEY, '1'); } catch (_) {}
        openSaoMenu('dive');
      }
    });
  }

  // ============================================================================
  // MOUNT TRIGGER ORB IN LUMIVERSE SIDEBAR / FLOAT WIDGET + EVENTS + SHORTCUTS
  // ============================================================================
  function mountSidebarTrigger() {
    const mount = document.querySelector('[data-spindle-mount="sidebar"]');
    const btn = el('button', {
      type: 'button',
      class: 'ac-sidebar-trigger',
      title: 'Aincrad: Cardinal System (Alt+M)',
      onClick: () => (state.menuOpen ? closeSaoMenu() : openSaoMenu())
    }, [svgIcon('dive', 20)]);

    if (mount) {
      mount.appendChild(btn);
      cleanups.push(() => btn.remove());
    } else if (ctx && ctx.ui && typeof ctx.ui.createFloatWidget === 'function') {
      try {
        const w = ctx.ui.createFloatWidget({
          width: 54,
          height: 54,
          snapToEdge: true,
          chromeless: true,
          touchScrollMode: 'native',
          tooltip: 'Aincrad SAO Menu (Alt+M)'
        });
        if (w && w.root) w.root.appendChild(btn);
        cleanups.push(() => { try { w.destroy && w.destroy(); } catch (_) {} });
      } catch (_) {
        btn.style.position = 'fixed';
        btn.style.left = '12px';
        btn.style.bottom = '84px';
        btn.style.zIndex = '9180';
        document.body.appendChild(btn);
        cleanups.push(() => btn.remove());
      }
    } else {
      btn.style.position = 'fixed';
      btn.style.left = '12px';
      btn.style.bottom = '84px';
      btn.style.zIndex = '9180';
      document.body.appendChild(btn);
      cleanups.push(() => btn.remove());
    }
  }
  mountSidebarTrigger();

  // Keyboard shortcuts
  const onKeyDown = (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    const typing = tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable);
    if (e.key === 'Escape') {
      if (findWrap.classList.contains('is-open')) { closeGlobalFind(); return; }
      if (lightbox.classList.contains('is-open')) { lightbox.classList.remove('is-open'); return; }
      if (quickChain.classList.contains('is-open')) { closeQuickChain(); return; }
      if (state.menuOpen || state.deckFace !== 0) { popSaoLevel(); return; }
    }
    if (e.altKey && e.key.toLowerCase() === 'm') {
      e.preventDefault();
      state.menuOpen ? closeSaoMenu() : openSaoMenu();
    } else if (e.altKey && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      addCurrentBookmark();
    } else if (e.altKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      state.prefs.focusMode = !state.prefs.focusMode;
      savePrefs();
      applyAllVisualPrefs();
    } else if (!typing && e.key === '/') {
      e.preventDefault();
      openGlobalFind();
    }
  };
  window.addEventListener('keydown', onKeyDown);
  cleanups.push(() => window.removeEventListener('keydown', onKeyDown));

  // Lumiverse Spindle Event Hooks + WakeLock + Background Tab Title Ping
  async function acquireWakeLock() {
    try {
      if (navigator.wakeLock && !state.wakeLock) {
        state.wakeLock = await navigator.wakeLock.request('screen');
      }
    } catch (_) {}
  }
  function releaseWakeLock() {
    if (state.wakeLock) {
      try { state.wakeLock.release(); } catch (_) {}
      state.wakeLock = null;
    }
  }

  if (ctx && ctx.events && typeof ctx.events.on === 'function') {
    const u1 = ctx.events.on('GENERATION_STARTED', () => {
      state.generating = true;
      state.genStartMs = Date.now();
      state.genCharCount = 0;
      acquireWakeLock();
      drawStoryTower();
      renderTurnIntelPanel();
    });
    const u2 = ctx.events.on('STREAM_TOKEN_RECEIVED', (ev) => {
      const chunk = typeof ev === 'string' ? ev : (ev && (ev.token || ev.delta || ev.text) ? String(ev.token || ev.delta || ev.text) : '');
      state.genCharCount += chunk.length;
    });
    const u3 = ctx.events.on('GENERATION_ENDED', () => {
      state.generating = false;
      releaseWakeLock();
      if (document.hidden) {
        document.title = '✦ Reply Ready · ' + state.origTitle;
      }
      refreshTurnIntel(false);
    });
    const u4 = ctx.events.on('MESSAGE_SENT', () => {
      setTimeout(() => refreshTurnIntel(false), 260);
    });
    const u5 = ctx.events.on('MESSAGE_SWIPED', () => {
      setTimeout(() => refreshTurnIntel(false), 260);
    });
    [u1, u2, u3, u4, u5].forEach((u) => { if (typeof u === 'function') cleanups.push(u); });
  }

  const onVisChange = () => {
    if (!document.hidden && document.title.startsWith('✦ Reply Ready')) {
      document.title = state.origTitle;
    }
  };
  document.addEventListener('visibilitychange', onVisChange);
  cleanups.push(() => document.removeEventListener('visibilitychange', onVisChange));

  // Periodic light sync for chat switches & scroll-to-bottom visibility
  const syncInterval = setInterval(() => {
    if (!document.hidden) refreshTurnIntel(false);
    const scroller = document.querySelector('[data-lumiverse-surface="chat-body"]');
    if (scroller) {
      const dist = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      downBtn.classList.toggle('is-show', dist > scroller.clientHeight * 0.9);
    }
  }, 4500);
  cleanups.push(() => clearInterval(syncInterval));

  // Initial boot
  applyAllVisualPrefs();
  refreshTurnIntel(false);
  if (state.prefs.diveOnBoot && !state.prefs.reducedMotion) {
    setTimeout(() => runDiveSequence(), 120);
  }

  return () => {
    releaseWakeLock();
    for (const fn of cleanups) {
      try { fn(); } catch (_) {}
    }
  };
}
