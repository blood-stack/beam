import {
  defaults,
  confText,
  damageAdd,
} from './model.mjs';

const STAGE_W = 1280;
const STAGE_H = 720;

const windowDefs = [
  {
    id: 'term',
    name: 'fish — 122×36',
    kind: 'terminal',
    x: 56,
    y: 82,
    w: 604,
    h: 404,
    content: [
      ['dim', 'dev@beam ~/c/b/beam'],
      ['cmd', 'blood check'],
      ['out', 'ok: check'],
      ['cmd', 'beam --backend xrender --plain'],
      ['out', 'INFO: composite 1280x720 · model'],
      ['cmd', './beam --version'],
      ['out', 'beam 0.1.0'],
      ['cmd', ''],
    ],
  },
  {
    id: 'editor',
    name: 'beam.conf — nvim',
    kind: 'editor',
    x: 722,
    y: 168,
    w: 470,
    h: 344,
  },
  {
    id: 'tip',
    name: 'tooltip',
    kind: 'tooltip',
    x: 440,
    y: 556,
    w: 296,
    h: 78,
  },
];

const editorKeys = [
    'shadow',
    'shadow-radius',
    'blur-method',
    'blur-strength',
    'corner-radius',
    'inactive-opacity',
    'transparent-clipping',
];

const state = {
  cfg: { ...defaults },
  focused: 'term',
  live: new Set(windowDefs.map((w) => w.id)),
};

const $ = (sel) => document.querySelector(sel);

const stage = $('#stage');
const windowsEl = $('#windows');
const damageLayer = $('#damage-layer');
const clipShade = $('#clip-shade');
const damageCount = $('#damage-count');
const confEl = $('#conf');
const copyNote = $('#copy-note');

function pct(value, total) {
  return `${(value / total) * 100}%`;
}

function winById(id) {
  return windowDefs.find((w) => w.id === id);
}

function winEl(id) {
  return windowsEl.querySelector(`[data-id="${id}"]`);
}

function fadeMs() {
  const step = state.cfg.fading ? state.cfg.fadeOutStep : 1;
  const frames = Math.max(1, Math.ceil(1 / Math.min(1, step)));
  return frames * state.cfg.fadeDelta;
}

function buildBody(def) {
  const body = document.createElement('div');
  body.className = 'win-body';

  if (def.kind === 'terminal') {
    for (const [role, text] of def.content) {
      const line = document.createElement('div');
      line.className = 'line';
      const prompt = document.createElement('span');
      prompt.className = role === 'cmd' ? 'prompt' : 'dim';
      prompt.textContent = role === 'cmd' ? '❯' : '';
      const value = document.createElement('span');
      value.className = role === 'cmd' ? '' : role === 'out' ? 'dim' : 'path';
      value.textContent = text;
      line.append(prompt, value);
      body.append(line);
    }
    return body;
  }

  if (def.kind === 'editor') {
    const code = document.createElement('pre');
    code.className = 'editor-code';
    body.append(code);
    return body;
  }

  const tip = document.createElement('span');
  tip.className = 'tip-text';
  body.append(tip);
  return body;
}

function renderWindows() {
  windowsEl.replaceChildren();
  windowDefs.forEach((def, index) => {
    if (!state.live.has(def.id)) return;
    const win = document.createElement('article');
    win.className = 'win';
    win.dataset.id = def.id;
    win.dataset.kind = def.kind;
    win.style.setProperty('--i', index);
    win.style.left = pct(def.x, STAGE_W);
    win.style.top = pct(def.y, STAGE_H);
    win.style.width = pct(def.w, STAGE_W);
    win.style.height = pct(def.h, STAGE_H);

    const title = document.createElement('div');
    title.className = 'win-title';
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = def.name;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'win-close';
    close.setAttribute('aria-label', `Close ${def.name}`);
    close.textContent = '×';
    close.addEventListener('click', (event) => {
      event.stopPropagation();
      closeWindow(def.id);
    });
    title.append(name, close);

    win.append(title, buildBody(def));
    win.addEventListener('pointerdown', () => {
      state.focused = def.id;
      applyAll();
    });
    windowsEl.append(win);
  });
}

function closeWindow(id) {
  if (!state.live.has(id)) return;
  const el = winEl(id);
  state.live.delete(id);
  if (state.focused === id) {
    state.focused = [...state.live][0] ?? null;
  }

  if (el && state.cfg.fading) {
    el.dataset.fading = 'out';
    window.setTimeout(() => el.remove(), fadeMs());
  } else if (el) {
    el.remove();
  }
  applyAll();
}

function restoreWindows() {
  state.live = new Set(windowDefs.map((w) => w.id));
  if (!state.focused) state.focused = 'term';
  renderWindows();
  applyAll();
}

