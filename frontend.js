/**
 * Aincrad: Cardinal System v1.0.0 — Lumiverse Spindle Frontend Extension
 *
 * Subsystems:
 *  1. Persistent Settings Store (localStorage + once-per-session boot guard)
 *  2. CardinalSynth (Web Audio API SAO crystalline UI SFX, zero external files)
 *  3. Link Start 5-Sense Dive-In Overlay (skippable via click or Esc, replayable)
 *  4. Live Interactive Glass Story Tower (Drawer Tab + optional Float Widget)
 *  5. Single Shared rAF Engine (3D mouse-tilt hover + polygonal glass-shard bursts)
 *  6. Cardinal Control Center Drawer Tab (live toggles, volume, replay, tower)
 *  7. Deterministic Teardown (zero leaked listeners, timers, rAF, or AudioContext)
 */

const SETTINGS_KEY = 'aincrad_cardinal_system:settings:v1';
const BOOT_SESSION_KEY = 'aincrad_cardinal_system:boot_done';

const DEFAULT_SETTINGS = Object.freeze({
  sfxEnabled: true,
  sfxVolume: 0.45,
  linkStartOnBoot: true,
  towerWidgetEnabled: true,
  tiltEnabled: true,
  shardFxEnabled: true,
  contrastPreset: 'dark', // 'dark' | 'light'
});

const CARDINAL_ICON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
  '<circle cx="12" cy="12" r="9.2" stroke-dasharray="4 3"/>' +
  '<polygon points="12,4.5 19.5,12 12,19.5 4.5,12"/>' +
  '<polygon points="12,8.4 15.6,12 12,15.6 8.4,12" fill="currentColor" stroke="none"/>' +
  '</svg>';

