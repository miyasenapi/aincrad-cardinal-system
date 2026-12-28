// Aincrad: Cardinal System v4.0.0 — Lumiverse Spindle Backend Bridge
// Static-scanner safe: uses strictly scoped spindle.* APIs only.

let _spindle = null;
let _unsubs = [];

function safeStr(val, maxLen) {
  const s = typeof val === 'string' ? val : (val == null ? '' : String(val));
  const clean = s.replace(/\s+/g, ' ').trim();
  return maxLen && clean.length > maxLen ? clean.slice(0, maxLen) + '...' : clean;
}

function estimateTokens(text) {
  if (!text) return 0;
  const s = String(text);
  let cjk = 0;
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) > 0x2e80) cjk++;
  }
  const nonCjk = s.length - cjk;
  return Math.max(1, Math.ceil(cjk * 1.4 + nonCjk / 3.8));
}

async function countMessagesSafe(spindle, msgs) {
  try {
    if (spindle && spindle.tokens && typeof spindle.tokens.countMessages === 'function') {
      const res = await spindle.tokens.countMessages(msgs);
      if (typeof res === 'number') return res;
      if (res && typeof res.total === 'number') return res.total;
      if (res && typeof res.tokens === 'number') return res.tokens;
    }
  } catch (_) {}
  let sum = 0;
  for (const m of msgs) sum += estimateTokens(m && m.content ? m.content : '');
  return sum;
}

async function buildTurnIntel(spindle, payload) {
  const out = {
    available: true,
    chatId: payload && payload.chatId ? String(payload.chatId) : null,
    characterName: null,
    floors: [],
    totalFloors: 0,
    tokens: {
      story: 0,
      worldInfo: 0,
      charPersona: 0,
      preset: 0,
      total: 0,
      limit: 32768
    },
    worldBooks: [],
    permissions: {
      chats: false,
      worldBooks: false,
      characters: false,
      presets: false
    }
  };

  try {
    if (!out.chatId && spindle.chats && typeof spindle.chats.getActive === 'function') {
      const active = await spindle.chats.getActive();
      if (active && active.id) out.chatId = String(active.id);
      if (active && active.characterName) out.characterName = safeStr(active.characterName, 80);
    }
  } catch (_) {}

  // 1. Full chat messages for Story Tower (even virtualized off-screen messages)
  if (out.chatId && spindle.chat && typeof spindle.chat.getMessages === 'function') {
    try {
      const rawMsgs = await spindle.chat.getMessages(out.chatId, { limit: 350, light: true });
      const list = Array.isArray(rawMsgs) ? rawMsgs : (rawMsgs && Array.isArray(rawMsgs.messages) ? rawMsgs.messages : []);
      out.permissions.chats = true;
      out.totalFloors = list.length;

      const tokenBatch = [];
      for (let i = 0; i < list.length; i++) {
        const m = list[i] || {};
        const text = typeof m.content === 'string' ? m.content
          : (typeof m.mes === 'string' ? m.mes : (typeof m.text === 'string' ? m.text : ''));
        const role = (m.is_user || m.role === 'user' || m.sender === 'user') ? 'user' : 'assistant';
        const id = m.id != null ? String(m.id) : ('floor_' + i);
        out.floors.push({
          id,
          index: i + 1,
          role,
          name: safeStr(m.name || (role === 'user' ? 'You' : (out.characterName || 'Character')), 40),
          length: text.length,
          preview: safeStr(text, 140),
          isCheckpoint: Boolean(m.extra && (m.extra.bookmark_link || m.extra.checkpoint))
        });
        tokenBatch.push({ role, content: text });
      }
      out.tokens.story = await countMessagesSafe(spindle, tokenBatch);
    } catch (_) {}
  }

  // 2. Triggered World Books / Lorebooks
  if (out.chatId && spindle.world_books && typeof spindle.world_books.resolveForChat === 'function') {
    try {
      const wbRes = await spindle.world_books.resolveForChat(out.chatId, { reserveTokens: 0 });
      out.permissions.worldBooks = true;
      const entries = Array.isArray(wbRes) ? wbRes
        : (wbRes && Array.isArray(wbRes.entries) ? wbRes.entries
        : (wbRes && Array.isArray(wbRes.triggered) ? wbRes.triggered : []));
      let wbTokens = 0;
      for (let i = 0; i < entries.length; i++) {
        const e = entries[i] || {};
        const content = safeStr(e.content || e.text || '', 600);
        wbTokens += estimateTokens(content);
        if (i < 16) {
          out.worldBooks.push({
            name: safeStr(e.comment || e.name || e.title || ('Entry #' + (i + 1)), 64),
            worldName: safeStr(e.bookName || e.worldName || e.world || 'World Book', 48),
            keys: Array.isArray(e.keys) ? e.keys.slice(0, 5).join(', ') : safeStr(e.key || '', 60),
            content
          });
        }
      }
      out.tokens.worldInfo = wbTokens;
    } catch (_) {}
  }

  // 3. Character & Persona / Preset token estimates
  try {
    if (spindle.characters && typeof spindle.characters.getActive === 'function') {
      const ch = await spindle.characters.getActive();
      if (ch) {
        out.permissions.characters = true;
        if (!out.characterName && ch.name) out.characterName = safeStr(ch.name, 80);
        const charBlob = [ch.description, ch.personality, ch.scenario, ch.mes_example, ch.system_prompt].filter(Boolean).join('\n');
        out.tokens.charPersona += estimateTokens(charBlob);
      }
    }
  } catch (_) {}

  try {
    if (spindle.personas && typeof spindle.personas.getActive === 'function') {
      const p = await spindle.personas.getActive();
      if (p) {
        out.tokens.charPersona += estimateTokens([p.name, p.description].filter(Boolean).join('\n'));
      }
    }
  } catch (_) {}

  try {
    if (spindle.presets && typeof spindle.presets.getActive === 'function') {
      const pr = await spindle.presets.getActive();
      if (pr) {
        out.permissions.presets = true;
        if (typeof pr.max_context === 'number' && pr.max_context > 512) {
          out.tokens.limit = pr.max_context;
        } else if (typeof pr.context_length === 'number' && pr.context_length > 512) {
          out.tokens.limit = pr.context_length;
        }
        const promptBlocks = Array.isArray(pr.prompts) ? pr.prompts : [];
        let pText = '';
        for (const b of promptBlocks) {
          if (b && b.enabled !== false && b.content) pText += '\n' + b.content;
        }
        out.tokens.preset = estimateTokens(pText);
      }
    }
  } catch (_) {}

  out.tokens.total = out.tokens.story + out.tokens.worldInfo + out.tokens.charPersona + out.tokens.preset;
  return out;
}