function applyEffects() {
  const cfg = state.cfg;
  stage.style.setProperty('--sx', `${cfg.shadowOffsetX}px`);
  stage.style.setProperty('--sy', `${cfg.shadowOffsetY}px`);
  stage.style.setProperty('--sr', `${cfg.shadowRadius}px`);
  stage.style.setProperty('--sop', cfg.shadow ? cfg.shadowOpacity : 0);
  stage.style.setProperty('--cr', `${cfg.cornerRadius}px`);
  stage.style.setProperty('--fade-ms', `${fadeMs()}ms`);

  let blur = 0;
  if (cfg.blurMethod === '3x3box') blur = cfg.blurStrength;
  if (cfg.blurMethod === 'dual_kawase') blur = cfg.blurStrength * 1.6;
  stage.style.setProperty('--blur', `${blur}px`);

  let tipText = `shadow-radius = ${cfg.shadowRadius}`;
  windowsEl.querySelectorAll('.win').forEach((el) => {
    const def = winById(el.dataset.id);
    el.dataset.shadow = cfg.shadow ? 'on' : 'off';
    el.dataset.blur = cfg.blurMethod === 'none' ? 'off' : 'on';
    el.style.setProperty('--frame', String(cfg.frameOpacity));
    el.classList.toggle('focused', def.id === state.focused);

    let opacity = def.kind === 'tooltip' ? 0.75 : cfg.inactiveOpacity;
    if (def.id === state.focused) opacity = cfg.activeOpacity;
    el.style.opacity = String(opacity);
    el.style.zIndex = String(def.kind === 'tooltip' ? 2 : 1);
    if (def.id === state.focused) el.style.zIndex = '3';

    if (def.kind === 'tooltip') {
      tipText = `shadow-radius = ${cfg.shadowRadius}`;
      const tip = el.querySelector('.tip-text');
      if (tip) tip.textContent = tipText;
    }
  });
}

function applyClipShade() {
  const def = state.focused ? winById(state.focused) : null;
  if (!state.cfg.transparentClipping || !def || !state.live.has(def.id)) {
    clipShade.hidden = true;
    return;
  }
  clipShade.hidden = false;
  clipShade.style.left = pct(def.x, STAGE_W);
  clipShade.style.top = pct(def.y, STAGE_H);
  clipShade.style.width = pct(def.w, STAGE_W);
  clipShade.style.height = pct(def.h, STAGE_H);
  clipShade.style.borderRadius = `${state.cfg.cornerRadius}px`;
}

function applyDamage() {
  damageLayer.replaceChildren();
  if (!state.cfg.useDamage) {
    damageLayer.hidden = true;
    damageCount.textContent = 'damage: off';
    return;
  }

  const bounds = { x: 0, y: 0, w: STAGE_W, h: STAGE_H };
  let rects = [];
  for (const def of windowDefs) {
    if (!state.live.has(def.id)) continue;
    rects = damageAdd(rects, { x: def.x, y: def.y, w: def.w, h: def.h }, bounds, 32);
  }
  damageLayer.hidden = false;
  for (const r of rects) {
    const box = document.createElement('div');
    box.className = 'dmg';
    box.style.left = pct(r.x, STAGE_W);
    box.style.top = pct(r.y, STAGE_H);
    box.style.width = pct(r.w, STAGE_W);
    box.style.height = pct(r.h, STAGE_H);
    damageLayer.append(box);
  }
  damageCount.textContent = `damage: ${rects.length} rect${rects.length === 1 ? '' : 's'}`;
}

function applyConfigText() {
  const text = [
    '# beam.conf — model output from the controls above',
    confText(state.cfg),
    '# wintype.* and exclusion rules come from beam.types.default_config',
  ].join('\n');
  confEl.textContent = text;
}

function applyEditor() {
  const el = winEl('editor');
  if (!el) return;
  const code = el.querySelector('.editor-code');
  const lines = confText(state.cfg).split('\n');
  const picked = lines.filter((line) => editorKeys.some((key) => line.startsWith(`${key} =`)));
  code.replaceChildren();
  picked.forEach((line, index) => {
    if (index > 0) code.append('\n');
    const eq = line.indexOf(' = ');
    const key = document.createElement('span');
    key.className = 'k';
    key.textContent = line.slice(0, eq);
    code.append(key, ` = ${line.slice(eq + 3)}`);
  });
}

function applyOutputs() {
  document.querySelectorAll('output[data-out]').forEach((out) => {
    const key = out.dataset.out;
    const value = state.cfg[key];
    out.textContent = typeof value === 'number' ? formatNumber(value) : String(value);
  });
}

function formatNumber(value) {
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toFixed(2))).replace('-', '−');
}

function applyAll() {
  applyEffects();
  applyClipShade();
  applyDamage();
  applyConfigText();
  applyEditor();
  applyOutputs();
}

function bindControls() {
  document.querySelectorAll('[data-key]').forEach((input) => {
    const key = input.dataset.key;
    const read = () => {
      if (input.type === 'checkbox') return input.checked;
      return Number(input.value);
    };
    input.addEventListener('input', () => {
      state.cfg[key] = read();
      applyAll();
    });
    input.addEventListener('change', () => {
      state.cfg[key] = read();
      applyAll();
    });
  });

  document.querySelectorAll('[data-blur]').forEach((button) => {
    button.addEventListener('click', () => {
      state.cfg.blurMethod = button.dataset.blur;
      document.querySelectorAll('[data-blur]').forEach((b) => {
        const on = b === button;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      applyAll();
    });
  });

  document.querySelectorAll('[data-backend]').forEach((button) => {
    button.addEventListener('click', () => {
      state.cfg.backend = button.dataset.backend;
      document.querySelectorAll('[data-backend]').forEach((b) => {
        const on = b === button;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      applyAll();
    });
  });

  $('#restore').addEventListener('click', restoreWindows);
  $('#copy').addEventListener('click', async () => {
    const text = confEl.textContent;
    try {
      await navigator.clipboard.writeText(text);
      copyNote.textContent = 'copied';
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      copyNote.textContent = ok ? 'copied' : 'copy failed — select the text';
    }
    window.setTimeout(() => {
      copyNote.textContent = '';
    }, 1800);
  });

  stage.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.win')) return;
    state.focused = null;
    applyAll();
  });
}

renderWindows();
bindControls();
applyAll();