const EXTENSION_CSS = `
/* ============================================================================
   Aincrad: Cardinal System — Extension Scoped Styles (Zero backdrop-filter)
   ============================================================================ */
.ac-root {
  --ac-accent: var(--lumiverse-primary, var(--lumiverse-accent, #f0b964));
  --ac-cyan: #7fd3dd;
  --ac-bg: rgba(15, 22, 31, 0.94);
  --ac-surface: rgba(23, 33, 46, 0.92);
  --ac-surface-hi: rgba(31, 45, 61, 0.96);
  --ac-border: rgba(182, 214, 232, 0.18);
  --ac-border-hi: color-mix(in srgb, var(--ac-accent) 55%, rgba(255, 255, 255, 0.25));
  --ac-ink: #eef4f8;
  --ac-ink-muted: #98aebc;
  --ac-shadow: 0 12px 30px rgba(0, 0, 0, 0.48);
  --ac-shine: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  color: var(--ac-ink);
  font-family: var(--lumiverse-font-family, Inter, system-ui, -apple-system, sans-serif);
  box-sizing: border-box;
}

.ac-root[data-ac-contrast="light"] {
  --ac-accent: var(--lumiverse-primary, var(--lumiverse-accent, #e0921e));
  --ac-cyan: #04789f;
  --ac-bg: rgba(246, 250, 254, 0.96);
  --ac-surface: rgba(255, 255, 255, 0.95);
  --ac-surface-hi: rgba(237, 244, 250, 0.98);
  --ac-border: rgba(21, 35, 45, 0.15);
  --ac-border-hi: color-mix(in srgb, var(--ac-accent) 55%, rgba(21, 35, 45, 0.22));
  --ac-ink: #15232d;
  --ac-ink-muted: #526878;
  --ac-shadow: 0 12px 28px rgba(21, 35, 45, 0.14);
  --ac-shine: inset 0 1px 0 rgba(255, 255, 255, 0.95);
}

.ac-root *, .ac-root *::before, .ac-root *::after {
  box-sizing: border-box;
}

/* --- Control Center Drawer Panel --- */
.ac-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 12px 24px 12px;
  min-height: 100%;
  background: var(--ac-bg);
}

.ac-banner {
  position: relative;
  padding: 12px 14px;
  background: var(--ac-surface);
  border: 1px solid var(--ac-border);
  border-left: 3px solid var(--ac-accent);
  box-shadow: var(--ac-shine), var(--ac-shadow);
  clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
}

.ac-banner-kicker {
  font-size: 10px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ac-cyan);
  font-weight: 700;
}

.ac-banner-title {
  margin: 2px 0 0 0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--ac-ink);
}

.ac-section {
  padding: 12px;
  background: var(--ac-surface);
  border: 1px solid var(--ac-border);
  border-radius: 6px;
  box-shadow: var(--ac-shine);
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 160ms ease;
}

.ac-section:hover {
  border-color: var(--ac-border-hi);
}

.ac-section-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ac-accent);
  padding-bottom: 6px;
  border-bottom: 1px solid var(--ac-border);
}

.ac-diamond {
  display: inline-block;
  width: 8px;
  height: 8px;
  background: var(--ac-accent);
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  flex: 0 0 auto;
}

.ac-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
}

.ac-row-label {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ac-row-sub {
  font-size: 11px;
  color: var(--ac-ink-muted);
}

/* Cardinal Toggle Switch */
.ac-switch {
  position: relative;
  width: 42px;
  height: 22px;
  border-radius: 999px;
  border: 1px solid var(--ac-border-hi);
  background: rgba(120, 140, 160, 0.18);
  cursor: pointer;
  padding: 0;
  flex: 0 0 auto;
  transition: background 160ms ease, border-color 160ms ease;
}

.ac-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--ac-ink-muted);
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background 160ms ease;
}

.ac-switch[aria-checked="true"] {
  background: color-mix(in srgb, var(--ac-accent) 28%, transparent);
  border-color: var(--ac-accent);
}

.ac-switch[aria-checked="true"]::after {
  transform: translateX(20px);
  background: var(--ac-accent);
}

/* Volume Slider */
.ac-slider-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ac-slider {
  flex: 1 1 auto;
  accent-color: var(--ac-accent);
  cursor: pointer;
}

.ac-val {
  min-width: 36px;
  text-align: right;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--ac-ink-muted);
}

/* Buttons */
.ac-btn-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.ac-btn {
  flex: 1 1 auto;
  min-height: 32px;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--ac-border-hi);
  background: var(--ac-surface-hi);
  color: var(--ac-ink);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms ease, color 150ms ease;
}

.ac-btn:hover {
  border-color: var(--ac-accent);
  color: var(--ac-accent);
  transform: translateY(-1px);
}

.ac-btn-primary {
  background: var(--ac-accent);
  border-color: var(--ac-accent);
  color: #151006;
}

.ac-btn-primary:hover {
  color: #151006;
  filter: brightness(1.06);
}

.ac-seg {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.ac-seg .ac-btn[data-active="true"] {
  background: var(--ac-accent);
  border-color: var(--ac-accent);
  color: #151006;
}

/* --- Glass Story Tower (Drawer & Float Widget) --- */
.ac-tower-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--ac-bg);
  border: 1px solid var(--ac-border-hi);
  border-top: 2px solid var(--ac-accent);
  border-radius: 6px;
  box-shadow: var(--ac-shine), var(--ac-shadow);
  overflow: hidden;
}

.ac-tower-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border-bottom: 1px solid var(--ac-border);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ac-ink);
}

.ac-tower-count {
  font-variant-numeric: tabular-nums;
  color: var(--ac-cyan);
}

.ac-tower-list {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 240px;
}

.ac-tower-shell.ac-tower-float .ac-tower-list {
  max-height: none;
}

.ac-shard-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 4px 6px;
  background: transparent;
  border: 0;
  border-radius: 3px;
  cursor: pointer;
  color: var(--ac-ink-muted);
  text-align: left;
  transition: background 140ms ease, color 140ms ease;
}

.ac-shard-btn:hover {
  background: color-mix(in srgb, var(--ac-accent) 14%, transparent);
  color: var(--ac-ink);
}

.ac-shard-floor {
  min-width: 24px;
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  color: var(--ac-ink-muted);
}

.ac-shard-bar-track {
  flex: 1 1 auto;
  height: 8px;
  display: flex;
  align-items: center;
}

.ac-shard-bar {
  height: 7px;
  min-width: 18%;
  background: linear-gradient(90deg, var(--ac-cyan), var(--ac-accent));
  clip-path: polygon(0 0, 100% 0, calc(100% - 5px) 100%, 0 100%);
  opacity: 0.9;
  transition: transform 160ms ease, opacity 160ms ease;
}

.ac-shard-btn[data-mounted="false"] .ac-shard-bar {
  opacity: 0.34;
  background: linear-gradient(90deg, var(--ac-border-hi), var(--ac-ink-muted));
}

.ac-shard-btn:hover .ac-shard-bar {
  transform: scaleX(1.04);
  opacity: 1;
}

.ac-tower-status {
  padding: 5px 10px;
  font-size: 10.5px;
  color: var(--ac-ink-muted);
  border-top: 1px solid var(--ac-border);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Message highlight pulse when jumped to from Glass Story Tower */
@keyframes ac-msg-jump-pulse {
  0% { outline: 2px solid var(--lumiverse-primary, #f0b964); outline-offset: 2px; }
  100% { outline: 2px solid transparent; outline-offset: 10px; }
}

.ac-jump-highlight {
  animation: ac-msg-jump-pulse 900ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* --- Link Start 5-Sense Dive-In Overlay --- */
.ac-dive-overlay {
  position: fixed;
  inset: 0;
  z-index: 99995;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 50% 48%, #162535 0%, #090e14 68%, #04070a 100%);
  color: #eef5fa;
  font-family: var(--lumiverse-font-family, Inter, system-ui, sans-serif);
  cursor: pointer;
  user-select: none;
  overflow: hidden;
  opacity: 1;
  transition: opacity 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ac-dive-overlay.ac-dive-closing {
  opacity: 0;
  pointer-events: none;
}

.ac-dive-rings {
  position: relative;
  width: 240px;
  height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ac-dive-ring-outer,
.ac-dive-ring-inner {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
}

.ac-dive-ring-outer {
  border: 1.5px dashed rgba(240, 185, 100, 0.65);
  animation: ac-spin-cw 14s linear infinite;
}

.ac-dive-ring-inner {
  inset: 24px;
  border: 1.5px solid rgba(127, 211, 221, 0.72);
  border-top-color: transparent;
  border-bottom-color: transparent;
  animation: ac-spin-ccw 8s linear infinite;
}

.ac-dive-core {
  text-align: center;
  z-index: 2;
}

.ac-dive-title {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.28em;
  color: #f0b964;
  text-shadow: 0 0 18px rgba(240, 185, 100, 0.45);
}

.ac-dive-sub {
  margin-top: 6px;
  font-size: 10px;
  letter-spacing: 0.22em;
  color: #7fd3dd;
  text-transform: uppercase;
}

.ac-dive-senses {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 28px;
  padding: 0 18px;
  z-index: 2;
}

.ac-sense-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(15, 22, 31, 0.78);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: #96aab8;
  transition: border-color 180ms ease, color 180ms ease, transform 180ms ease;
}

.ac-sense-pill[data-ready="true"] {
  border-color: #7fd3dd;
  color: #eef5fa;
  transform: translateY(-2px);
}

.ac-sense-ok {
  font-weight: 700;
  color: #f0b964;
  opacity: 0;
  transition: opacity 180ms ease;
}

.ac-sense-pill[data-ready="true"] .ac-sense-ok {
  opacity: 1;
}

.ac-dive-hint {
  margin-top: 24px;
  font-size: 11px;
  letter-spacing: 0.14em;
  color: rgba(200, 214, 224, 0.55);
  text-transform: uppercase;
}

.ac-dive-pillars {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.ac-pillar {
  position: absolute;
  bottom: -40px;
  width: 2px;
  height: 110px;
  background: linear-gradient(180deg, transparent, rgba(127, 211, 221, 0.65), rgba(240, 185, 100, 0.8), transparent);
  animation: ac-pillar-rise 1.6s linear infinite;
}

/* --- Polygonal Glass-Shard FX Overlay --- */
.ac-fx-layer {
  position: fixed;
  inset: 0;
  z-index: 99990;
  pointer-events: none;
  overflow: hidden;
}

.ac-glass-shard {
  position: fixed;
  top: 0;
  left: 0;
  width: 14px;
  height: 14px;
  pointer-events: none;
  will-change: transform, opacity;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.72), rgba(127, 211, 221, 0.45), rgba(240, 185, 100, 0.38));
}

@keyframes ac-spin-cw {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes ac-spin-ccw {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

@keyframes ac-pillar-rise {
  0% { transform: translate3d(0, 0, 0); opacity: 0; }
  25% { opacity: 0.8; }
  100% { transform: translate3d(0, -110vh, 0); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .ac-dive-ring-outer,
  .ac-dive-ring-inner,
  .ac-pillar {
    animation: none !important;
  }
}
`;

