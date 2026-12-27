// Pure model for the beam publish prototype. No DOM here: this file is
// imported by both the page and `node --test`.

export const defaults = {
  backend: 'xrender',
  vsync: true,
  useDamage: true,
  shadow: true,
  shadowRadius: 7,
  shadowOffsetX: -7,
  shadowOffsetY: -7,
  shadowOpacity: 0.75,
  fading: false,
  fadeInStep: 0.03,
  fadeOutStep: 0.03,
  fadeDelta: 10,
  inactiveOpacity: 1,
  activeOpacity: 1,
  frameOpacity: 0.7,
  inactiveOpacityOverride: false,
  inactiveDim: 0,
  cornerRadius: 0,
  blurMethod: '3x3box',
  blurStrength: 5,
  blurBackground: false,
  transparentClipping: true,
  markWmwinFocused: true,
  markOvredirFocused: true,
  detectRoundedCorners: true,
  detectClientOpacity: true,
  detectTransient: true,
  detectClientLeader: true,
  logLevel: 'warn',
};

const blurNames = {
  none: 'none',
  '3x3box': '3x3box',
  dual_kawase: 'dual_kawase',
};

function bool(value) {
  return value ? 'true' : 'false';
}

function num(value) {
  if (Number.isInteger(value)) return value.toFixed(1);
  return String(Number(value.toFixed(3)));
}

export function confText(cfg) {
  const lines = [
    `backend = ${cfg.backend}`,
    `vsync = ${bool(cfg.vsync)}`,
    `use-damage = ${bool(cfg.useDamage)}`,
    `shadow = ${bool(cfg.shadow)}`,
    `shadow-radius = ${cfg.shadowRadius}`,
    `shadow-offset-x = ${cfg.shadowOffsetX}`,
    `shadow-offset-y = ${cfg.shadowOffsetY}`,
    `shadow-opacity = ${num(cfg.shadowOpacity)}`,
    `fading = ${bool(cfg.fading)}`,
    `fade-in-step = ${num(cfg.fadeInStep)}`,
    `fade-out-step = ${num(cfg.fadeOutStep)}`,
    `fade-delta = ${cfg.fadeDelta}`,
    `inactive-opacity = ${num(cfg.inactiveOpacity)}`,
    `active-opacity = ${num(cfg.activeOpacity)}`,
    `frame-opacity = ${num(cfg.frameOpacity)}`,
    `inactive-opacity-override = ${bool(cfg.inactiveOpacityOverride)}`,
    `inactive-dim = ${num(cfg.inactiveDim)}`,
    `corner-radius = ${cfg.cornerRadius}`,
    `blur-method = ${blurNames[cfg.blurMethod] ?? 'none'}`,
    `blur-strength = ${cfg.blurStrength}`,
    `blur-background = ${bool(cfg.blurBackground)}`,
    `transparent-clipping = ${bool(cfg.transparentClipping)}`,
    `mark-wmwin-focused = ${bool(cfg.markWmwinFocused)}`,
    `mark-ovredir-focused = ${bool(cfg.markOvredirFocused)}`,
    `detect-rounded-corners = ${bool(cfg.detectRoundedCorners)}`,
    `detect-client-opacity = ${bool(cfg.detectClientOpacity)}`,
    `detect-transient = ${bool(cfg.detectTransient)}`,
    `detect-client-leader = ${bool(cfg.detectClientLeader)}`,
    `log-level = ${cfg.logLevel}`,
  ];
  return lines.join('\n');
}

export function rectEmpty(r) {
  return r.w <= 0 || r.h <= 0;
}

export function rectIntersect(a, b) {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const right = Math.min(a.x + a.w, b.x + b.w);
  const bottom = Math.min(a.y + a.h, b.y + b.h);
  return { x, y, w: Math.max(0, right - x), h: Math.max(0, bottom - y) };
}

export function rectUnion(a, b) {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  const right = Math.max(a.x + a.w, b.x + b.w);
  const bottom = Math.max(a.y + a.h, b.y + b.h);
  return { x, y, w: right - x, h: bottom - y };
}

function clipRect(r, bounds) {
  return rectIntersect(r, bounds);
}

function boundingBox(rects) {
  return rects.reduce((acc, r) => (acc ? rectUnion(acc, r) : { ...r }), null);
}

// Mirrors beam.geom.damage_add: clip to bounds, drop empties, merge overlaps,
// and collapse to the bounding box once the list reaches maxRects.
export function damageAdd(list, r, bounds, maxRects) {
  const clipped = clipRect(r, bounds);
  if (rectEmpty(clipped)) return list.map((v) => ({ ...v }));

  const kept = [];
  let merged = { ...clipped };
  for (const existing of list) {
    const hit = rectIntersect(existing, merged);
    if (hit.w > 0 && hit.h > 0) {
      merged = rectUnion(merged, existing);
    } else {
      kept.push({ ...existing });
    }
  }
  kept.push(merged);

  if (maxRects < 1) maxRects = 1;
  const result = kept.length >= maxRects ? [boundingBox(kept)] : kept;
  return result;
}

export function stepFade(cur, target, stepIn, stepOut) {
  let next = cur;
  if (target > cur) {
    next = Math.min(target, cur + Math.max(0, stepIn));
  } else if (target < cur) {
    next = Math.max(target, cur - Math.max(0, stepOut));
  }
  const clamped = Math.max(0, Math.min(1, next));
  return Number(clamped.toFixed(6));
}