async function handlePrefsLoad(spindle) {
  try {
    const store = spindle.userStorage || spindle.storage;
    if (store && typeof store.getJson === 'function') {
      const data = await store.getJson('cardinal_v4_prefs.json');
      if (data && typeof data === 'object') return { ok: true, data };
    }
  } catch (_) {}
  return { ok: false, data: null };
}

async function handlePrefsSave(spindle, payload) {
  try {
    const store = spindle.userStorage || spindle.storage;
    if (store && typeof store.setJson === 'function' && payload && typeof payload === 'object') {
      await store.setJson('cardinal_v4_prefs.json', payload);
      return { ok: true };
    }
  } catch (_) {}
  return { ok: false };
}

export async function setup(spindle) {
  _spindle = spindle;
  _unsubs = [];

  const reply = (type, reqId, data) => {
    try {
      if (typeof spindle.sendToFrontend === 'function') {
        spindle.sendToFrontend({ type, reqId, data });
      }
    } catch (_) {}
  };

  const onMessage = async (msg) => {
    if (!msg || typeof msg !== 'object') return;
    const { type, reqId, payload } = msg;
    if (type === 'ac:turn-intel') {
      const intel = await buildTurnIntel(spindle, payload || {});
      reply('ac:turn-intel:res', reqId, intel);
    } else if (type === 'ac:load-prefs') {
      const res = await handlePrefsLoad(spindle);
      reply('ac:load-prefs:res', reqId, res);
    } else if (type === 'ac:save-prefs') {
      const res = await handlePrefsSave(spindle, payload);
      reply('ac:save-prefs:res', reqId, res);
    }
  };

  if (typeof spindle.onFrontendMessage === 'function') {
    const u = spindle.onFrontendMessage(onMessage);
    if (typeof u === 'function') _unsubs.push(u);
  }

  return () => {
    teardown();
  };
}

export function teardown() {
  for (const u of _unsubs) {
    try { u(); } catch (_) {}
  }
  _unsubs = [];
  _spindle = null;
}