// ---------------------------------------------------------------------------
// DOM & Theme Polarity Helpers
// ---------------------------------------------------------------------------
function resolveInjected(injected, selector) {
  if (!injected) return null;
  if (typeof injected.matches === 'function' && injected.matches(selector)) return injected;
  return typeof injected.querySelector === 'function' ? injected.querySelector(selector) || injected : injected;
}

function detectHostContrast() {
  try {
    const scheme = getComputedStyle(document.documentElement).colorScheme || '';
    if (scheme.trim() === 'light') return 'light';
    if (scheme.trim() === 'dark') return 'dark';
    const bg = getComputedStyle(document.body).backgroundColor || '';
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) {
      const r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      return lum > 0.5 ? 'light' : 'dark';
    }
  } catch {}
  return 'dark';
}

function createSectionTitle(label) {
  const heading = document.createElement('div');
  heading.className = 'ac-section-title';
  const diamond = document.createElement('span');
  diamond.className = 'ac-diamond';
  const text = document.createElement('span');
  text.textContent = label;
  heading.appendChild(diamond);
  heading.appendChild(text);
  return heading;
}

// ---------------------------------------------------------------------------
// Settings Store
// ---------------------------------------------------------------------------
function createSettingsStore() {
  let state = { ...DEFAULT_SETTINGS, contrastPreset: detectHostContrast() };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state = {
          sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : DEFAULT_SETTINGS.sfxEnabled,
          sfxVolume: typeof parsed.sfxVolume === 'number' ? Math.max(0, Math.min(1, parsed.sfxVolume)) : DEFAULT_SETTINGS.sfxVolume,
          linkStartOnBoot: typeof parsed.linkStartOnBoot === 'boolean' ? parsed.linkStartOnBoot : DEFAULT_SETTINGS.linkStartOnBoot,
          towerWidgetEnabled: typeof parsed.towerWidgetEnabled === 'boolean' ? parsed.towerWidgetEnabled : DEFAULT_SETTINGS.towerWidgetEnabled,
          tiltEnabled: typeof parsed.tiltEnabled === 'boolean' ? parsed.tiltEnabled : DEFAULT_SETTINGS.tiltEnabled,
          shardFxEnabled: typeof parsed.shardFxEnabled === 'boolean' ? parsed.shardFxEnabled : DEFAULT_SETTINGS.shardFxEnabled,
          contrastPreset: parsed.contrastPreset === 'light' || parsed.contrastPreset === 'dark' ? parsed.contrastPreset : detectHostContrast(),
        };
      }
    }
  } catch {
    // Private browsing or blocked storage fallback
  }

  const listeners = new Set();

  function save() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }

  return {
    get() {
      return state;
    },
    update(patch) {
      state = { ...state, ...patch };
      save();
      for (const fn of listeners) {
        try {
          fn(state);
        } catch {
          // Keep store resilient
        }
      }
    },
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    clear() {
      listeners.clear();
    },
  };
}

// ---------------------------------------------------------------------------
// Web Audio API SAO Crystalline UI Synthesizer
// ---------------------------------------------------------------------------
function createCardinalSynth(settingsStore, signal) {
  let audioCtx = null;
  let masterGain = null;
  let lastHoverAt = 0;

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      audioCtx = new Ctor();
      masterGain = audioCtx.createGain();
      const s = settingsStore.get();
      masterGain.gain.value = s.sfxEnabled ? s.sfxVolume : 0;
      masterGain.connect(audioCtx.destination);
    } catch {
      audioCtx = null;
    }
    return audioCtx;
  }

  function unlockOnGesture() {
    const ctx = ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (ctx && ctx.state === 'running') {
      document.removeEventListener('pointerdown', unlockOnGesture, true);
      document.removeEventListener('keydown', unlockOnGesture, true);
    }
  }

  document.addEventListener('pointerdown', unlockOnGesture, { capture: true, passive: true, signal });
  document.addEventListener('keydown', unlockOnGesture, { capture: true, passive: true, signal });

  function syncVolume(s) {
    if (!audioCtx || !masterGain || audioCtx.state === 'closed') return;
    const target = s.sfxEnabled ? Math.max(0, Math.min(1, s.sfxVolume)) : 0;
    try {
      masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.015);
    } catch {
      masterGain.gain.value = target;
    }
  }

  const unsubSettings = settingsStore.onChange(syncVolume);

  function canPlay() {
    const s = settingsStore.get();
    if (!s.sfxEnabled || s.sfxVolume <= 0) return false;
    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running') return false;
    return true;
  }

  function playTone(freqStart, freqEnd, durationSec, type, peakGain, delaySec = 0) {
    if (!canPlay()) return;
    const now = audioCtx.currentTime + delaySec;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.014, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Already disconnected
      }
    };
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  return {
    drawerOpen() {
      playTone(1046.5, 1046.5, 0.14, 'sine', 0.24, 0);
      playTone(1567.98, 1567.98, 0.18, 'triangle', 0.20, 0.055);
    },
    drawerClose() {
      playTone(1318.5, 1174.66, 0.11, 'sine', 0.18, 0);
      playTone(880.0, 783.99, 0.14, 'triangle', 0.15, 0.045);
    },
    hoverTick() {
      const now = performance.now();
      if (now - lastHoverAt < 50) return;
      lastHoverAt = now;
      playTone(2400, 2100, 0.024, 'triangle', 0.12, 0);
    },
    glassUnfold() {
      playTone(880.0, 880.0, 0.22, 'sine', 0.16, 0);
      playTone(1318.5, 1318.5, 0.24, 'triangle', 0.14, 0.025);
      playTone(1975.53, 1975.53, 0.26, 'sine', 0.10, 0.05);
    },
    messageSend() {
      playTone(880.0, 987.77, 0.09, 'sine', 0.20, 0);
      playTone(1174.66, 1318.5, 0.13, 'triangle', 0.18, 0.05);
    },
    modalConfirm() {
      playTone(1046.5, 1046.5, 0.12, 'sine', 0.18, 0);
      playTone(1318.5, 1318.5, 0.14, 'sine', 0.18, 0.055);
      playTone(1567.98, 1567.98, 0.20, 'triangle', 0.20, 0.11);
    },
    modalCancel() {
      playTone(698.46, 659.25, 0.11, 'triangle', 0.16, 0);
      playTone(587.33, 523.25, 0.14, 'sine', 0.14, 0.05);
    },
    linkStartDive() {
      if (!canPlay()) return;
      const now = audioCtx.currentTime;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240, now);
      filter.frequency.exponentialRampToValueAtTime(4600, now + 1.35);
      filter.connect(masterGain);

      const notes = [220, 329.63, 440];
      notes.forEach((n, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(n, now);
        osc.detune.setValueAtTime((idx - 1) * 7, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.06, now + 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
        osc.connect(g);
        g.connect(filter);
        osc.onended = () => {
          try { osc.disconnect(); g.disconnect(); } catch {}
        };
        osc.start(now);
        osc.stop(now + 1.7);
      });

      // Crystalline overtones
      playTone(880, 880, 0.45, 'sine', 0.14, 0.45);
      playTone(1318.5, 1318.5, 0.50, 'triangle', 0.13, 0.65);
      playTone(1760, 1760, 0.55, 'sine', 0.12, 0.85);
    },
    dispose() {
      unsubSettings();
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
      audioCtx = null;
      masterGain = null;
    },
  };
}

