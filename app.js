/* 科研绘图图谱 · 配色色卡库 —— 交互层 */
(function () {
  'use strict';

  /* ───────────── 基础工具 ───────────── */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const TYPE_LABEL = { categorical: '分类色', sequential: '顺序色', diverging: '发散色' };
  const ROLE_LABEL = { categorical: '分类色（每类一色，离散）', sequential: '顺序色（连续渐变）', diverging: '发散色（以中点为界）' };

  const LS = { mine: 'rfa.mine.v1', theme: 'rfa.theme.v1', hist: 'rfa.hist.v1' };
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 忽略隐私模式写入失败 */ }
    }
  };

  let mine = store.get(LS.mine, []);
  let history = store.get(LS.hist, []);
  let draft = [];
  let toastTimer = null;
  const state = {
    view: 'palettes', palId: 'npg', palType: 'all', palTag: '全部', palQuery: '',
    figCat: '全部', figQuery: '', cvd: 'none', picked: '#FFFFFF'
  };

  function allPalettes() { return PALETTES.concat(mine); }
  function paletteById(id) { return allPalettes().find(p => p.id === id) || PALETTES[0]; }
  function currentPalette() { return paletteById(state.palId); }

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
  }

  async function copyText(text, okMsg) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { /* fallback */ }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) { ok = false; }
    }
    toast(ok ? (okMsg || '已复制到剪贴板') : '复制失败，请手动选择复制');
    return ok;
  }

  /* ───────────── 主题 ───────────── */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    store.set(LS.theme, theme);
  }
  const savedTheme = store.get(LS.theme, null);
  applyTheme(savedTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  /* ───────────── 视图切换 ───────────── */
  function switchView(view) {
    state.view = view;
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
    $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $('#tabs').addEventListener('click', e => {
    const btn = e.target.closest('.tab');
    if (btn) switchView(btn.dataset.view);
  });
  $('.brand').addEventListener('click', e => { e.preventDefault(); switchView('palettes'); });

  /* ───────────── Hero ───────────── */
  function renderHero() {
    const unique = new Set(PALETTES.flatMap(p => p.colors));
    $('#heroStats').innerHTML = `
      <div class="stat"><b>${PALETTES.length + mine.length}</b><span>套色卡</span></div>
      <div class="stat"><b>${FIGURES.length}</b><span>种科研图表</span></div>
      <div class="stat"><b>${unique.size}</b><span>个独立颜色</span></div>
      <div class="stat"><b>4</b><span>种色觉模拟</span></div>`;
    const picks = [
      ...PALETTES.find(p => p.id === 'npg').colors.slice(0, 5),
      ...PALETTES.find(p => p.id === 'okabe').colors.slice(0, 4),
      ...PALETTES.find(p => p.id === 'viridis').colors.slice(2, 6),
      ...PALETTES.find(p => p.id === 'rdbu').colors.slice(0, 3)
    ];
    $('#heroArt').innerHTML = picks.map(hex => `<div class="hero-tile" data-hex="${hex}" style="background:${hex}"></div>`).join('');
  }

  /* ───────────── 色卡卡片 ───────────── */
  function isFaved(p) {
    return mine.some(m => (m.from && m.from === p.id) || (m.colors.join() === p.colors.join()));
  }

  function paletteCardHTML(p, opts) {
    opts = opts || {};
    const active = p.id === state.palId;
    const sw = p.colors.map(hex =>
      `<button class="swatch" style="background:${hex}" data-copy="${hex}" aria-label="复制 ${hex}"><span class="hex">${hex}</span></button>`
    ).join('');
    const tags = (p.tags || []).slice(0, 4).map(t =>
      `<span class="tag${t === '色盲友好' ? ' good' : t === '顶刊' ? ' hl' : ''}">${esc(t)}</span>`
    ).join('');
    const fav = isFaved(p);
    const actions = opts.custom ? `
      <button class="mini-btn primary" data-act="apply">${active ? '当前使用中' : '套用到图谱'}</button>
      <button class="mini-btn" data-act="detail">预览</button>
      <button class="mini-btn" data-act="copy">复制 HEX</button>
      <button class="mini-btn icon" data-act="del" title="删除这套配色">删除</button>` : `
      <button class="mini-btn primary" data-act="apply">${active ? '当前使用中' : '套用到图谱'}</button>
      <button class="mini-btn" data-act="detail">预览 / 代码</button>
      <button class="mini-btn" data-act="copy">复制 HEX</button>
      <button class="mini-btn icon ${fav ? 'faved' : ''}" data-act="fav" title="${fav ? '取消收藏' : '加入我的配色'}">${fav ? '★' : '☆'}</button>`;
    return `
    <article class="pal-card${active ? ' active' : ''}" data-id="${esc(p.id)}">
      <div class="pal-card-body">
        <div class="card-head">
          <div>
            <h3>${esc(p.name)}</h3>
            <p class="sub">${esc(p.source || '')}</p>
          </div>
          <span class="type-chip t-${p.type}">${TYPE_LABEL[p.type] || '分类色'}</span>
        </div>
        <div class="swatches">${sw}</div>
        <p class="pal-note">${esc(p.note || '')}</p>
        <div class="tags">${tags}</div>
      </div>
      <div class="card-actions">${actions}</div>
    </article>`;
  }

  /* ───────────── 色卡库页 ───────────── */
  function tagList() {
    const preferred = ['顶刊', '色盲友好', '经典', '柔和', '高对比', '渐变', '发散', '现代', '医学', '印刷友好', '单色', '自然', '人文'];
    const set = new Set();
    PALETTES.forEach(p => (p.tags || []).forEach(t => set.add(t)));
    const ordered = preferred.filter(t => set.has(t));
    const rest = [...set].filter(t => !ordered.includes(t));
    return ['全部', ...ordered, ...rest];
  }

  function renderTagChips() {
    $('#palTagChips').innerHTML = tagList().map(t =>
      `<button class="chip${state.palTag === t ? ' active' : ''}" data-tag="${t}">${t}</button>`
    ).join('');
  }

  function filteredPalettes() {
    const q = state.palQuery.trim().toLowerCase();
    return PALETTES.filter(p => {
      if (state.palType !== 'all' && p.type !== state.palType) return false;
      if (state.palTag !== '全部' && !(p.tags || []).includes(state.palTag)) return false;
      if (q) {
        const hay = [p.name, p.zh, p.source, p.note, ...(p.tags || [])].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderPalettes() {
    const list = filteredPalettes();
    $('#paletteGrid').innerHTML = list.map(p => paletteCardHTML(p, { custom: false })).join('');
    $('#palCount').textContent = `${list.length} 套`;
    $('#palEmpty').hidden = list.length !== 0;
  }

  $('#palSearch').addEventListener('input', e => { state.palQuery = e.target.value; renderPalettes(); });
  $('#palTypeSeg').addEventListener('click', e => {
    const btn = e.target.closest('button[data-type]');
    if (!btn) return;
    state.palType = btn.dataset.type;
    $$('#palTypeSeg button').forEach(b => b.classList.toggle('active', b === btn));
    renderPalettes();
  });
  $('#palTagChips').addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.palTag = btn.dataset.tag;
    renderTagChips();
    renderPalettes();
  });

  function setCurrentPalette(id) {
    state.palId = id;
    updateAtlas();
    renderPalettes();
    renderMine();
    renderFigureGrid();
  }

  function handleCardClick(e) {
    const sw = e.target.closest('.swatch');
    if (sw) { copyText(sw.dataset.copy, `已复制 ${sw.dataset.copy}`); return; }
    const actBtn = e.target.closest('[data-act]');
    if (!actBtn) return;
    const card = actBtn.closest('.pal-card');
    if (!card) return;
    const id = card.dataset.id;
    const p = paletteById(id);
    const act = actBtn.dataset.act;
    if (act === 'apply') {
      setCurrentPalette(id);
      toast(`已套用「${p.name}」，可在「绘图图谱」查看效果`);
    } else if (act === 'detail') {
      openPaletteModal(id);
    } else if (act === 'copy') {
      copyText(p.colors.join(', '), `已复制「${p.name}」整套 HEX`);
    } else if (act === 'fav') {
      toggleFavorite(p);
    } else if (act === 'del') {
      mine = mine.filter(m => m.id !== id);
      store.set(LS.mine, mine);
      if (state.palId === id) state.palId = 'npg';
      renderAllAfterMineChange();
      toast('已删除');
    }
  }
  $('#paletteGrid').addEventListener('click', handleCardClick);
  $('#mineGrid').addEventListener('click', handleCardClick);

  function toggleFavorite(p) {
    if (isFaved(p)) {
      mine = mine.filter(m => !((m.from && m.from === p.id) || m.colors.join() === p.colors.join()));
      toast('已取消收藏');
    } else {
      mine.unshift({
        id: 'my-' + Date.now().toString(36) + Math.floor(Math.random() * 999).toString(36),
        name: p.name + ' · 收藏', type: p.type, tags: ['收藏', ...(p.tags || []).slice(0, 2)],
        source: p.source, note: p.note, colors: p.colors.slice(), custom: true, from: p.id
      });
      toast(`已加入「我的配色」：${p.name}`);
    }
    store.set(LS.mine, mine);
    renderAllAfterMineChange();
  }

  function renderAllAfterMineChange() {
    updateAtlas();
    renderPalettes();
    renderMine();
    renderHero();
  }

  /* ───────────── 色卡详情弹窗 ───────────── */
  const PREVIEW_SET = {
    categorical: [['line', '折线图'], ['bar', '柱状图'], ['donut', '环形图'], ['network', '网络图']],
    sequential: [['heatmap', '热图'], ['area', '面积图'], ['density', '密度图'], ['histogram', '直方图']],
    diverging: [['heatmap', '热图'], ['correlogram', '相关矩阵'], ['volcano', '火山图'], ['pca', '降维散点']]
  };

  function fmtList(list, perLine) {
    const rows = [];
    for (let i = 0; i < list.length; i += perLine) rows.push(list.slice(i, i + perLine).join(', '));
    return rows.join(',\n');
  }

  function paletteCode(p) {
    const hexes = p.colors.map(c => `'${c}'`);
    const pyList = fmtList(hexes, 6);
    const rList = fmtList(p.colors.map(c => `"${c}"`), 6);
    let python;
    if (p.type === 'categorical') {
      python = `PALETTE = [\n${pyList.replace(/'/g, "'")}\n]\n\nimport matplotlib.pyplot as plt\nplt.rcParams['axes.prop_cycle'] = plt.cycler(color=PALETTE)`;
    } else {
      python = `PALETTE = [\n${pyList}\n]\n\nfrom matplotlib.colors import LinearSegmentedColormap\ncmap = LinearSegmentedColormap.from_list('my_cmap', PALETTE)`;
    }
    let r;
    if (p.type === 'categorical') {
      r = `library(ggplot2)\npal <- c(\n${rList}\n)\nscale_color_manual(values = pal)`;
    } else {
      r = `library(ggplot2)\npal <- c(\n${rList}\n)\nscale_fill_gradientn(colours = pal)`;
    }
    const css = `:root {\n${p.colors.map((c, i) => `  --pal-${i + 1}: ${c};`).join('\n')}\n}`;
    return { python, r, css };
  }

  function openPaletteModal(id) {
    const p = paletteById(id);
    const ctx = buildCtx(p);
    const previews = PREVIEW_SET[p.type] || PREVIEW_SET.categorical;
    const prevHTML = previews.map(([fid, cap]) => {
      const fig = FIGURES.find(f => f.id === fid);
      return `<div class="pm-prev">${renderFigureSVG(fig, ctx)}<div class="cap">${cap}</div></div>`;
    }).join('');
    const swatches = p.colors.map(hex => {
      const rgb = hex2rgb(hex);
      return `<div class="pm-swat">
        <div class="big" style="background:${hex}"></div>
        <div class="meta">
          <div class="hex">${hex}<button data-copy-mini="${hex}" title="复制">复制</button></div>
          <div class="rgb">rgb(${rgb.join(', ')})</div>
        </div>
      </div>`;
    }).join('');
    const dE = minPairwiseDelta(p);
    const stats = [
      `<span class="pm-stat"><b>${p.colors.length}</b> 色</span>`,
      `<span class="pm-stat">${TYPE_LABEL[p.type]}</span>`
    ];
    if (dE != null) {
      const grade = dE >= 22 ? ['#2e7d55', '区分度优秀'] : dE >= 12 ? ['#b07a1a', '区分度良好'] : ['#c0392b', '部分颜色偏近'];
      stats.push(`<span class="pm-stat"><i class="dot" style="background:${grade[0]}"></i>最小色差 ΔE <b>${dE.toFixed(1)}</b> · ${grade[1]}</span>`);
    }
    if ((p.tags || []).includes('色盲友好')) stats.push(`<span class="pm-stat"><i class="dot" style="background:#2e7d55"></i>色觉友好标注</span>`);
    stats.push(`<span class="pm-stat">来源 · ${esc(p.source || '自建')}</span>`);

    const code = paletteCode(p);
    const fav = isFaved(p);
    const html = `
      <div class="md-head">
        <div>
          <h2>${esc(p.name)}</h2>
          <p class="md-sub">${esc(p.zh || '')}${p.zh ? ' · ' : ''}${esc(p.source || '')}</p>
        </div>
        <span class="type-chip t-${p.type}">${TYPE_LABEL[p.type]}</span>
      </div>
      <p class="md-note">${esc(p.note || '')}</p>
      <div class="pm-swatches">${swatches}</div>
      <div class="pm-stats">${stats.join('')}</div>
      <div class="md-section-title">套用到图表</div>
      <div class="pm-previews">${prevHTML}</div>
      <div class="md-section-title">复制代码</div>
      <div class="code-grid">
        <div class="code-card"><h4>Python · matplotlib</h4><button class="copy-code" data-copy-code="python">复制</button><pre id="code-py">${esc(code.python)}</pre></div>
        <div class="code-card"><h4>R · ggplot2</h4><button class="copy-code" data-copy-code="r">复制</button><pre id="code-r">${esc(code.r)}</pre></div>
        <div class="code-card"><h4>CSS Variables</h4><button class="copy-code" data-copy-code="css">复制</button><pre id="code-css">${esc(code.css)}</pre></div>
      </div>
      <div class="md-actions">
        <button class="btn primary" data-md-act="apply">套用到图谱</button>
        <button class="btn ghost" data-md-act="copy-rgb">复制 RGB</button>
        <button class="btn ghost" data-md-act="copy-json">复制 JSON</button>
        <button class="btn ghost" data-md-act="fav">${fav ? '★ 已在我的配色' : '☆ 加入我的配色'}</button>
      </div>`;
    openModal(html);
    const body = $('#modalBody');
    body.dataset.palette = p.id;
    body.querySelectorAll('[data-copy-mini]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.copyMini, `已复制 ${b.dataset.copyMini}`)));
    body.querySelectorAll('.copy-code').forEach(b => b.addEventListener('click', () => {
      const which = b.dataset.copyCode;
      copyText(which === 'python' ? code.python : which === 'r' ? code.r : code.css, '代码已复制');
    }));
    body.querySelectorAll('[data-md-act]').forEach(b => b.addEventListener('click', () => {
      const act = b.dataset.mdAct;
      if (act === 'apply') { setCurrentPalette(p.id); closeModal(); switchView('figures'); toast(`已套用「${p.name}」`); }
      else if (act === 'copy-rgb') copyText(p.colors.map(c => `rgb(${hex2rgb(c).join(', ')})`).join(', '), '已复制整套 RGB');
      else if (act === 'copy-json') copyText(JSON.stringify(p, null, 2), '已复制 JSON');
      else if (act === 'fav') { toggleFavorite(p); b.textContent = isFaved(p) ? '★ 已在我的配色' : '☆ 加入我的配色'; }
    }));
  }

  /* ───────────── 弹窗基础 ───────────── */
  const modal = $('#modal');
  function openModal(html) {
    $('#modalBody').innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.modal-panel', modal).scrollTop = 0;
    const closeBtn = $('.modal-close', modal);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    $('#modalBody').innerHTML = '';
  }
  modal.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  /* ───────────── 绘图图谱页 ───────────── */
  function updateAtlas() {
    const sel = $('#curSelect');
    let opts = '<optgroup label="内置色卡">' + PALETTES.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('') + '</optgroup>';
    if (mine.length) {
      opts += '<optgroup label="我的配色">' + mine.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('') + '</optgroup>';
    }
    sel.innerHTML = opts;
    const cur = currentPalette();
    sel.value = cur.id;
    const stripeColors = cur.colors.length > 8 ? resampleList(cur.colors, 8) : cur.colors;
    $('#curStripe').innerHTML = stripeColors.map(c => `<i style="background:${c}"></i>`).join('');
  }

  function renderFigCatChips() {
    $('#figCatChips').innerHTML = FIGURE_CATEGORIES.map(c =>
      `<button class="chip${state.figCat === c ? ' active' : ''}" data-cat="${c}">${c}</button>`
    ).join('');
  }

  function renderFigureGrid() {
    const q = state.figQuery.trim().toLowerCase();
    const list = FIGURES.filter(f => {
      if (state.figCat !== '全部' && f.cat !== state.figCat) return false;
      if (q) {
        const hay = [f.name, f.en, f.cat, f.use, ...(f.tags || [])].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const ctx = buildCtx(currentPalette());
    $('#figureGrid').innerHTML = list.map(f => `
      <article class="fig-card" data-id="${f.id}" tabindex="0" role="button" aria-label="查看 ${esc(f.name)} 详情">
        <div class="fig-preview">${renderFigureSVG(f, ctx)}</div>
        <div class="fig-meta"><h3>${esc(f.name)}<span class="en">${esc(f.en)}</span></h3><span class="cat-chip">${f.cat}</span></div>
        <p class="fig-use">${esc(f.use)}</p>
        <div class="tags">${(f.tags || []).map(t => `<span class="tag">${t}</span>`).join('')}</div>
      </article>`).join('');
    $('#figCount').textContent = `${list.length} / ${FIGURES.length} 种`;
    $('#figEmpty').hidden = list.length !== 0;
  }

  $('#curSelect').addEventListener('change', e => {
    setCurrentPalette(e.target.value);
    const p = paletteById(e.target.value);
    toast(`已切换色卡：${p.name}`);
  });
  $('#cvdSeg').addEventListener('click', e => {
    const btn = e.target.closest('button[data-cvd]');
    if (!btn) return;
    state.cvd = btn.dataset.cvd;
    $$('#cvdSeg button').forEach(b => b.classList.toggle('active', b === btn));
    document.body.classList.remove('cvd-protan', 'cvd-deutan', 'cvd-tritan');
    if (state.cvd !== 'none') document.body.classList.add('cvd-' + state.cvd);
  });
  $('#figCatChips').addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.figCat = btn.dataset.cat;
    renderFigCatChips();
    renderFigureGrid();
  });
  $('#figSearch').addEventListener('input', e => { state.figQuery = e.target.value; renderFigureGrid(); });
  $('#figureGrid').addEventListener('click', e => {
    const card = e.target.closest('.fig-card');
    if (card) openFigureModal(card.dataset.id);
  });
  $('#figureGrid').addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.fig-card');
    if (card) { e.preventDefault(); openFigureModal(card.dataset.id); }
  });

  function openFigureModal(id) {
    const f = FIGURES.find(x => x.id === id);
    if (!f) return;
    const p = currentPalette();
    const ctx = buildCtx(p);
    const html = `
      <div class="md-head">
        <div>
          <h2>${esc(f.name)}<span class="en">${esc(f.en)}</span></h2>
          <p class="md-sub">${f.cat} · 当前色卡：${esc(p.name)}</p>
        </div>
        <span class="cat-chip">${f.cat}</span>
      </div>
      <div class="fig-hero">${renderFigureSVG(f, ctx)}</div>
      <div class="info-grid">
        <div class="info-item"><h4>适用场景</h4><p>${esc(f.use)}</p></div>
        <div class="info-item"><h4>数据形态</h4><p>${esc(f.data)}</p></div>
        <div class="info-item"><h4>推荐色卡类型</h4><p>${ROLE_LABEL[f.role] || ROLE_LABEL.categorical}</p></div>
        <div class="info-item"><h4>常见误区</h4><p>${esc(f.pitfall)}</p></div>
        <div class="info-item wide"><h4>设计要点</h4><ul>${(f.tips || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
      </div>
      <div class="md-section-title">Python 示例</div>
      <div class="code-card"><h4>matplotlib / seaborn</h4><button class="copy-code" data-copy-code="fig">复制代码</button><pre>${esc(f.code)}</pre></div>
      <div class="md-actions">
        <button class="btn ghost" data-md-act="close-fig">关闭</button>
      </div>`;
    openModal(html);
    const body = $('#modalBody');
    const cb = body.querySelector('.copy-code');
    if (cb) cb.addEventListener('click', () => copyText(f.code, '代码已复制'));
    const closeBtn = body.querySelector('[data-md-act="close-fig"]');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
  }

  /* ───────────── 图片取色器 ───────────── */
  const dropZone = $('#dropZone');
  const fileInput = $('#fileInput');
  const pickCanvas = $('#pickCanvas');
  const canvasWrap = $('#canvasWrap');
  const extractBtn = $('#extractBtn');
  let imageLoaded = false;

  dropZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) loadImageFile(fileInput.files[0]);
    fileInput.value = '';
  });
  ['dragenter', 'dragover'].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.remove('drag'); }));
  dropZone.addEventListener('drop', e => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) loadImageFile(file);
  });
  $('#resetImg').addEventListener('click', () => {
    canvasWrap.hidden = true;
    dropZone.hidden = false;
    imageLoaded = false;
    extractBtn.disabled = true;
  });

  function loadImageFile(file) {
    if (!file.type.startsWith('image/')) { toast('请选择图片文件'); return; }
    if (file.size > 20 * 1024 * 1024) { toast('图片不能超过 20 MB'); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxSide = 1400;
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      pickCanvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      pickCanvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = pickCanvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, pickCanvas.width, pickCanvas.height);
      dropZone.hidden = true;
      canvasWrap.hidden = false;
      imageLoaded = true;
      extractBtn.disabled = false;
      $('#domColors').innerHTML = '<p class="hint">点击「提取主色」分析图片的代表色。</p>';
      URL.revokeObjectURL(url);
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('图片加载失败，请换一张试试'); };
    img.src = url;
  }

  pickCanvas.addEventListener('click', e => {
    if (!imageLoaded) return;
    const rect = pickCanvas.getBoundingClientRect();
    const x = Math.min(pickCanvas.width - 1, Math.max(0, Math.floor((e.clientX - rect.left) * pickCanvas.width / rect.width)));
    const y = Math.min(pickCanvas.height - 1, Math.max(0, Math.floor((e.clientY - rect.top) * pickCanvas.height / rect.height)));
    const d = pickCanvas.getContext('2d').getImageData(x, y, 1, 1).data;
    const hex = rgb2hex(d[0], d[1], d[2]);
    setPicked(hex, true);
  });

  function setPicked(hex, addHistory) {
    state.picked = hex;
    const rgb = hex2rgb(hex);
    $('#pickedSwatch').style.background = hex;
    $('#pickedHex').textContent = hex;
    $('#pickedRgb').textContent = `rgb(${rgb.join(', ')})`;
    if (addHistory) {
      history = [hex, ...history.filter(h => h !== hex)].slice(0, 24);
      store.set(LS.hist, history);
      renderHistory();
    }
  }
  $('#copyPicked').addEventListener('click', () => copyText(state.picked, `已复制 ${state.picked}`));

  function renderHistory() {
    const box = $('#history');
    if (!history.length) { box.innerHTML = '<p class="hint">还没有取色记录。</p>'; return; }
    box.innerHTML = history.map(h => `<button class="his-dot" style="background:${h}" data-hex="${h}" title="${h}（点击复制）"></button>`).join('');
  }
  $('#history').addEventListener('click', e => {
    const b = e.target.closest('.his-dot');
    if (b) { setPicked(b.dataset.hex, false); copyText(b.dataset.hex, `已复制 ${b.dataset.hex}`); }
  });
  $('#clearHistory').addEventListener('click', () => { history = []; store.set(LS.hist, history); renderHistory(); });

  function extractDominantColors(canvas, k) {
    const size = 96;
    const tmp = document.createElement('canvas');
    const ratio = canvas.height / canvas.width;
    tmp.width = size;
    tmp.height = Math.max(1, Math.round(size * ratio));
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.drawImage(canvas, 0, 0, tmp.width, tmp.height);
    const data = tctx.getImageData(0, 0, tmp.width, tmp.height).data;
    const all = [], filtered = [];
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const p = [data[i], data[i + 1], data[i + 2]];
      all.push(p);
      const lum = (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
      if (lum < 0.96 && lum > 0.04) filtered.push(p);
    }
    const pts = filtered.length >= 60 ? filtered : all;
    if (!pts.length) return [];
    k = Math.min(k, pts.length);
    const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    const centers = [];
    const mean = pts.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]).map(v => v / pts.length);
    centers.push(pts.reduce((best, p) => dist2(p, mean) < dist2(best, mean) ? p : best, pts[0]).slice());
    while (centers.length < k) {
      let best = null, bestD = -1;
      for (const p of pts) {
        let d = Infinity;
        for (const c of centers) d = Math.min(d, dist2(p, c));
        if (d > bestD) { bestD = d; best = p; }
      }
      if (!best) break;
      centers.push(best.slice());
    }
    const assign = new Array(pts.length).fill(0);
    for (let iter = 0; iter < 10; iter++) {
      const sums = centers.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < pts.length; i++) {
        let bi = 0, bd = Infinity;
        for (let c = 0; c < centers.length; c++) {
          const d = dist2(pts[i], centers[c]);
          if (d < bd) { bd = d; bi = c; }
        }
        assign[i] = bi;
        const s = sums[bi];
        s[0] += pts[i][0]; s[1] += pts[i][1]; s[2] += pts[i][2]; s[3]++;
      }
      sums.forEach((s, c) => { if (s[3]) centers[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
    }
    const counts = centers.map(() => 0);
    assign.forEach(i => counts[i]++);
    const res = centers.map((c, i) => ({ hex: rgb2hex(c[0], c[1], c[2]), share: counts[i] / pts.length }));
    return res.filter(r => r.share > 0.005).sort((a, b) => b.share - a.share);
  }

  extractBtn.addEventListener('click', () => {
    if (!imageLoaded) return;
    const list = extractDominantColors(pickCanvas, 6);
    const box = $('#domColors');
    if (!list.length) { box.innerHTML = '<p class="hint">没有提取到有效颜色。</p>'; return; }
    box.innerHTML = list.map(item =>
      `<button class="dom-swatch" style="background:${item.hex}" data-hex="${item.hex}" title="复制 ${item.hex}"></button>`
    ).join('') + `<button class="btn small primary" id="saveDom">＋ 存为我的配色</button>`;
    box.querySelectorAll('.dom-swatch').forEach(b => b.addEventListener('click', () => {
      setPicked(b.dataset.hex, true);
      copyText(b.dataset.hex, `已复制 ${b.dataset.hex}`);
    }));
    $('#saveDom').addEventListener('click', () => {
      const d = new Date();
      const stamp = `${d.getMonth() + 1}-${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      mine.unshift({
        id: 'my-' + Date.now().toString(36) + Math.floor(Math.random() * 999).toString(36),
        name: `图片取色 ${stamp}`, type: 'categorical', tags: ['取色'],
        source: '图片取色器', note: '从上传图片中提取的代表色（K-means）。', colors: list.map(x => x.hex), custom: true
      });
      store.set(LS.mine, mine);
      renderAllAfterMineChange();
      toast('已保存到「我的配色」');
    });
  });

  /* ───────────── 我的配色 ───────────── */
  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return rgb2hex(f(0) * 255, f(8) * 255, f(4) * 255);
  }

  function randomPalette(n) {
    n = n || 5;
    const base = Math.random() * 360;
    const schemes = [
      [0, 28, 58, 200, 228, 160, 300, 120],
      [0, 32, 64, 96, 128, 210, 240, 300],
      [0, 16, 32, 190, 206, 222, 330, 45]
    ];
    const scheme = schemes[Math.floor(Math.random() * schemes.length)];
    const lights = [36, 50, 64, 44, 58, 72, 50, 62];
    return Array.from({ length: n }, (_, i) => hslToHex(base + scheme[i % scheme.length], 48 + Math.random() * 18, lights[i % lights.length] + (Math.random() * 8 - 4)));
  }

  function renderDraft() {
    const box = $('#draftSwatches');
    if (!draft.length) {
      box.innerHTML = '<p class="hint">这里会显示你挑选的颜色（至少 2 个颜色才能保存，最多 12 个）。</p>';
      return;
    }
    box.innerHTML = draft.map((hex, i) =>
      `<span class="draft-chip" style="background:${hex}" title="${hex}"><button data-remove="${i}" aria-label="移除 ${hex}">✕</button></span>`
    ).join('');
    box.querySelectorAll('button[data-remove]').forEach(b => b.addEventListener('click', () => {
      draft.splice(Number(b.dataset.remove), 1);
      renderDraft();
    }));
  }

  function renderMine() {
    $('#mineGrid').innerHTML = mine.map(p => paletteCardHTML(p, { custom: true })).join('');
    $('#mineEmpty').hidden = mine.length !== 0;
    const badge = $('#mineCount');
    badge.hidden = mine.length === 0;
    badge.textContent = mine.length;
    $('#mineTitleCount').textContent = mine.length ? `${mine.length} 套` : '';
  }

  $('#addColorBtn').addEventListener('click', () => {
    const hex = $('#addColor').value.toUpperCase();
    if (draft.length >= 12) { toast('最多添加 12 个颜色'); return; }
    if (draft.includes(hex)) { toast('这个颜色已经在草稿里了'); return; }
    draft.push(hex);
    renderDraft();
  });
  $('#randBtn').addEventListener('click', () => {
    draft = randomPalette(5);
    renderDraft();
    toast('已随机生成一组配色，可继续增删');
  });
  $('#clearDraft').addEventListener('click', () => { draft = []; renderDraft(); });
  $('#saveDraft').addEventListener('click', () => {
    if (draft.length < 2) { toast('至少需要 2 个颜色'); return; }
    const nameInput = $('#newName');
    const name = (nameInput.value.trim() || `我的配色 ${mine.length + 1}`).slice(0, 40);
    mine.unshift({
      id: 'my-' + Date.now().toString(36) + Math.floor(Math.random() * 999).toString(36),
      name, type: 'categorical', tags: ['自建'], source: '我的配色', note: '自建配色方案。', colors: draft.slice(), custom: true
    });
    store.set(LS.mine, mine);
    draft = [];
    nameInput.value = '';
    renderDraft();
    renderAllAfterMineChange();
    toast(`已保存「${name}」`);
  });
  $('#exportMine').addEventListener('click', () => {
    if (!mine.length) { toast('还没有可导出的配色'); return; }
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), palettes: mine }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-palettes.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('已导出 my-palettes.json');
  });

  /* ───────────── 全局事件 & 初始化 ───────────── */
  $('#themeBtn').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  renderHero();
  renderTagChips();
  renderPalettes();
  renderFigCatChips();
  updateAtlas();
  renderFigureGrid();
  renderDraft();
  renderMine();
  renderHistory();
  setPicked(state.picked, false);
})();
