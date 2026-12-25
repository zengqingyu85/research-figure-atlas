/* 科研绘图图谱 · 配色色卡库 —— 图表渲染层
 * 全部图表为纯 SVG 程序化绘制，无第三方依赖，离线可用。
 */

const FV = { w: 320, h: 220 };

/* ───────────── 颜色工具 ───────────── */
function hex2rgb(h) {
  h = String(h).replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function rgb2hex(r, g, b) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function mixColor(a, b, t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
function gradientSampler(list) {
  return function (t) {
    t = Math.max(0, Math.min(1, t));
    if (list.length === 1) return list[0];
    const pos = t * (list.length - 1);
    const i = Math.min(list.length - 2, Math.floor(pos));
    return mixColor(list[i], list[i + 1], pos - i);
  };
}
function resampleList(list, n) {
  const f = gradientSampler(list);
  return Array.from({ length: n }, (_, i) => f(n === 1 ? 0.5 : i / (n - 1)));
}
function luminance(hex) {
  const [r, g, b] = hex2rgb(hex).map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function rgbToLab(hex) {
  const [r, g, b] = hex2rgb(hex).map(v => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function deltaE(a, b) {
  const A = rgbToLab(a), B = rgbToLab(b);
  return Math.sqrt((A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2 + (A[2] - B[2]) ** 2);
}
function minPairwiseDelta(palette) {
  if (palette.type !== 'categorical' || palette.colors.length < 2) return null;
  let m = Infinity;
  for (let i = 0; i < palette.colors.length; i++) {
    for (let j = i + 1; j < palette.colors.length; j++) {
      m = Math.min(m, deltaE(palette.colors[i], palette.colors[j]));
    }
  }
  return m;
}

/* ───────────── 由色卡派生绘图上下文 ───────────── */
function buildCtx(palette) {
  const cat = palette.colors;
  let seqList, divList;
  if (palette.type === 'sequential') {
    seqList = resampleList(cat, 9);
    divList = resampleList([cat[0], mixColor(cat[0], '#ffffff', 0.86), '#ffffff', mixColor(cat[cat.length - 1], '#ffffff', 0.86), cat[cat.length - 1]], 11);
  } else if (palette.type === 'diverging') {
    divList = resampleList(cat, 11);
    seqList = resampleList([mixColor(cat[0], '#ffffff', 0.9), mixColor(cat[2] || cat[0], '#ffffff', 0.6), cat[Math.floor(cat.length / 2)], cat[Math.floor(cat.length * 0.8)], cat[cat.length - 1]], 9);
  } else {
    seqList = resampleList(cat, 9);
    const c2 = cat[1] || cat[0];
    divList = resampleList([cat[0], mixColor(cat[0], '#ffffff', 0.8), '#ffffff', mixColor(c2, '#ffffff', 0.8), c2], 11);
  }
  return { c: cat, seq: gradientSampler(seqList), div: gradientSampler(divList), seqList, divList };
}

/* ───────────── SVG 小工具 ───────────── */
function P(n) { return (Math.round(n * 100) / 100).toString(); }
function T(x, y, str, o) {
  o = o || {};
  return `<text x="${P(x)}" y="${P(y)}" font-size="${o.size || 9}" text-anchor="${o.anchor || 'start'}" fill="currentColor" opacity="${o.opacity == null ? 0.62 : o.opacity}" font-weight="${o.weight || 400}" ${o.rotate ? `transform="rotate(${o.rotate} ${P(x)} ${P(y)})"` : ''}>${str}</text>`;
}
function linePath(pts) {
  return pts.map((p, i) => (i ? 'L' : 'M') + P(p[0]) + ' ' + P(p[1])).join(' ');
}
function smoothPath(pts) {
  if (pts.length < 3) return linePath(pts);
  let d = `M${P(pts[0][0])} ${P(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${P(c1[0])} ${P(c1[1])} ${P(c2[0])} ${P(c2[1])} ${P(p2[0])} ${P(p2[1])}`;
  }
  return d;
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
function gaussian(rnd) {
  const u = Math.max(rnd(), 1e-9), v = Math.max(rnd(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function kde(values, grid, bw) {
  return grid.map(x => values.reduce((s, v) => s + Math.exp(-0.5 * ((x - v) / bw) ** 2), 0) / (values.length * bw * Math.sqrt(2 * Math.PI)));
}
function quantile(sorted, q) {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
function legendRow(items, y, x0, gap, o) {
  o = o || {};
  let s = '';
  items.forEach((it, i) => {
    const x = (x0 || 44) + i * (gap || 62);
    s += `<rect x="${x}" y="${y - 7}" width="${o.w || 8}" height="${o.w || 8}" rx="2" fill="${it.color}"/>`;
    s += T(x + (o.w || 8) + 5, y, it.label, { size: 8, opacity: 0.72 });
  });
  return s;
}

/* ───────────── 各图表渲染器 ───────────── */
const RENDERERS = {};

/* 1. 多序列折线图 */
RENDERERS.line = ({ c, seq }) => {
  const X = i => 42 + i * 42, Y = v => 182 - v * 1.4;
  const series = [
    { n: 'Group A', d: [20, 35, 30, 52, 48, 70, 86], e: [6, 7, 8, 6, 9, 8, 6] },
    { n: 'Group B', d: [12, 22, 38, 34, 55, 50, 64], e: [4, 5, 6, 5, 6, 7, 6] },
    { n: 'Group C', d: [8, 14, 18, 26, 30, 42, 48], e: [3, 4, 4, 5, 5, 6, 5] }
  ];
  let s = '';
  [0, 25, 50, 75, 100].forEach(v => {
    s += `<line x1="40" x2="302" y1="${Y(v)}" y2="${Y(v)}" class="grid"/>` + T(35, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="40" y1="182" x2="302" y2="182" class="axis"/>`;
  ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'].forEach((d, i) => s += T(X(i), 197, d, { anchor: 'middle', size: 8, opacity: 0.5 }));
  series.forEach((sr, i) => {
    const top = sr.d.map((v, k) => [X(k), Y(v + sr.e[k])]);
    const bot = sr.d.map((v, k) => [X(k), Y(v - sr.e[k])]).reverse();
    s += `<path d="${smoothPath(top)} L${bot.map(p => P(p[0]) + ' ' + P(p[1])).join(' L')} Z" fill="${c[i]}" opacity=".13"/>`;
    s += `<path d="${smoothPath(sr.d.map((v, k) => [X(k), Y(v)]))}" fill="none" stroke="${c[i]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    sr.d.forEach((v, k) => s += `<circle cx="${X(k)}" cy="${P(Y(v))}" r="2.8" fill="${c[i]}" stroke="var(--panel)" stroke-width="1.1"/>`);
  });
  s += legendRow(series.map((sr, i) => ({ color: c[i], label: sr.n })), 22, 42, 76);
  return s;
};

/* 2. 面积图 */
RENDERERS.area = ({ c }) => {
  const X = i => 42 + i * 42, Y = v => 182 - v * 1.45;
  const s1 = [18, 26, 32, 45, 40, 58, 66], s2 = [10, 14, 22, 26, 32, 38, 44];
  let s = '';
  [0, 25, 50, 75, 100].forEach(v => {
    s += `<line x1="40" x2="302" y1="${Y(v)}" y2="${Y(v)}" class="grid"/>` + T(35, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="40" y1="182" x2="302" y2="182" class="axis"/>`;
  ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'].forEach((d, i) => s += T(X(i), 197, d, { anchor: 'middle', size: 8, opacity: 0.5 }));
  [s1, s2].forEach((arr, i) => {
    const pts = arr.map((v, k) => [X(k), Y(v)]);
    s += `<path d="${smoothPath(pts)} L${X(6)} 182 L42 182 Z" fill="${c[i]}" opacity=".38"/>`;
    s += `<path d="${smoothPath(pts)}" fill="none" stroke="${c[i]}" stroke-width="1.8" stroke-linejoin="round"/>`;
  });
  s += legendRow([{ color: c[0], label: 'Group A' }, { color: c[1], label: 'Group B' }], 22, 42, 76);
  return s;
};

/* 3. 散点图 */
RENDERERS.scatter = ({ c }) => {
  const rnd = lcg(11);
  const X = x => 44 + x * 254, Y = y => 182 - y * 152;
  let s = '';
  [0, 0.25, 0.5, 0.75, 1].forEach(v => {
    s += `<line x1="42" x2="302" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>`;
    s += `<line x1="${P(X(v))}" x2="${P(X(v))}" y1="30" y2="182" class="grid"/>`;
  });
  s += `<line x1="42" y1="182" x2="302" y2="182" class="axis"/>`;
  s += `<line x1="42" y1="30" x2="42" y2="182" class="axis"/>`;
  const g1 = [], g2 = [];
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 0.86 + 0.04;
    g1.push([x, Math.max(0.06, Math.min(0.95, 0.12 + 0.62 * x + (rnd() - 0.5) * 0.24))]);
  }
  for (let i = 0; i < 22; i++) {
    const x = rnd() * 0.86 + 0.04;
    g2.push([x, Math.max(0.06, Math.min(0.95, 0.82 - 0.38 * x + (rnd() - 0.5) * 0.22))]);
  }
  s += `<line x1="${P(X(0.05))}" y1="${P(Y(0.78))}" x2="${P(X(0.95))}" y2="${P(Y(0.17))}" stroke="currentColor" opacity=".4" stroke-dasharray="4 3" stroke-width="1.2"/>`;
  g1.forEach(p => s += `<circle cx="${P(X(p[0]))}" cy="${P(Y(p[1]))}" r="3.1" fill="${c[0]}" opacity=".82" stroke="var(--panel)" stroke-width=".7"/>`);
  g2.forEach(p => s += `<circle cx="${P(X(p[0]))}" cy="${P(Y(p[1]))}" r="3.1" fill="${c[1]}" opacity=".82" stroke="var(--panel)" stroke-width="0.7"/>`);
  s += T(172, 199, 'Variable X', { anchor: 'middle', size: 8.5, opacity: 0.55 });
  s += T(14, 108, 'Variable Y', { size: 8.5, opacity: 0.55, rotate: -90 });
  s += legendRow([{ color: c[0], label: 'Group A' }, { color: c[1], label: 'Group B' }], 20, 60, 76);
  return s;
};

/* 4. 气泡图 */
RENDERERS.bubble = ({ c }) => {
  const X = x => 48 + x * 244, Y = y => 180 - y * 146;
  let s = '';
  [0, 0.25, 0.5, 0.75, 1].forEach(v => {
    s += `<line x1="44" x2="300" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>`;
  });
  s += `<line x1="42" y1="180" x2="302" y2="180" class="axis"/>`;
  const A = [[0.08, 0.30, 16], [0.24, 0.52, 30], [0.40, 0.42, 12], [0.56, 0.68, 36], [0.72, 0.60, 20], [0.88, 0.84, 26]];
  const B = [[0.10, 0.66, 12], [0.28, 0.82, 20], [0.46, 0.26, 26], [0.64, 0.36, 14], [0.80, 0.22, 30], [0.92, 0.48, 12]];
  const rad = v => Math.sqrt(v) * 2.0;
  A.forEach(p => s += `<circle cx="${P(X(p[0]))}" cy="${P(Y(p[1]))}" r="${P(rad(p[2]))}" fill="${c[0]}" opacity=".62" stroke="${c[0]}" stroke-width="1"/>`);
  B.forEach(p => s += `<circle cx="${P(X(p[0]))}" cy="${P(Y(p[1]))}" r="${P(rad(p[2]))}" fill="${c[1]}" opacity=".55" stroke="${c[1]}" stroke-width="1"/>`);
  s += T(172, 199, 'GDP per capita', { anchor: 'middle', size: 8.5, opacity: 0.55 });
  s += T(14, 106, 'Life expectancy', { size: 8.5, opacity: 0.55, rotate: -90 });
  s += legendRow([{ color: c[0], label: '2000' }, { color: c[1], label: '2020' }], 20, 60, 72);
  return s;
};

/* 5. 平行坐标图 */
RENDERERS.parallel = ({ c }) => {
  const xs = [56, 118, 178, 238, 290];
  const Y = v => 180 - v * 140;
  const data = [
    [0.86, 0.72, 0.9, 0.62, 0.78],
    [0.62, 0.86, 0.58, 0.74, 0.52],
    [0.4, 0.52, 0.66, 0.4, 0.64],
    [0.74, 0.38, 0.44, 0.86, 0.32]
  ];
  let s = '';
  xs.forEach((x, i) => {
    s += `<line x1="${x}" y1="30" x2="${x}" y2="180" class="axis"/>`;
    [0, 0.5, 1].forEach(v => s += T(x, Y(v) + 3, v === 0 ? '0' : v === 1 ? '1' : '.5', { anchor: 'middle', size: 7.5, opacity: 0.38 }));
    s += T(x, 198, 'Feature ' + (i + 1), { anchor: 'middle', size: 8, opacity: 0.55 });
  });
  data.forEach((row, i) => {
    const pts = row.map((v, k) => [xs[k], Y(v)]);
    s += `<path d="${linePath(pts)}" fill="none" stroke="${c[i]}" stroke-width="1.7" opacity=".82" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach(p => s += `<circle cx="${p[0]}" cy="${P(p[1])}" r="2.4" fill="${c[i]}" stroke="var(--panel)" stroke-width=".8"/>`);
  });
  return s;
};

/* 6. 分组柱状图 */
RENDERERS.bar = ({ c }) => {
  const Y = v => 180 - v * 1.75;
  const series = [[46, 38, 34, 50], [58, 52, 40, 42], [30, 44, 60, 48]];
  const cats = ['A', 'B', 'C', 'D'];
  const bw = 13, gap = 3;
  let s = '';
  [0, 20, 40, 60, 80].forEach(v => {
    s += `<line x1="42" x2="302" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>` + T(36, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="42" y1="180" x2="302" y2="180" class="axis"/>`;
  cats.forEach((cat, gi) => {
    const slot = 65, start = 42 + gi * slot + (slot - (3 * bw + 2 * gap)) / 2;
    series.forEach((sr, si) => {
      const x = start + si * (bw + gap), h = sr[gi] * 1.75;
      s += `<rect x="${P(x)}" y="${P(180 - h)}" width="${bw}" height="${P(h)}" rx="2" fill="${c[si]}"/>`;
    });
    s += T(42 + gi * slot + slot / 2, 197, cat, { anchor: 'middle', size: 8.5, opacity: 0.55 });
  });
  s += legendRow([{ color: c[0], label: 'Series 1' }, { color: c[1], label: 'Series 2' }, { color: c[2], label: 'Series 3' }], 20, 46, 76);
  return s;
};

/* 7. 堆叠柱状图 */
RENDERERS.stacked = ({ c }) => {
  const Y = v => 180 - v * 2.5;
  const parts = [[18, 22, 26, 20, 24], [14, 16, 12, 18, 15], [10, 8, 14, 12, 16]];
  const cats = ['T1', 'T2', 'T3', 'T4', 'T5'];
  let s = '';
  [0, 20, 40, 60].forEach(v => {
    s += `<line x1="42" x2="302" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>` + T(36, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="42" y1="180" x2="302" y2="180" class="axis"/>`;
  const slot = 52, bw = 32;
  cats.forEach((cat, gi) => {
    let base = 0;
    const x = 42 + gi * slot + (slot - bw) / 2;
    parts.forEach((p, pi) => {
      const h = p[gi] * 2.5;
      s += `<rect x="${P(x)}" y="${P(Y(base + p[gi]))}" width="${bw}" height="${P(h - 0.8)}" fill="${c[pi]}"/>`;
      base += p[gi];
    });
    s += T(42 + gi * slot + slot / 2, 197, cat, { anchor: 'middle', size: 8.5, opacity: 0.55 });
  });
  s += legendRow([{ color: c[0], label: 'Component A' }, { color: c[1], label: 'Component B' }, { color: c[2], label: 'Component C' }], 20, 46, 82);
  return s;
};

/* 8. 水平条形图 */
RENDERERS.hbar = ({ c }) => {
  const items = [['Pathway A', 86], ['Pathway B', 72], ['Pathway C', 64], ['Pathway D', 41], ['Pathway E', 28]];
  const X = v => 94 + v * 1.96;
  let s = '';
  items.forEach((it, i) => {
    const y = 34 + i * 30;
    const col = i < 2 ? c[0] : 'currentColor';
    s += T(86, y + 13, it[0], { anchor: 'end', size: 8.5, opacity: 0.62 });
    s += `<rect x="94" y="${y}" width="${P(X(it[1]) - 94)}" height="18" rx="4" fill="${col}" opacity="${i < 2 ? 1 : 0.16}"/>`;
    s += T(X(it[1]) + 6, y + 13, it[1], { size: 8.5, opacity: 0.6, weight: 600 });
  });
  s += `<line x1="94" y1="26" x2="94" y2="184" class="axis"/>`;
  [0, 50, 100].forEach(v => {
    s += T(X(v), 200, v, { anchor: 'middle', size: 8, opacity: 0.45 });
    s += `<line x1="${X(v)}" x2="${X(v)}" y1="26" y2="184" class="grid"/>`;
  });
  return s;
};

/* 9. 箱线图 */
RENDERERS.box = ({ c }) => {
  const groups = [
    [12, 15, 14, 18, 20, 22, 19, 16, 25, 21, 17, 23],
    [20, 24, 27, 22, 30, 26, 33, 28, 25, 35, 29, 23],
    [30, 36, 33, 41, 38, 44, 48, 35, 40, 37, 46, 42],
    [16, 28, 22, 35, 25, 31, 19, 27, 33, 24, 30, 26]
  ];
  const Y = v => 182 - (v - 8) * 3.3;
  let s = '';
  [10, 20, 30, 40, 50].forEach(v => {
    s += `<line x1="40" x2="302" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>` + T(35, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="40" y1="182" x2="302" y2="182" class="axis"/>`;
  groups.forEach((g, i) => {
    const sorted = [...g].sort((a, b) => a - b);
    const q1 = quantile(sorted, 0.25), med = quantile(sorted, 0.5), q3 = quantile(sorted, 0.75);
    const iqr = q3 - q1, lo = Math.max(sorted[0], q1 - 1.5 * iqr), hi = Math.min(sorted[sorted.length - 1], q3 + 1.5 * iqr);
    const cx = 42 + (i + 0.5) * 65, bw = 30;
    s += `<line x1="${cx}" y1="${P(Y(lo))}" x2="${cx}" y2="${P(Y(q1))}" stroke="${c[i]}" stroke-width="1.6"/>`;
    s += `<line x1="${cx}" y1="${P(Y(q3))}" x2="${cx}" y2="${P(Y(hi))}" stroke="${c[i]}" stroke-width="1.6"/>`;
    s += `<line x1="${cx - 8}" y1="${P(Y(lo))}" x2="${cx + 8}" y2="${P(Y(lo))}" stroke="${c[i]}" stroke-width="1.6"/>`;
    s += `<line x1="${cx - 8}" y1="${P(Y(hi))}" x2="${cx + 8}" y2="${P(Y(hi))}" stroke="${c[i]}" stroke-width="1.6"/>`;
    s += `<rect x="${cx - bw / 2}" y="${P(Y(q3))}" width="${bw}" height="${P(Y(q1) - Y(q3))}" rx="3" fill="${c[i]}" opacity=".8" stroke="${c[i]}" stroke-width="1.2"/>`;
    s += `<line x1="${cx - bw / 2}" y1="${P(Y(med))}" x2="${cx + bw / 2}" y2="${P(Y(med))}" stroke="white" stroke-width="2"/>`;
    s += T(cx, 197, 'Group ' + 'ABCD'[i], { anchor: 'middle', size: 8.5, opacity: 0.55 });
  });
  return s;
};

/* 10. 小提琴图 */
RENDERERS.violin = ({ c }) => {
  const rnd = lcg(21);
  const specs = [[0.36, 0.085], [0.56, 0.12], [0.47, 0.07]];
  const groups = specs.map(([m, sd]) => Array.from({ length: 56 }, () => Math.max(0.04, Math.min(0.96, m + gaussian(rnd) * sd))));
  const grid = Array.from({ length: 44 }, (_, i) => i / 43);
  const dens = groups.map(g => kde(g, grid, 0.085));
  const maxF = Math.max(...dens.flat());
  const Y = v => 184 - v * 154;
  let s = '';
  [0, 0.25, 0.5, 0.75, 1].forEach(v => {
    s += `<line x1="44" x2="302" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>` + T(38, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="44" y1="184" x2="302" y2="184" class="axis"/>`;
  groups.forEach((g, i) => {
    const cx = 86 + i * 86;
    const right = grid.map((v, k) => [cx + (dens[i][k] / maxF) * 30, Y(v)]);
    const left = grid.map((v, k) => [cx - (dens[i][k] / maxF) * 30, Y(v)]).reverse();
    s += `<path d="${smoothPath(right)} L${cx} ${P(Y(1))} L${P(left[0][0])} ${P(left[0][1])} ${smoothPath(left).replace(/^M/, 'L')} L${cx} ${P(Y(0))} Z" fill="${c[i]}" opacity=".78" stroke="${c[i]}" stroke-width="1.3"/>`;
    const sorted = [...g].sort((a, b) => a - b);
    const q1 = quantile(sorted, 0.25), med = quantile(sorted, 0.5), q3 = quantile(sorted, 0.75);
    s += `<line x1="${cx}" y1="${P(Y(q1))}" x2="${cx}" y2="${P(Y(q3))}" stroke="white" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<circle cx="${cx}" cy="${P(Y(med))}" r="2.8" fill="white"/>`;
    s += T(cx, 198, 'Group ' + 'ABC'[i], { anchor: 'middle', size: 8.5, opacity: 0.55 });
  });
  return s;
};

/* 11. 山脊图 */
RENDERERS.ridge = ({ c }) => {
  const rnd = lcg(31);
  const specs = [[0.30, 0.075], [0.42, 0.07], [0.46, 0.09], [0.57, 0.075], [0.66, 0.065]];
  const grid = Array.from({ length: 48 }, (_, i) => i / 47);
  const dens = specs.map(([m, sd]) => kde(Array.from({ length: 40 }, () => m + gaussian(rnd) * sd), grid, 0.075));
  const maxF = Math.max(...dens.flat());
  const X = v => 46 + v * 256;
  let s = '';
  specs.forEach((sp, i) => {
    const base = 50 + i * 28;
    const pts = grid.map((v, k) => [X(v), base - (dens[i][k] / maxF) * 38]);
    s += `<path d="M${X(0)} ${base} L${pts.map(p => P(p[0]) + ' ' + P(p[1])).join(' L')} L${X(1)} ${base} Z" fill="${c[i]}" stroke="var(--panel)" stroke-width="1.4" stroke-linejoin="round"/>`;
    s += T(38, base + 3, 'G' + (i + 1), { anchor: 'end', size: 8.5, opacity: 0.6 });
  });
  s += `<line x1="44" y1="190" x2="302" y2="190" class="axis"/>`;
  [0, 0.25, 0.5, 0.75, 1].forEach(v => {
    s += T(X(v), 203, v, { anchor: 'middle', size: 8, opacity: 0.45 });
  });
  return s;
};

/* 12. 核密度图 */
RENDERERS.density = ({ c }) => {
  const rnd = lcg(41);
  const specs = [[0.32, 0.09], [0.5, 0.11], [0.66, 0.08]];
  const grid = Array.from({ length: 46 }, (_, i) => i / 45);
  const dens = specs.map(([m, sd]) => kde(Array.from({ length: 50 }, () => m + gaussian(rnd) * sd), grid, 0.085));
  const maxF = Math.max(...dens.flat());
  const Y = v => 182 - v * 150;
  const X = v => 44 + v * 256;
  let s = '';
  [0, 0.25, 0.5, 0.75, 1].forEach(v => {
    s += `<line x1="42" x2="302" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>` + T(37, Y(v) + 3, +v.toFixed(2), { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="42" y1="182" x2="302" y2="182" class="axis"/>`;
  dens.forEach((d, i) => {
    const pts = grid.map((v, k) => [X(v), Y(d[k] / maxF)]);
    s += `<path d="${smoothPath(pts)} L${X(1)} 182 L${X(0)} 182 Z" fill="${c[i]}" opacity=".2"/>`;
    s += `<path d="${smoothPath(pts)}" fill="none" stroke="${c[i]}" stroke-width="2" stroke-linejoin="round"/>`;
  });
  [0, 0.25, 0.5, 0.75, 1].forEach(v => s += T(X(v), 197, +v.toFixed(2), { anchor: 'middle', size: 8, opacity: 0.45 }));
  s += legendRow([{ color: c[0], label: 'Group A' }, { color: c[1], label: 'Group B' }, { color: c[2], label: 'Group C' }], 20, 44, 74);
  return s;
};

/* 13. 直方图 */
RENDERERS.histogram = ({ c }) => {
  const rnd = lcg(51);
  const vals = Array.from({ length: 130 }, () => rnd() < 0.62 ? 0.42 + gaussian(rnd) * 0.1 : 0.68 + gaussian(rnd) * 0.085).map(v => Math.max(0.02, Math.min(0.98, v)));
  const bins = 14, counts = Array(bins).fill(0);
  vals.forEach(v => counts[Math.min(bins - 1, Math.floor(v * bins))]++);
  const maxC = Math.max(...counts);
  const Y = v => 182 - v * (126 / maxC);
  const X = v => 44 + v * 256;
  let s = '';
  [0, 0.5, 1].forEach(v => {
    s += `<line x1="${X(v)}" x2="${X(v)}" y1="34" y2="182" class="grid"/>` + T(X(v), 198, v, { anchor: 'middle', size: 8, opacity: 0.45 });
  });
  [0, 0.5, 1].forEach(v => {
    const yy = Y(maxC * v);
    s += `<line x1="42" x2="302" y1="${P(yy)}" y2="${P(yy)}" class="grid"/>` + T(37, yy + 3, Math.round(maxC * v), { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="42" y1="182" x2="302" y2="182" class="axis"/>`;
  const bw = 256 / bins;
  counts.forEach((cnt, i) => {
    const h = 182 - Y(cnt);
    s += `<rect x="${P(X(i / bins) + 1)}" y="${P(Y(cnt))}" width="${P(bw - 2)}" height="${P(h)}" rx="2" fill="${c[0]}" opacity=".82"/>`;
  });
  const grid = Array.from({ length: 40 }, (_, i) => 0.02 + i * 0.96 / 39);
  const d = kde(vals, grid, 0.065);
  const dm = Math.max(...d);
  const pts = grid.map((v, k) => [X(v), Y(d[k] / dm * maxC)]);
  s += `<path d="${smoothPath(pts)}" fill="none" stroke="currentColor" opacity=".5" stroke-width="1.7" stroke-linejoin="round"/>`;
  return s;
};

/* 14. 环形图 */
function arcPath(cx, cy, r0, r1, a0, a1) {
  const pt = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x00, y00] = pt(r1, a0), [x10, y10] = pt(r1, a1), [x11, y11] = pt(r0, a1), [x01, y01] = pt(r0, a0);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${P(x00)} ${P(y00)} A${r1} ${r1} 0 ${large} 1 ${P(x10)} ${P(y10)} L${P(x11)} ${P(y11)} A${r0} ${r0} 0 ${large} 0 ${P(x01)} ${P(y01)} Z`;
}
RENDERERS.donut = ({ c }) => {
  const values = [35, 25, 18, 12, 10];
  const names = ['Class A', 'Class B', 'Class C', 'Class D', 'Others'];
  const total = values.reduce((a, b) => a + b, 0);
  const cx = 104, cy = 112, r0 = 40, r1 = 68;
  let a = -Math.PI / 2, s = '';
  values.forEach((v, i) => {
    const sweep = v / total * Math.PI * 2;
    const gap = 0.025;
    s += `<path d="${arcPath(cx, cy, r0, r1, a + gap, a + sweep - gap)}" fill="${c[i]}"/>`;
    a += sweep;
  });
  s += T(cx, cy - 2, 'Total', { anchor: 'middle', size: 8.5, opacity: 0.5 });
  s += T(cx, cy + 12, '100%', { anchor: 'middle', size: 14, weight: 700, opacity: 0.9 });
  names.forEach((n, i) => {
    const y = 62 + i * 24;
    s += `<circle cx="192" cy="${y - 3}" r="4.5" fill="${c[i]}"/>`;
    s += T(202, y, n, { size: 8.5, opacity: 0.7 });
    s += T(302, y, values[i] + '%', { anchor: 'end', size: 8.5, opacity: 0.55 });
  });
  return s;
};

/* 15. 桑基图 */
RENDERERS.sankey = ({ c }) => {
  const flows = [
    { s: 0, t: 0, v: 8 }, { s: 0, t: 1, v: 4 },
    { s: 1, t: 0, v: 3 }, { s: 1, t: 1, v: 6 }, { s: 1, t: 2, v: 2 },
    { s: 2, t: 1, v: 2 }, { s: 2, t: 2, v: 7 }
  ];
  const total = flows.reduce((a, f) => a + f.v, 0);
  const top = 26, bottom = 184, gap = 10;
  const scale = (bottom - top - gap * 2) / total;
  const srcTotals = [0, 0, 0], tgtTotals = [0, 0, 0];
  flows.forEach(f => { srcTotals[f.s] += f.v; tgtTotals[f.t] += f.v; });
  const srcY = [], tgtY = [];
  let y = top;
  srcTotals.forEach(v => { srcY.push(y); y += v * scale + gap; });
  y = top;
  tgtTotals.forEach(v => { tgtY.push(y); y += v * scale + gap; });
  const srcOff = [0, 0, 0], tgtOff = [0, 0, 0];
  let s = '';
  const x0 = 42, x1 = 280, mid = (x0 + x1) / 2;
  flows.forEach(f => {
    const y0 = srcY[f.s] + srcOff[f.s] * scale, y1 = tgtY[f.t] + tgtOff[f.t] * scale, h = f.v * scale;
    srcOff[f.s] += f.v; tgtOff[f.t] += f.v;
    s += `<path d="M${x0} ${P(y0)} C${mid} ${P(y0)} ${mid} ${P(y1)} ${x1} ${P(y1)} L${x1} ${P(y1 + h)} C${mid} ${P(y1 + h)} ${mid} ${P(y0 + h)} ${x0} ${P(y0 + h)} Z" fill="${c[f.s]}" opacity=".36"/>`;
  });
  ['Input 1', 'Input 2', 'Input 3'].forEach((n, i) => {
    const h = srcTotals[i] * scale;
    s += `<rect x="${x0 - 14}" y="${P(srcY[i])}" width="14" height="${P(h)}" rx="2" fill="${c[i]}"/>`;
    s += T(x0 - 20, srcY[i] + h / 2 + 3, n, { anchor: 'end', size: 8, opacity: 0.62 });
  });
  ['Stage A', 'Stage B', 'Stage C'].forEach((n, i) => {
    const h = tgtTotals[i] * scale;
    s += `<rect x="${x1}" y="${P(tgtY[i])}" width="14" height="${P(h)}" rx="2" fill="${c[(i + 1) % 3]}"/>`;
    s += T(x1 + 20, tgtY[i] + h / 2 + 3, n, { size: 8, opacity: 0.62 });
  });
  return s;
};

/* 16. 瀑布图 */
RENDERERS.waterfall = ({ c }) => {
  const deltas = [12, 9, -7, 5, -4];
  const labels = ['A', 'B', 'C', 'D', 'E', 'Total'];
  const total = deltas.reduce((a, b) => a + b, 0);
  const Y = v => 182 - v * 5.6;
  const slot = 260 / 6, bw = 26;
  let s = '', run = 0;
  [0, 8, 16, 24].forEach(v => {
    s += `<line x1="42" x2="302" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>` + T(37, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="42" y1="182" x2="302" y2="182" class="axis"/>`;
  const centers = [];
  deltas.forEach((d, i) => {
    const x = 48 + i * slot + (slot - bw) / 2, cx = x + bw / 2;
    centers.push(cx);
    const top = d >= 0 ? run + d : run, bottom = d >= 0 ? run : run + d;
    s += `<rect x="${P(x)}" y="${P(Y(top))}" width="${bw}" height="${P(Y(bottom) - Y(top))}" rx="3" fill="${d >= 0 ? c[0] : c[1]}"/>`;
    s += T(cx, Y(top) - 6, (d > 0 ? '+' : '−') + Math.abs(d), { anchor: 'middle', size: 8.5, opacity: 0.72, weight: 600 });
    if (i < deltas.length - 1) {
      s += `<line x1="${cx + bw / 2}" y1="${P(Y(run + d))}" x2="${cx + slot - bw / 2}" y2="${P(Y(run + d))}" stroke="currentColor" opacity=".3" stroke-dasharray="3 3" stroke-width="1"/>`;
    }
    run += d;
  });
  const lx = 48 + 5 * slot + (slot - bw) / 2, lcx = lx + bw / 2;
  s += `<rect x="${P(lx)}" y="${P(Y(total))}" width="${bw}" height="${P(Y(0) - Y(total))}" rx="3" fill="${c[2]}"/>`;
  s += T(lcx, Y(total) - 6, total, { anchor: 'middle', size: 8.5, opacity: 0.72, weight: 600 });
  labels.forEach((l, i) => s += T(48 + i * slot + slot / 2, 198, l, { anchor: 'middle', size: 8.5, opacity: 0.55 }));
  return s;
};

/* 17. 雷达图 */
RENDERERS.radar = ({ c }) => {
  const cx = 160, cy = 114, R = 68;
  const metrics = ['准确', '速度', '稳健', '成本', '可解释'];
  const A = [0.9, 0.72, 0.85, 0.6, 0.78], B = [0.62, 0.82, 0.58, 0.75, 0.5];
  const n = metrics.length;
  const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
  const pt = (i, v) => [cx + Math.cos(ang(i)) * R * v, cy + Math.sin(ang(i)) * R * v];
  let s = '';
  [0.25, 0.5, 0.75, 1].forEach(r => {
    const pts = Array.from({ length: n }, (_, i) => pt(i, r));
    s += `<polygon points="${pts.map(p => P(p[0]) + ',' + P(p[1])).join(' ')}" fill="none" stroke="currentColor" opacity="${r === 1 ? 0.28 : 0.12}" stroke-width="1"/>`;
  });
  for (let i = 0; i < n; i++) {
    const p = pt(i, 1);
    s += `<line x1="${cx}" y1="${cy}" x2="${P(p[0])}" y2="${P(p[1])}" stroke="currentColor" opacity=".15"/>`;
    const lp = pt(i, 1.24);
    const anchor = Math.abs(lp[0] - cx) < 6 ? 'middle' : lp[0] > cx ? 'start' : 'end';
    s += T(lp[0], lp[1] + 3, metrics[i], { anchor, size: 8.5, opacity: 0.65 });
  }
  [A, B].forEach((vals, i) => {
    const pts = vals.map((v, k) => pt(k, v));
    s += `<polygon points="${pts.map(p => P(p[0]) + ',' + P(p[1])).join(' ')}" fill="${c[i]}" opacity=".22" stroke="${c[i]}" stroke-width="1.8" stroke-linejoin="round"/>`;
    pts.forEach(p => s += `<circle cx="${P(p[0])}" cy="${P(p[1])}" r="2.6" fill="${c[i]}" stroke="var(--panel)" stroke-width=".8"/>`);
  });
  s += `<rect x="52" y="204" width="8" height="8" rx="2" fill="${c[0]}"/>` + T(64, 211, 'Method A', { size: 8, opacity: 0.7 });
  s += `<rect x="132" y="204" width="8" height="8" rx="2" fill="${c[1]}"/>` + T(144, 211, 'Method B', { size: 8, opacity: 0.7 });
  return s;
};

/* 18. 聚类热图 */
RENDERERS.heatmap = ({ seqList }) => {
  const rows = [
    [.10, .22, .35, .48, .62, .74, .85, .95],
    [.14, .28, .30, .52, .58, .70, .80, .90],
    [.30, .42, .50, .46, .64, .60, .72, .82],
    [.55, .62, .58, .40, .35, .52, .66, .76],
    [.20, .30, .16, .28, .42, .38, .50, .58],
    [.36, .48, .40, .70, .78, .84, .88, .96]
  ];
  const x0 = 64, y0 = 24, cw = 29.5, ch = 25.5;
  const seq = gradientSampler(seqList);
  let s = '';
  for (let j = 0; j < 8; j++) s += T(x0 + j * cw + cw / 2, 16, 'C' + (j + 1), { anchor: 'middle', size: 8, opacity: 0.5 });
  for (let i = 0; i < rows.length; i++) {
    s += T(x0 - 6, y0 + i * ch + ch / 2 + 3, 'R' + (i + 1), { anchor: 'end', size: 8, opacity: 0.5 });
    for (let j = 0; j < 8; j++) {
      s += `<rect x="${P(x0 + j * cw + 1)}" y="${P(y0 + i * ch + 1)}" width="${P(cw - 2)}" height="${P(ch - 2)}" rx="2" fill="${seq(rows[i][j])}"/>`;
    }
  }
  s += `<defs><linearGradient id="hm-grad">${seqList.map((col, i) => `<stop offset="${(i / (seqList.length - 1) * 100).toFixed(0)}%" stop-color="${col}"/>`).join('')}</linearGradient></defs>`;
  s += `<rect x="176" y="199" width="124" height="6" rx="3" fill="url(#hm-grad)"/>`;
  s += T(170, 205, 'low', { anchor: 'end', size: 8, opacity: 0.45 });
  s += T(304, 205, 'high', { anchor: 'end', size: 8, opacity: 0.45 });
  return s;
};

/* 19. 火山图 */
RENDERERS.volcano = ({ c }) => {
  const rnd = lcg(61);
  const X = x => 166 + x * 47, Y = y => 176 - y * 24.5;
  let s = '';
  [-2, -1, 0, 1, 2].forEach(v => {
    s += `<line x1="${P(X(v))}" x2="${P(X(v))}" y1="28" y2="176" class="grid"/>`;
    s += T(X(v), 190, v, { anchor: 'middle', size: 8, opacity: 0.45 });
  });
  [0, 2, 4].forEach(v => {
    s += `<line x1="52" x2="284" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>` + T(47, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="52" y1="176" x2="284" y2="176" class="axis"/>`;
  s += `<line x1="${P(X(1))}" x2="${P(X(1))}" y1="28" y2="176" stroke="currentColor" opacity=".35" stroke-dasharray="3 3"/>`;
  s += `<line x1="${P(X(-1))}" x2="${P(X(-1))}" y1="28" y2="176" stroke="currentColor" opacity=".35" stroke-dasharray="3 3"/>`;
  s += `<line x1="52" x2="284" y1="${P(Y(1.3))}" y2="${P(Y(1.3))}" stroke="currentColor" opacity=".35" stroke-dasharray="3 3"/>`;
  const pts = [];
  for (let i = 0; i < 95; i++) {
    const x = (rnd() - 0.5) * 5.0;
    const y = Math.pow(rnd(), 1.5) * 5.6;
    pts.push([x, y]);
  }
  pts.forEach(([x, y]) => {
    const up = x > 1 && y > 1.3, dn = x < -1 && y > 1.3;
    const col = up ? c[0] : dn ? c[1] : 'currentColor';
    const op = up || dn ? 0.9 : 0.28;
    s += `<circle cx="${P(X(x))}" cy="${P(Y(y))}" r="${up || dn ? 2.9 : 2.3}" fill="${col}" opacity="${op}"/>`;
  });
  s += T(168, 205, 'log₂ fold change', { anchor: 'middle', size: 8.5, opacity: 0.55 });
  s += T(14, 104, '−log₁₀ P', { size: 8.5, opacity: 0.55, rotate: -90 });
  s += `<circle cx="238" cy="14" r="3.2" fill="${c[0]}"/>` + T(245, 17, 'Up', { size: 8, opacity: 0.65 });
  s += `<circle cx="272" cy="14" r="3.2" fill="${c[1]}"/>` + T(279, 17, 'Down', { size: 8, opacity: 0.65 });
  return s;
};

/* 20. PCA / UMAP 散点图 */
RENDERERS.pca = ({ c }) => {
  const rnd = lcg(71);
  const clusters = [[116, 74, 34, 24], [184, 112, 36, 28], [228, 62, 30, 22]];
  let s = '';
  s += `<line x1="50" y1="178" x2="302" y2="178" class="axis"/>`;
  s += `<line x1="50" y1="178" x2="50" y2="30" class="axis"/>`;
  s += `<line x1="50" y1="178" x2="122" y2="178" stroke="currentColor" opacity=".45" stroke-width="1.2"/>`;
  s += `<polygon points="122,178 116,175 116,181" fill="currentColor" opacity=".45"/>`;
  s += `<line x1="50" y1="178" x2="50" y2="106" stroke="currentColor" opacity=".45" stroke-width="1.2"/>`;
  s += `<polygon points="50,106 47,112 53,112" fill="currentColor" opacity=".45"/>`;
  s += T(126, 172, 'PC1 (42%)', { size: 8, opacity: 0.55 });
  s += T(58, 110, 'PC2 (19%)', { size: 8, opacity: 0.55 });
  clusters.forEach((cl, i) => {
    s += `<ellipse cx="${cl[0]}" cy="${cl[1]}" rx="${cl[2]}" ry="${cl[3]}" fill="${c[i]}" opacity=".13"/>`;
    for (let k = 0; k < 14; k++) {
      const x = cl[0] + gaussian(rnd) * cl[2] * 0.58;
      const y = cl[1] + gaussian(rnd) * cl[3] * 0.58;
      s += `<circle cx="${P(x)}" cy="${P(Math.max(28, Math.min(174, y)))}" r="3" fill="${c[i]}" opacity=".86" stroke="var(--panel)" stroke-width=".7"/>`;
    }
  });
  ['Cluster 1', 'Cluster 2', 'Cluster 3'].forEach((n, i) => {
    const x = 60 + i * 84;
    s += `<circle cx="${x}" cy="205" r="4" fill="${c[i]}"/>` + T(x + 9, 208, n, { size: 8, opacity: 0.68 });
  });
  return s;
};

/* 21. 相关性矩阵 */
RENDERERS.correlogram = ({ div, c }) => {
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
  const v = [
    [1, .82, .35, -.42, .18, -.65],
    [.82, 1, .55, -.28, .61, -.12],
    [.35, .55, 1, .25, -.5, .33],
    [-.42, -.28, .25, 1, .44, -.72],
    [.18, .61, -.5, .44, 1, .2],
    [-.65, -.12, .33, -.72, .2, 1]
  ];
  const cell = 30, x0 = 70, y0 = 20;
  let s = '';
  for (let i = 0; i < 6; i++) {
    s += T(x0 + i * cell + cell / 2, 15, labels[i], { anchor: 'middle', size: 8.5, opacity: 0.55 });
    s += T(x0 - 6, y0 + i * cell + cell / 2 + 3, labels[i], { anchor: 'end', size: 8.5, opacity: 0.55 });
    for (let j = 0; j < 6; j++) {
      const val = v[i][j];
      const cx = x0 + j * cell + cell / 2, cy = y0 + i * cell + cell / 2;
      s += `<rect x="${x0 + j * cell}" y="${y0 + i * cell}" width="${cell}" height="${cell}" fill="none" stroke="currentColor" opacity=".08"/>`;
      if (i === j) {
        s += `<circle cx="${cx}" cy="${cy}" r="3" fill="currentColor" opacity=".3"/>`;
      } else {
        s += `<circle cx="${cx}" cy="${cy}" r="${P(3 + Math.abs(val) * 11)}" fill="${div((val + 1) / 2)}" opacity=".93"/>`;
      }
    }
  }
  s += T(160, 212, '−1', { anchor: 'middle', size: 8, opacity: 0.4 });
  s += `<circle cx="160" cy="205" r="2" fill="${div(0)}" opacity=".4"/>`;
  s += T(174, 208, 'Pearson r', { size: 8, opacity: 0.45 });
  return s;
};

/* 22. 森林图 */
RENDERERS.forest = ({ c }) => {
  const rows = [
    ['Study A', 0.78, 0.62, 0.98], ['Study B', 0.92, 0.70, 1.21], ['Study C', 0.65, 0.48, 0.88],
    ['Study D', 1.05, 0.80, 1.38], ['Study E', 0.74, 0.55, 1.00], ['Study F', 0.88, 0.68, 1.14]
  ];
  const overall = [0.82, 0.72, 0.94];
  const lo = Math.log(0.4), hi = Math.log(1.6);
  const X = v => 112 + (Math.log(v) - lo) / (hi - lo) * 160;
  let s = '';
  [0.5, 0.75, 1, 1.25, 1.5].forEach(t => {
    s += `<line x1="${P(X(t))}" x2="${P(X(t))}" y1="24" y2="172" class="grid"/>`;
    s += T(X(t), 186, t, { anchor: 'middle', size: 8, opacity: 0.45 });
  });
  s += `<line x1="${P(X(1))}" x2="${P(X(1))}" y1="24" y2="172" stroke="currentColor" opacity=".4" stroke-dasharray="4 3"/>`;
  s += `<line x1="104" y1="172" x2="280" y2="172" class="axis"/>`;
  rows.forEach((r, i) => {
    const y = 36 + i * 20;
    s += T(96, y + 3, r[0], { anchor: 'end', size: 8.5, opacity: 0.68 });
    s += `<line x1="${P(X(r[2]))}" y1="${y}" x2="${P(X(r[3]))}" y2="${y}" stroke="${c[0]}" stroke-width="1.5"/>`;
    s += `<rect x="${P(X(r[1]) - 3.5)}" y="${y - 3.5}" width="7" height="7" rx="1" fill="${c[0]}"/>`;
  });
  const oy = 158;
  s += T(96, oy + 3, 'Overall', { anchor: 'end', size: 8.5, opacity: 0.8, weight: 700 });
  s += `<polygon points="${P(X(overall[1]))},${oy} ${P(X(overall[0]))},${oy - 7} ${P(X(overall[2]))},${oy} ${P(X(overall[0]))},${oy + 7}" fill="${c[1]}"/>`;
  s += T(164, 206, 'Hazard ratio (95% CI)', { anchor: 'middle', size: 8.5, opacity: 0.55 });
  s += T(276, 18, 'Favours treatment ← → Favours control', { anchor: 'end', size: 7.5, opacity: 0.45 });
  return s;
};

/* 23. Kaplan–Meier 生存曲线 */
RENDERERS.survival = ({ c }) => {
  const curves = [
    ['Low', [1, .93, .88, .82, .78, .72, .68, .62]],
    ['Mid', [1, .95, .86, .78, .70, .60, .54, .47]],
    ['High', [1, .80, .64, .52, .44, .32, .24, .16]]
  ];
  const X = i => 44 + i * 37, Y = v => 182 - v * 148;
  let s = '';
  [0, 0.25, 0.5, 0.75, 1].forEach(v => {
    s += `<line x1="42" x2="302" y1="${P(Y(v))}" y2="${P(Y(v))}" class="grid"/>` + T(37, Y(v) + 3, v, { anchor: 'end', size: 8, opacity: 0.45 });
  });
  s += `<line x1="42" y1="182" x2="302" y2="182" class="axis"/>`;
  [0, 20, 40, 60].forEach(m => s += T(X(m / 10), 197, m, { anchor: 'middle', size: 8, opacity: 0.5 }));
  s += T(172, 210, 'Months', { anchor: 'middle', size: 8.5, opacity: 0.5 });
  curves.forEach(([name, vals], i) => {
    let d = `M${X(0)} ${P(Y(vals[0]))}`;
    for (let k = 1; k < vals.length; k++) d += ` H${X(k)} V${P(Y(vals[k]))}`;
    s += `<path d="${d}" fill="none" stroke="${c[i]}" stroke-width="2" stroke-linejoin="round"/>`;
    [3, 5, 7].forEach(k => {
      if (k < vals.length) s += `<line x1="${X(k)}" y1="${P(Y(vals[k]) - 3)}" x2="${X(k)}" y2="${P(Y(vals[k]) + 3)}" stroke="${c[i]}" stroke-width="1.2"/>`;
    });
  });
  curves.forEach(([name], i) => {
    const x = 46 + i * 70;
    s += `<line x1="${x}" y1="18" x2="${x + 14}" y2="18" stroke="${c[i]}" stroke-width="2"/>`;
    s += T(x + 18, 21, name, { size: 8, opacity: 0.65 });
  });
  return s;
};

/* 24. 网络图 */
RENDERERS.network = ({ c }) => {
  const nodes = [
    ['TP53', .22, .22, 0], ['BRCA1', .12, .52, 0], ['ATM', .30, .50, 0],
    ['EGFR', .58, .18, 1], ['KRAS', .72, .32, 1], ['ERBB2', .60, .40, 1],
    ['CDK2', .44, .70, 2], ['CCNE1', .60, .82, 2], ['RB1', .30, .84, 2],
    ['MYC', .84, .66, 3], ['PTEN', .78, .86, 3]
  ];
  const idx = Object.fromEntries(nodes.map((n, i) => [n[0], i]));
  const edges = [
    ['TP53', 'BRCA1'], ['TP53', 'ATM'], ['BRCA1', 'ATM'], ['TP53', 'CDK2'], ['TP53', 'EGFR'],
    ['EGFR', 'KRAS'], ['EGFR', 'ERBB2'], ['KRAS', 'ERBB2'], ['ERBB2', 'MYC'],
    ['CDK2', 'CCNE1'], ['CDK2', 'RB1'], ['CCNE1', 'RB1'], ['CDK2', 'ATM'],
    ['MYC', 'PTEN'], ['MYC', 'CCNE1'], ['PTEN', 'RB1']
  ];
  const pos = nodes.map(n => [30 + n[1] * 258, 22 + n[2] * 158]);
  let s = '';
  edges.forEach(([a, b]) => {
    const p = pos[idx[a]], q = pos[idx[b]];
    s += `<line x1="${P(p[0])}" y1="${P(p[1])}" x2="${P(q[0])}" y2="${P(q[1])}" stroke="currentColor" opacity=".2" stroke-width="1.3"/>`;
  });
  nodes.forEach((n, i) => {
    s += `<circle cx="${P(pos[i][0])}" cy="${P(pos[i][1])}" r="9" fill="${c[n[3]]}" stroke="var(--panel)" stroke-width="1.5"/>`;
    s += T(pos[i][0], pos[i][1] + 19, n[0], { anchor: 'middle', size: 7.5, opacity: 0.66 });
  });
  ['Module 1', 'Module 2', 'Module 3', 'Module 4'].forEach((n, i) => {
    const x = 44 + i * 70;
    s += `<circle cx="${x}" cy="206" r="4.5" fill="${c[i]}"/>` + T(x + 9, 209, n, { size: 8, opacity: 0.64 });
  });
  return s;
};

/* 统一渲染入口 */
function renderFigureSVG(fig, ctx) {
  const body = RENDERERS[fig.id] ? RENDERERS[fig.id](ctx) : '';
  return `<svg viewBox="0 0 ${FV.w} ${FV.h}" class="fig-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${fig.name}">${body}</svg>`;
}