// ---------------------------------------------------------------------------
// Single Shared rAF Engine: 3D Hover Tilt + Polygonal Glass-Shard Bursts
// ---------------------------------------------------------------------------
function createMotionEngine(ctx, settingsStore, trackTimeout) {
  const reducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fxHost = ctx.dom.inject('body', '<div class="ac-fx-layer" aria-hidden="true"></div>', 'beforeend');
  const fxLayer = resolveInjected(fxHost, '.ac-fx-layer');
  const tiltStates = new Map(); // Element -> { rx, ry, tx, ty, active }
  const particles = [];
  let rafId = null;
  let disposed = false;

  const SHARD_POLYGONS = [
    'polygon(50% 0%, 100% 38%, 74% 100%, 8% 80%)',
    'polygon(12% 0%, 100% 18%, 62% 100%, 0% 64%)',
    'polygon(50% 0%, 96% 85%, 10% 100%)',
    'polygon(0% 20%, 82% 0%, 100% 76%, 24% 100%)',
  ];

  function ensureLoop() {
    if (disposed || rafId !== null) return;
    rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    rafId = null;
    if (disposed) return;

    let keepRunning = false;

    // 1. Smooth 3D hover tilt
    for (const [el, st] of tiltStates.entries()) {
      if (!el.isConnected) {
        tiltStates.delete(el);
        continue;
      }
      st.rx += (st.tx - st.rx) * 0.18;
      st.ry += (st.ty - st.ry) * 0.18;
      if (!st.active && Math.abs(st.rx) < 0.06 && Math.abs(st.ry) < 0.06) {
        el.style.transform = '';
        tiltStates.delete(el);
      } else {
        el.style.transform =
          `perspective(760px) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg) translateZ(3px)`;
        keepRunning = true;
      }
    }

    // 2. Polygonal glass-shard burst particles (strict 650ms expiry)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const elapsed = now - p.bornAt;
      if (elapsed >= p.lifeMs) {
        if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
        particles.splice(i, 1);
        continue;
      }
      const t = elapsed / p.lifeMs;
      const ease = 1 - Math.pow(1 - t, 3);
      const x = p.x0 + p.vx * ease;
      const y = p.y0 + p.vy * ease + 28 * t * t;
      const rot = p.rot0 + p.vrot * t;
      const scale = Math.max(0.2, 1 - t * 0.65);
      const alpha = Math.max(0, 1 - t);
      p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
      p.el.style.opacity = alpha.toFixed(3);
      keepRunning = true;
    }

    if (keepRunning) {
      ensureLoop();
    }
  }

  function bindTiltContainer(container, signal, selector = '[data-ac-tilt]') {
    if (!container) return;
    container.addEventListener(
      'pointermove',
      (e) => {
        if (!settingsStore.get().tiltEnabled || reducedMotion()) return;
        const target = e.target && e.target.closest ? e.target.closest(selector) : null;
        if (!target || !container.contains(target)) return;
        const rect = target.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        let st = tiltStates.get(target);
        if (!st) {
          st = { rx: 0, ry: 0, tx: 0, ty: 0, active: true };
          tiltStates.set(target, st);
        }
        st.tx = -ny * 7.5;
        st.ty = nx * 7.5;
        st.active = true;
        ensureLoop();
      },
      { passive: true, signal }
    );

    container.addEventListener(
      'pointerout',
      (e) => {
        const target = e.target && e.target.closest ? e.target.closest(selector) : null;
        if (!target) return;
        if (e.relatedTarget && target.contains(e.relatedTarget)) return;
        const st = tiltStates.get(target);
        if (st) {
          st.tx = 0;
          st.ty = 0;
          st.active = false;
          ensureLoop();
        }
      },
      { passive: true, signal }
    );
  }

  function spawnShardBurst(originX, originY, count = 14) {
    if (disposed || !settingsStore.get().shardFxEnabled || reducedMotion() || !fxLayer) return;
    const now = performance.now();
    const spawned = [];
    for (let i = 0; i < count; i++) {
      const shard = document.createElement('div');
      shard.className = 'ac-glass-shard';
      const size = 7 + Math.random() * 11;
      shard.style.width = `${size.toFixed(0)}px`;
      shard.style.height = `${size.toFixed(0)}px`;
      shard.style.clipPath = SHARD_POLYGONS[i % SHARD_POLYGONS.length];
      fxLayer.appendChild(shard);

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 36 + Math.random() * 88;
      const p = {
        el: shard,
        bornAt: now,
        lifeMs: 650,
        x0: originX,
        y0: originY,
        vx: Math.cos(angle) * dist,
        vy: Math.sin(angle) * dist - 14,
        rot0: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 340,
      };
      particles.push(p);
      spawned.push(p);
    }
    ensureLoop();

    // Background-tab safety sweep: guarantees zero stuck shards even if rAF pauses
    trackTimeout(() => {
      for (const p of spawned) {
        if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
        const idx = particles.indexOf(p);
        if (idx !== -1) particles.splice(idx, 1);
      }
    }, 700);
  }

  function dispose() {
    disposed = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    for (const [el] of tiltStates) {
      try { el.style.transform = ''; } catch {}
    }
    tiltStates.clear();
    for (const p of particles) {
      if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
    }
    particles.length = 0;
    if (fxHost) {
      ctx.dom.uninject(fxHost);
    }
  }

  return { bindTiltContainer, spawnShardBurst, dispose };
}

// ---------------------------------------------------------------------------
// Interactive Link Start / 5-Sense Dive-In Boot Overlay
// ---------------------------------------------------------------------------
function createLinkStartController(ctx, synth, motion, trackTimeout, signal) {
  let activeHost = null;
  let activeOverlay = null;
  let previousFocus = null;
  let keyHandler = null;

  function dismiss(playUnfold = true) {
    if (!activeHost) return;
    const host = activeHost;
    const overlay = activeOverlay;
    activeHost = null;
    activeOverlay = null;
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler, true);
      keyHandler = null;
    }
    try {
      sessionStorage.setItem(BOOT_SESSION_KEY, '1');
    } catch {}
    if (playUnfold) {
      synth.glassUnfold();
      motion.spawnShardBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 16);
    }
    if (overlay) {
      overlay.classList.add('ac-dive-closing');
    }
    trackTimeout(() => {
      ctx.dom.uninject(host);
      if (previousFocus && typeof previousFocus.focus === 'function' && previousFocus.isConnected) {
        try { previousFocus.focus({ preventScroll: true }); } catch {}
      }
      previousFocus = null;
    }, 340);
  }

  function launch(force = false) {
    if (activeHost) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!force) {
      if (prefersReduced) {
        try { sessionStorage.setItem(BOOT_SESSION_KEY, '1'); } catch {}
        return;
      }
      try {
        if (sessionStorage.getItem(BOOT_SESSION_KEY) === '1') return;
      } catch {}
    }

    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const host = ctx.dom.inject(
      'body',
      '<div class="ac-dive-overlay" role="dialog" aria-modal="true" aria-label="Link Start"></div>',
      'beforeend'
    );
    if (!host) return;
    const overlay = resolveInjected(host, '.ac-dive-overlay');
    if (!overlay) {
      ctx.dom.uninject(host);
      return;
    }
    activeHost = host;
    activeOverlay = overlay;

    // Rising light pillars
    const pillars = document.createElement('div');
    pillars.className = 'ac-dive-pillars';
    for (let i = 0; i < 12; i++) {
      const bar = document.createElement('div');
      bar.className = 'ac-pillar';
      bar.style.left = `${6 + i * 8 + (i % 3) * 1.5}%`;
      bar.style.animationDelay = `${(i * 0.14).toFixed(2)}s`;
      pillars.appendChild(bar);
    }
    overlay.appendChild(pillars);

    // Dual counter-rotating Cardinal rings + core title
    const rings = document.createElement('div');
    rings.className = 'ac-dive-rings';
    const outer = document.createElement('div');
    outer.className = 'ac-dive-ring-outer';
    const inner = document.createElement('div');
    inner.className = 'ac-dive-ring-inner';
    const core = document.createElement('div');
    core.className = 'ac-dive-core';
    const title = document.createElement('div');
    title.className = 'ac-dive-title';
    title.textContent = 'LINK START';
    const sub = document.createElement('div');
    sub.className = 'ac-dive-sub';
    sub.textContent = 'CARDINAL SYSTEM // DIVE';
    core.appendChild(title);
    core.appendChild(sub);
    rings.appendChild(outer);
    rings.appendChild(inner);
    rings.appendChild(core);
    overlay.appendChild(rings);

    // 5-Sense calibration labels
    const senses = ['TOUCH', 'HEARING', 'TASTE', 'SMELL', 'SIGHT'];
    const senseRow = document.createElement('div');
    senseRow.className = 'ac-dive-senses';
    const pills = senses.map((label) => {
      const pill = document.createElement('div');
      pill.className = 'ac-sense-pill';
      pill.setAttribute('data-ready', 'false');
      const txt = document.createElement('span');
      txt.textContent = label;
      const ok = document.createElement('span');
      ok.className = 'ac-sense-ok';
      ok.textContent = 'OK';
      pill.appendChild(txt);
      pill.appendChild(ok);
      senseRow.appendChild(pill);
      return pill;
    });
    overlay.appendChild(senseRow);

    const hint = document.createElement('div');
    hint.className = 'ac-dive-hint';
    hint.textContent = 'Click anywhere or press Esc to enter';
    overlay.appendChild(hint);

    synth.linkStartDive();

    pills.forEach((pill, idx) => {
      trackTimeout(() => {
        if (!activeHost) return;
        pill.setAttribute('data-ready', 'true');
        synth.hoverTick();
      }, 260 + idx * 320);
    });

    // Auto-complete cleanly after 2.45s
    trackTimeout(() => {
      dismiss(true);
    }, 2450);

    overlay.addEventListener('click', () => dismiss(true), { once: true, signal });
    keyHandler = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismiss(true);
      }
    };
    document.addEventListener('keydown', keyHandler, { capture: true, signal });
  }

  function dispose() {
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler, true);
      keyHandler = null;
    }
    if (activeHost) {
      ctx.dom.uninject(activeHost);
      activeHost = null;
      activeOverlay = null;
    }
    previousFocus = null;
  }

  return { launch, dismiss, dispose };
}

// ---------------------------------------------------------------------------
// Live Interactive Glass Story Tower (Drawer + Optional Float Widget)
// ---------------------------------------------------------------------------
function createStoryTower(ctx, settingsStore, synth, motion, trackTimeout, trackInterval, signal) {
  const lengthCache = new Map(); // messageId -> char length
  const renderTargets = new Set(); // { listEl, countEl, statusEl }
  let floatWidget = null;
  let floatAvailable = true;
  let observer = null;
  let observedNode = null;
  let refreshTimer = null;

  function buildTowerShell(isFloat) {
    const shell = document.createElement('div');
    shell.className = 'ac-root ac-tower-shell' + (isFloat ? ' ac-tower-float' : '');
    shell.setAttribute('data-ac-contrast', settingsStore.get().contrastPreset);
    shell.setAttribute('data-ac-tilt', '1');

    const header = document.createElement('div');
    header.className = 'ac-tower-header';
    const title = document.createElement('span');
    title.textContent = 'Glass Story Tower';
    const countEl = document.createElement('span');
    countEl.className = 'ac-tower-count';
    countEl.textContent = '0F';
    header.appendChild(title);
    header.appendChild(countEl);

    const listEl = document.createElement('div');
    listEl.className = 'ac-tower-list';

    const statusEl = document.createElement('div');
    statusEl.className = 'ac-tower-status';
    statusEl.textContent = 'Click a floor shard to jump';

    shell.appendChild(header);
    shell.appendChild(listEl);
    shell.appendChild(statusEl);

    // Single delegated listeners on listEl (zero per-button listener churn)
    listEl.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('button[data-floor-id]') : null;
      if (!btn) return;
      jumpToMessage(btn.dataset.floorId, Number(btn.dataset.floorNum));
    }, { signal });

    listEl.addEventListener('pointerenter', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('button[data-floor-id]') : null;
      if (btn) synth.hoverTick();
    }, { capture: true, passive: true, signal });

    const target = { shell, listEl, countEl, statusEl };
    renderTargets.add(target);
    motion.bindTiltContainer(shell, signal);
    return target;
  }

  function ensureObserver() {
    const latestId = ctx.messages && typeof ctx.messages.getLatestMessageId === 'function'
      ? ctx.messages.getLatestMessageId()
      : null;
    if (!latestId) return;
    const el = ctx.dom.findMessageElement(latestId);
    const parent = el && el.parentElement ? el.parentElement : null;
    if (!parent || parent === observedNode) return;
    if (observer) observer.disconnect();
    observedNode = parent;
    observer = new MutationObserver(() => scheduleRefresh());
    observer.observe(parent, { childList: true });
  }

  function setStatus(msg) {
    for (const t of renderTargets) {
      t.statusEl.textContent = msg;
    }
  }

  function jumpToMessage(id, floorNum) {
    const el = ctx.dom.findMessageElement(id);
    if (el) {
      synth.glassUnfold();
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('ac-jump-highlight');
      void el.offsetWidth;
      el.classList.add('ac-jump-highlight');
      trackTimeout(() => el.classList.remove('ac-jump-highlight'), 950);
      setStatus(`Jumped to Floor ${floorNum}F`);
    } else {
      synth.modalCancel();
      setStatus(`Floor ${floorNum}F is outside virtualizer window`);
    }
  }

  let lastSignature = '';

  function render(force = false) {
    refreshTimer = null;
    if (document.hidden || renderTargets.size === 0) return;
    ensureObserver();
    const ids = ctx.messages && typeof ctx.messages.listMessageIds === 'function'
      ? ctx.messages.listMessageIds()
      : [];

    const startIdx = Math.max(0, ids.length - 120);
    const mountedFlags = [];
    let sigParts = `${ids.length}|${ids[startIdx] || ''}|${ids[ids.length - 1] || ''}|`;

    for (let i = ids.length - 1; i >= startIdx; i--) {
      const id = ids[i];
      const el = ctx.dom.findMessageElement(id); // Single lookup per visible floor
      const isMounted = Boolean(el);
      mountedFlags.push(isMounted);
      sigParts += isMounted ? '1' : '0';
      if (el) {
        const len = (el.textContent || '').trim().length;
        if (len > 0) lengthCache.set(id, len);
      }
    }

    if (!force && sigParts === lastSignature) return;
    lastSignature = sigParts;

    for (const target of renderTargets) {
      target.countEl.textContent = `${ids.length}F`;

      if (ids.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'ac-row-sub';
        empty.style.padding = '8px 2px';
        empty.textContent = 'Open a chat to build the tower.';
        target.listEl.replaceChildren(empty);
        continue;
      }

      const frag = document.createDocumentFragment();
      let flagIdx = 0;
      for (let i = ids.length - 1; i >= startIdx; i--) {
        const id = ids[i];
        const floorNum = i + 1;
        const mounted = mountedFlags[flagIdx++];
        const len = lengthCache.get(id) || 120;
        const widthPct = Math.max(24, Math.min(100, Math.round(24 + Math.log10(Math.max(10, len)) * 22)));

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ac-shard-btn';
        btn.dataset.floorId = id;
        btn.dataset.floorNum = String(floorNum);
        btn.setAttribute('data-mounted', mounted ? 'true' : 'false');
        btn.title = `Floor ${floorNum}F (${mounted ? 'mounted' : 'off-screen'})`;

        const fl = document.createElement('span');
        fl.className = 'ac-shard-floor';
        fl.textContent = `${floorNum}F`;

        const track = document.createElement('span');
        track.className = 'ac-shard-bar-track';
        const bar = document.createElement('span');
        bar.className = 'ac-shard-bar';
        bar.style.width = `${widthPct}%`;
        track.appendChild(bar);

        btn.appendChild(fl);
        btn.appendChild(track);
        frag.appendChild(btn);
      }
      target.listEl.replaceChildren(frag);
    }
  }

  function scheduleRefresh() {
    if (refreshTimer !== null) return;
    refreshTimer = trackTimeout(render, 120);
  }

  function syncFloatWidget(enabled) {
    if (!enabled) {
      if (floatWidget) {
        try { floatWidget.setVisible(false); } catch {}
      }
      return;
    }

    if (floatWidget) {
      try { floatWidget.setVisible(true); } catch {}
      scheduleRefresh();
      return;
    }

    if (!ctx.ui || typeof ctx.ui.createFloatWidget !== 'function') {
      floatAvailable = false;
      return;
    }

    try {
      const startX = Math.max(16, (window.innerWidth || 1024) - 196);
      floatWidget = ctx.ui.createFloatWidget({
        width: 176,
        height: 310,
        initialPosition: { x: startX, y: 112 },
        snapToEdge: true,
        tooltip: 'Aincrad Glass Story Tower',
        chromeless: true,
      });
      if (typeof floatWidget.setTouchScrollMode === 'function') {
        floatWidget.setTouchScrollMode('native');
      }
      const target = buildTowerShell(true);
      floatWidget.root.appendChild(target.shell);
      scheduleRefresh();
    } catch {
      floatAvailable = false;
      floatWidget = null;
    }
  }

  function syncContrast(preset) {
    for (const t of renderTargets) {
      t.shell.setAttribute('data-ac-contrast', preset);
    }
  }

  // Low-frequency fallback sync while active
  trackInterval(() => {
    if (renderTargets.size > 0) scheduleRefresh();
  }, 2500);

  function dispose() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    observedNode = null;
    if (floatWidget) {
      try { floatWidget.destroy(); } catch {}
      floatWidget = null;
    }
    renderTargets.clear();
    lengthCache.clear();
  }

  return {
    buildTowerShell,
    scheduleRefresh,
    syncFloatWidget,
    syncContrast,
    isFloatAvailable: () => floatAvailable,
    dispose,
  };
}

// ---------------------------------------------------------------------------
// Main Spindle Frontend Lifecycle
// ---------------------------------------------------------------------------
let activeTeardown = null;

export function setup(ctx) {
  // Prevent duplicate initialization
  if (activeTeardown) {
    teardown();
  }

  let disposed = false;
  const abortController = new AbortController();
  const { signal } = abortController;
  const timeouts = new Set();
  const intervals = new Set();
  const unsubs = [];

  function trackTimeout(fn, ms) {
    const id = setTimeout(() => {
      timeouts.delete(id);
      if (!disposed) fn();
    }, ms);
    timeouts.add(id);
    return id;
  }

  function trackInterval(fn, ms) {
    const id = setInterval(() => {
      if (!disposed) fn();
    }, ms);
    intervals.add(id);
    return id;
  }

  const settingsStore = createSettingsStore();
  const removeStyle = ctx.dom.addStyle(EXTENSION_CSS);
  const synth = createCardinalSynth(settingsStore, signal);
  const motion = createMotionEngine(ctx, settingsStore, trackTimeout);
  const linkStart = createLinkStartController(ctx, synth, motion, trackTimeout, signal);
  const tower = createStoryTower(ctx, settingsStore, synth, motion, trackTimeout, trackInterval, signal);

  // Register Cardinal System Control Center Drawer Tab (Free Tier)
  const drawerTab = ctx.ui.registerDrawerTab({
    id: 'cardinal_control',
    title: 'Cardinal System',
    shortName: 'Cardinal',
    description: 'Aincrad SFX, Link Start Dive-In, Glass Story Tower & 3D Glass FX',
    keywords: ['aincrad', 'sao', 'cardinal', 'tower', 'sfx', 'link start'],
    headerTitle: 'Cardinal System',
    iconSvg: CARDINAL_ICON_SVG,
  });

  const panelRoot = document.createElement('div');
  panelRoot.className = 'ac-root ac-panel';
  panelRoot.setAttribute('data-ac-contrast', settingsStore.get().contrastPreset);
  drawerTab.root.appendChild(panelRoot);
  motion.bindTiltContainer(panelRoot, signal);

  function makeToggleRow(id, label, sub, initialVal, onToggle) {
    const row = document.createElement('div');
    row.className = 'ac-row';
    const left = document.createElement('div');
    left.className = 'ac-row-label';
    const lbl = document.createElement('span');
    lbl.textContent = label;
    left.appendChild(lbl);
    if (sub) {
      const subEl = document.createElement('span');
      subEl.className = 'ac-row-sub';
      subEl.textContent = sub;
      left.appendChild(subEl);
    }
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.id = id;
    sw.className = 'ac-switch';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', initialVal ? 'true' : 'false');
    sw.setAttribute('aria-label', label);
    sw.addEventListener('click', () => {
      const next = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', next ? 'true' : 'false');
      onToggle(next);
    }, { signal });
    row.appendChild(left);
    row.appendChild(sw);
    return { row, sw };
  }

  // Banner
  const banner = document.createElement('div');
  banner.className = 'ac-banner';
  banner.setAttribute('data-ac-tilt', '1');
  const kicker = document.createElement('div');
  kicker.className = 'ac-banner-kicker';
  kicker.textContent = 'AINCRAD // SPINDLE ENGINE v1.0';
  const bTitle = document.createElement('div');
  bTitle.className = 'ac-banner-title';
  bTitle.textContent = 'Cardinal Control Center';
  banner.appendChild(kicker);
  banner.appendChild(bTitle);
  panelRoot.appendChild(banner);

  // Section 1: Audio SFX
  const secAudio = document.createElement('section');
  secAudio.className = 'ac-section';
  secAudio.setAttribute('data-ac-tilt', '1');
  secAudio.appendChild(createSectionTitle('Crystalline UI Audio'));

  const s0 = settingsStore.get();
  secAudio.appendChild(
    makeToggleRow('ac-toggle-sfx', 'SAO UI Sound Effects', 'Web Audio synthesized chimes', s0.sfxEnabled, (v) => {
      settingsStore.update({ sfxEnabled: v });
      if (v) synth.modalConfirm();
    }).row
  );

  const volWrap = document.createElement('div');
  volWrap.className = 'ac-slider-wrap';
  const volSlider = document.createElement('input');
  volSlider.type = 'range';
  volSlider.min = '0';
  volSlider.max = '100';
  volSlider.value = String(Math.round(s0.sfxVolume * 100));
  volSlider.className = 'ac-slider';
  volSlider.setAttribute('aria-label', 'SFX Volume');
  const volVal = document.createElement('span');
  volVal.className = 'ac-val';
  volVal.textContent = `${Math.round(s0.sfxVolume * 100)}%`;
  volSlider.addEventListener('input', () => {
    const pct = Number(volSlider.value);
    volVal.textContent = `${pct}%`;
    settingsStore.update({ sfxVolume: pct / 100 });
  }, { signal });
  volWrap.appendChild(volSlider);
  volWrap.appendChild(volVal);
  secAudio.appendChild(volWrap);

  const audioBtns = document.createElement('div');
  audioBtns.className = 'ac-btn-row';
  const testChimeBtn = document.createElement('button');
  testChimeBtn.type = 'button';
  testChimeBtn.className = 'ac-btn';
  testChimeBtn.textContent = 'Test Chime';
  testChimeBtn.addEventListener('click', () => {
    synth.modalConfirm();
    const r = testChimeBtn.getBoundingClientRect();
    motion.spawnShardBurst(r.left + r.width / 2, r.top + r.height / 2, 10);
  }, { signal });
  audioBtns.appendChild(testChimeBtn);
  secAudio.appendChild(audioBtns);
  panelRoot.appendChild(secAudio);

  // Section 2: Dive-In & Motion FX
  const secFx = document.createElement('section');
  secFx.className = 'ac-section';
  secFx.setAttribute('data-ac-tilt', '1');
  secFx.appendChild(createSectionTitle('Dive-In & Kinetic FX'));

  secFx.appendChild(
    makeToggleRow('ac-toggle-boot', 'Link Start on Boot', 'Once per session (click/Esc skips)', s0.linkStartOnBoot, (v) => {
      settingsStore.update({ linkStartOnBoot: v });
      synth.hoverTick();
    }).row
  );
  secFx.appendChild(
    makeToggleRow('ac-toggle-tilt', '3D Mouse-Tilt Hover', 'Single shared rAF physics loop', s0.tiltEnabled, (v) => {
      settingsStore.update({ tiltEnabled: v });
      synth.hoverTick();
    }).row
  );
  secFx.appendChild(
    makeToggleRow('ac-toggle-shards', 'Glass-Shard Burst FX', 'Auto-cleaned 650ms transitions', s0.shardFxEnabled, (v) => {
      settingsStore.update({ shardFxEnabled: v });
      synth.hoverTick();
    }).row
  );
  secFx.appendChild(
    makeToggleRow('ac-toggle-tower', 'Floating Story Tower', 'Draggable widget (requires ui_panels)', s0.towerWidgetEnabled, (v) => {
      settingsStore.update({ towerWidgetEnabled: v });
      tower.syncFloatWidget(v);
      synth.glassUnfold();
    }).row
  );

  const fxBtnRow = document.createElement('div');
  fxBtnRow.className = 'ac-btn-row';
  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'ac-btn ac-btn-primary';
  replayBtn.textContent = 'Replay Link Start';
  replayBtn.addEventListener('click', () => linkStart.launch(true), { signal });
  fxBtnRow.appendChild(replayBtn);
  secFx.appendChild(fxBtnRow);
  panelRoot.appendChild(secFx);

  // Section 3: Contrast Preset
  const secContrast = document.createElement('section');
  secContrast.className = 'ac-section';
  secContrast.appendChild(createSectionTitle('Cardinal Glass Contrast'));

  const seg = document.createElement('div');
  seg.className = 'ac-seg';
  const btnDark = document.createElement('button');
  btnDark.type = 'button';
  btnDark.className = 'ac-btn';
  btnDark.textContent = 'Dark Obsidian';
  btnDark.setAttribute('data-active', s0.contrastPreset === 'dark' ? 'true' : 'false');

  const btnLight = document.createElement('button');
  btnLight.type = 'button';
  btnLight.className = 'ac-btn';
  btnLight.textContent = 'Light Porcelain';
  btnLight.setAttribute('data-active', s0.contrastPreset === 'light' ? 'true' : 'false');

  function applyContrast(preset) {
    settingsStore.update({ contrastPreset: preset });
    panelRoot.setAttribute('data-ac-contrast', preset);
    btnDark.setAttribute('data-active', preset === 'dark' ? 'true' : 'false');
    btnLight.setAttribute('data-active', preset === 'light' ? 'true' : 'false');
    tower.syncContrast(preset);
    synth.glassUnfold();
  }

  btnDark.addEventListener('click', () => applyContrast('dark'), { signal });
  btnLight.addEventListener('click', () => applyContrast('light'), { signal });
  seg.appendChild(btnDark);
  seg.appendChild(btnLight);
  secContrast.appendChild(seg);
  panelRoot.appendChild(secContrast);

  // Section 4: Embedded Live Glass Story Tower
  const embeddedTower = tower.buildTowerShell(false);
  panelRoot.appendChild(embeddedTower.shell);

  // Wire Lumiverse Host UI Events (Drawer, Settings, Mobile Keyboard)
  if (ctx.ui && ctx.ui.events) {
    if (typeof ctx.ui.events.onDrawerChange === 'function') {
      unsubs.push(
        ctx.ui.events.onDrawerChange(({ open }) => {
          if (open) {
            synth.drawerOpen();
            motion.spawnShardBurst(72, Math.min(window.innerHeight * 0.35, 260), 12);
            tower.scheduleRefresh();
          } else {
            synth.drawerClose();
          }
        })
      );
    }

    if (typeof ctx.ui.events.onSettingsChange === 'function') {
      unsubs.push(
        ctx.ui.events.onSettingsChange(({ open }) => {
          if (open) {
            synth.glassUnfold();
            motion.spawnShardBurst(window.innerWidth * 0.5, window.innerHeight * 0.35, 14);
          } else {
            synth.drawerClose();
          }
        })
      );
    }

    if (typeof ctx.ui.events.onKeyboardChange === 'function') {
      unsubs.push(
        ctx.ui.events.onKeyboardChange(({ visible, insetBottom }) => {
          panelRoot.style.paddingBottom = visible ? `${Math.max(24, insetBottom + 16)}px` : '24px';
        })
      );
    }
  }

  // Wire Lumiverse Chat Lifecycle Events for SFX + Live Story Tower Sync
  if (ctx.events && typeof ctx.events.on === 'function') {
    const syncEvents = ['MESSAGE_SENT', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'CHAT_CHANGED', 'CHAT_SWITCHED', 'GENERATION_ENDED'];
    for (const ev of syncEvents) {
      try {
        unsubs.push(
          ctx.events.on(ev, () => {
            if (ev === 'MESSAGE_SENT') synth.messageSend();
            tower.scheduleRefresh();
          })
        );
      } catch {
        // Ignore unsupported event names gracefully
      }
    }
  }

  if (typeof drawerTab.onActivate === 'function') {
    unsubs.push(drawerTab.onActivate(() => tower.scheduleRefresh()));
  }

  // Host Interaction Polish: Delegated Sidebar SFX + Landing Card 3D Tilt + Shortcuts
  motion.bindTiltContainer(
    document.body,
    signal,
    '[data-component="LandingPageChats"] > [data-virtual-grid] > div:not([data-index]) [class*="_card_"]'
  );

  document.addEventListener(
    'pointerenter',
    (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (
        target.closest('[data-spindle-mount="sidebar"] button') ||
        target.closest('[data-component="LandingPageChats"] [class*="_card_"]')
      ) {
        synth.hoverTick();
      }
    },
    { capture: true, passive: true, signal }
  );

  document.addEventListener(
    'click',
    (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (target.closest('[data-spindle-mount="sidebar"] button')) {
        synth.glassUnfold();
      }
    },
    { capture: true, passive: true, signal }
  );

  document.addEventListener(
    'keydown',
    (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target;
      const tag = t && t.tagName ? t.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      const k = (e.key || '').toLowerCase();
      if (k === 'c') {
        e.preventDefault();
        const next = !settingsStore.get().towerWidgetEnabled;
        settingsStore.update({ towerWidgetEnabled: next });
        const sw = document.getElementById('ac-toggle-tower');
        if (sw) sw.setAttribute('aria-checked', next ? 'true' : 'false');
        tower.syncFloatWidget(next);
        synth.glassUnfold();
      } else if (k === 'l') {
        e.preventDefault();
        linkStart.launch(true);
      }
    },
    { signal }
  );

  // Initialize Float Widget & Boot Sequence
  tower.syncFloatWidget(settingsStore.get().towerWidgetEnabled);
  tower.scheduleRefresh();
  if (settingsStore.get().linkStartOnBoot) {
    trackTimeout(() => linkStart.launch(false), 180);
  }

  // Deterministic Reverse-Order Cleanup
  activeTeardown = () => {
    disposed = true;
    for (const id of timeouts) clearTimeout(id);
    timeouts.clear();
    for (const id of intervals) clearInterval(id);
    intervals.clear();
    abortController.abort();
    for (const unsub of unsubs) {
      try { if (typeof unsub === 'function') unsub(); } catch {}
    }
    unsubs.length = 0;
    linkStart.dispose();
    tower.dispose();
    motion.dispose();
    try { drawerTab.destroy(); } catch {}
    synth.dispose();
    settingsStore.clear();
    try { removeStyle(); } catch {}
    try { ctx.dom.cleanup(); } catch {}
  };

  return () => teardown();
}

export function teardown() {
  if (activeTeardown) {
    const fn = activeTeardown;
    activeTeardown = null;
    fn();
  }
}