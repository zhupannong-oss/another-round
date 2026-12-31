/* Another Round — 个人饮酒记录（纯前端静态应用，数据存 localStorage） */
(() => {
  'use strict';

  const STORE_KEY = 'another-round:records:v1';
  const CUSTOM_KEY = 'another-round:custom-brands:v1';
  const LIANG_ML = 50;
  const CATMAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
  const BRANDMAP = Object.fromEntries(BRANDS.map(b => [b.id, b]));
  const COMPANIES = [
    { id: 'solo', name: '独酌' },
    { id: 'friends', name: '朋友小聚' },
    { id: 'crowd', name: '众宾欢也' }
  ];
  const COMPANYMAP = Object.fromEntries(COMPANIES.map(c => [c.id, c.name]));
  const companyOf = r => r.company || (r.people == null ? 'solo' : Number(r.people) === 1 ? 'solo' : Number(r.people) >= 5 ? 'crowd' : 'friends');

  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const localDate = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const todayStr = () => localDate(new Date());
  const toUTC = s => { const [y,m,d] = s.split('-').map(Number); return Date.UTC(y, m-1, d); };
  const dayDiff = (a, b) => Math.round((toUTC(b) - toUTC(a)) / 86400000);
  const shiftDate = (s, n) => { const d = new Date(toUTC(s)); d.setUTCDate(d.getUTCDate()+n); return localDate(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); };
  const fmt = n => (Math.round(n*10)/10).toLocaleString('zh-CN');
  const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7);

  /* ---------- 数据层（独立模块，便于日后替换为云端同步） ---------- */
  const store = {
    load(k, fallback) {
      try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : fallback; }
      catch (e) { return fallback; }
    },
    save(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
    all() { return records.slice(); },
    add(rec) { records.push(rec); this.persist(); },
    update(id, patch) {
      const i = records.findIndex(r => r.id === id);
      if (i < 0) return;
      records[i] = { ...records[i], ...patch, updatedAt: new Date().toISOString() };
      this.persist();
    },
    remove(id) { records = records.filter(r => r.id !== id); this.persist(); },
    clearAll() { records = []; customBrands = []; this.persist(); },
    persist() { this.save(STORE_KEY, records); this.save(CUSTOM_KEY, customBrands); }
  };

  let records = store.load(STORE_KEY, []);
  let customBrands = store.load(CUSTOM_KEY, []);
  let view = 'calendar';
  let calYear, calMonth, statMeasure = 'volume';
  let editingId = null, pendingImport = null, confirmHandler = null;
  const now = new Date();
  calYear = now.getFullYear(); calMonth = now.getMonth();

  /* ---------- 换算 ---------- */
  function unitOf(cat) { return CATMAP[cat] ? CATMAP[cat].unit : 'ml'; }
  function defaultCup(cat) { return CATMAP[cat] ? CATMAP[cat].factor : 1; }
  function toMl(cat, amount, unit, cup) {
    if (unit === '两') return Math.round(amount * LIANG_ML * 10) / 10;
    if (unit === '杯') return Math.round(amount * (Number(cup) || defaultCup(cat)) * 10) / 10;
    return Math.round(amount * 10) / 10;
  }

  /* ---------- 品牌数据 ---------- */
  function brandsOf(cat) {
    return BRANDS.filter(b => b.cat === cat).concat(customBrands.filter(b => b.cat === cat));
  }
  function findBrand(id) { return BRANDMAP[id] || customBrands.find(b => b.id === id) || null; }

  /* ---------- 视图切换 ---------- */
  function setView(v) {
    view = v;
    $('#view-calendar').classList.toggle('hidden', v !== 'calendar');
    $('#view-stats').classList.toggle('hidden', v !== 'stats');
    $('#tab-calendar').classList.toggle('active', v === 'calendar');
    $('#tab-stats').classList.toggle('active', v === 'stats');
    $('#tab-calendar').setAttribute('aria-selected', String(v === 'calendar'));
    $('#tab-stats').setAttribute('aria-selected', String(v === 'stats'));
    render();
  }
  function render() { if (view === 'calendar') renderCalendar(); else renderStats(); }

  /* ---------- 月历 ---------- */
  function renderCalendar() {
    const y = calYear, m = calMonth, t = todayStr();
    $('#cal-title').textContent = `${y} 年 ${m+1} 月`;
    const first = new Date(y, m, 1);
    const start = new Date(y, m, 1 - first.getDay());
    const limit = window.innerWidth <= 768 ? 2 : 3;
    const byDate = new Map();
    records.forEach(r => { if (!byDate.has(r.date)) byDate.set(r.date, []); byDate.get(r.date).push(r); });
    byDate.forEach(a => a.sort((x, z) => (x.createdAt || '').localeCompare(z.createdAt || '') || x.id.localeCompare(z.id)));

    let html = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const ds = localDate(d);
      const out = d.getMonth() !== m;
      const dayRecs = byDate.get(ds) || [];
      const groups = [], gmap = new Map();
      dayRecs.forEach(r => {
        const key = r.img || r.brandName;
        if (!gmap.has(key)) { const g = { img: r.img, name: r.brandName, count: 0 }; gmap.set(key, g); groups.push(g); }
        gmap.get(key).count++;
      });
      const shown = groups.slice(0, limit), rest = groups.slice(limit);
      let imgs = `<div class="cal-imgs ${limit === 2 ? 'two' : 'three'}">`;
      shown.forEach(g => {
        imgs += `<span class="thumb-wrap"><img src="${esc(g.img)}" alt="${esc(g.name)}" title="${esc(g.name)}${g.count>1?' ×'+g.count+' 条':''}" loading="lazy">` +
          (g.count > 1 ? `<span class="badge">×${g.count}</span>` : '') + `</span>`;
      });
      if (rest.length) imgs += `<span class="more-badge" title="还有 ${rest.map(g=>g.name).join('、')}">＋${rest.length} 种</span>`;
      imgs += `</div>`;
      html += `<div class="cal-cell ${out?'out':''} ${dayRecs.length?'has':''} ${ds===t?'today':''}" data-date="${ds}" role="gridcell" tabindex="0">` +
        `<div class="cal-num">${d.getDate()}</div>${imgs}</div>`;
    }
    $('#calendar').innerHTML = html;
    renderRhythmBar();
  }

  /* ---------- 月历主页节律条 ---------- */
  function renderRhythmBar() {
    const s = stats();
    const items = [
      { label: '连续饮酒天数', val: s.cur, unit: '天', sub: `本年度最长 ${s.maxStreak} 天` },
      { label: '连续未饮酒天数', val: records.length ? s.noDrink : '—', unit: '天', sub: '自今日向前回溯' },
      { label: '最后一次喝酒距今', val: s.lastDays === null ? '—' : s.lastDays, unit: '天', sub: '今日饮酒为 0 天' }
    ];
    $('#rhythm-bar').innerHTML = items.map(i =>
      `<div class="rb-item"><div><span class="rb-label">${i.label}</span><span class="rb-sub">${i.sub}</span></div>
       <span class="rb-value">${i.val}<i>${i.unit}</i></span></div>`).join('');
  }

  /* ---------- 当日详情 ---------- */
  function openDay(date) {
    const list = records.filter(r => r.date === date)
      .sort((a,b) => (a.createdAt||'').localeCompare(b.createdAt||'') || a.id.localeCompare(b.id));
    const total = list.reduce((s,r) => s + r.volumeMl, 0);
    $('#day-title').textContent = `${date.replace(/-/g, ' / ')}`;
    $('#day-summary').textContent = list.length ? `共 ${list.length} 条记录 · 合计 ${fmt(total)} ml` : '当日暂无饮酒记录';
    $('#day-list').innerHTML = list.length ? list.map(r => {
      const c = CATMAP[r.cat] || {name:'其他'};
      const amt = `${fmt(r.amount)} ${esc(r.unit)}${r.unit==='杯' && r.cupSizeMl ? '（'+fmt(r.cupSizeMl)+' ml/杯）' : ''}`;
      return `<div class="day-item">
        <img src="${esc(r.img)}" alt="${esc(r.brandName)}">
        <div class="day-info">
          <div class="t">${esc(r.brandName)} <span class="muted small">· ${esc(c.name)}</span>${r.variant ? `<span class="muted small"> · 款：${esc(r.variant)}</span>` : ''}</div>
          <div class="d">${amt} ≈ <strong>${fmt(r.volumeMl)} ml</strong> · ${esc(COMPANYMAP[companyOf(r)] || '独酌')}</div>
          ${r.note ? `<div class="n">备注：${esc(r.note)}</div>` : ''}
        </div>
        <div class="day-actions">
          <button data-edit="${esc(r.id)}">编辑</button><button class="del" data-del="${esc(r.id)}">删除</button>
        </div></div>`;
    }).join('') : `<div class="empty">点击「＋ 为该日新增」开始记录</div>`;
    $('#btn-add-for-day').dataset.date = date;
    show('#drawer-day');
  }

  /* ---------- 表单 ---------- */
  function fillCatSelect() {
    $('#f-cat').innerHTML = CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  }
  function fillBrandSelect(selected) {
    const cat = $('#f-cat').value;
    const opts = brandsOf(cat).map(b => `<option value="${esc(b.id)}" ${b.id===selected?'selected':''}>${esc(b.name)}${customBrands.some(x=>x.id===b.id)?'（自定义）':''}</option>`);
    opts.push(`<option value="__new__">＋ 自定义具体名称…</option>`);
    $('#f-brand').innerHTML = opts.join('');
    $('#f-custom-img').innerHTML = brandsOf(cat).map(b => `<option value="${esc(b.img)}">${esc(b.name)}</option>`).join('');
    $('#custom-preview').src = brandsOf(cat)[0] ? brandsOf(cat)[0].img : '';
    $('#custom-box').classList.toggle('hidden', $('#f-brand').value !== '__new__');
    updateUnitFields();
  }
  function updateUnitFields() {
    const cat = $('#f-cat').value, u = unitOf(cat);
    $('#f-unit').textContent = u;
    $('#cup-field').classList.toggle('hidden', u !== '杯');
    if (u === '杯' && !$('#f-cup').value) $('#f-cup').value = defaultCup(cat);
    updatePreview();
  }
  function updatePreview() {
    const cat = $('#f-cat').value, a = Number($('#f-amount').value) || 0;
    const ml = toMl(cat, a, unitOf(cat), $('#f-cup').value);
    $('#convert-preview').textContent = `≈ ${fmt(ml)} ml　（统计以此为准）`;
  }
  function openForm(id, date) {
    editingId = id || null;
    const r = id ? records.find(x => x.id === id) : null;
    $('#form-title').textContent = r ? '编辑记录' : '记一杯';
    $('#form-submit').textContent = r ? '保存修改' : '保存记录';
    $('#f-date').max = todayStr();
    $('#f-date').value = r ? r.date : (date && date <= todayStr() ? date : todayStr());
    $('#f-cat').value = r ? r.cat : CATEGORIES[0].id;
    fillBrandSelect(r ? r.brandId : null);
    if (r) {
      const b = findBrand(r.brandId);
      if (b) $('#f-brand').value = b.id;
      else { $('#f-brand').value = '__new__'; $('#f-custom-name').value = r.brandName; $('#f-custom-img').value = r.img; }
    }
    $('#custom-box').classList.toggle('hidden', $('#f-brand').value !== '__new__');
    $('#f-amount').value = r ? r.amount : '';
    $('#f-cup').value = r && r.cupSizeMl ? r.cupSizeMl : defaultCup($('#f-cat').value);
    $('#f-variant').value = r ? (r.variant || '') : '';
    const co = r ? companyOf(r) : 'solo';
    const radio = $(`input[name="company"][value="${co}"]`);
    if (radio) radio.checked = true;
    $('#f-note').value = r ? (r.note || '') : '';
    $('#form-error').classList.add('hidden');
    updateUnitFields();
    show('#modal-form');
    setTimeout(() => { if (!r) $('#f-amount').focus(); }, 60);
  }
  function submitForm(e) {
    e.preventDefault();
    const date = $('#f-date').value, cat = $('#f-cat').value, unit = unitOf(cat);
    const amount = Number($('#f-amount').value), company = ($('input[name="company"]:checked') || {}).value || 'solo';
    const cup = unit === '杯' ? Number($('#f-cup').value) : null;
    const choice = $('#f-brand').value;
    const err = m => { $('#form-error').textContent = m; $('#form-error').classList.remove('hidden'); };
    if (!date) return err('请选择日期。');
    if (date > todayStr()) return err('不能记录未来日期。');
    if (!(amount > 0)) return err('饮酒量须大于 0。');
    if (unit === '杯' && !(cup > 0)) return err('请填写有效的杯容量。');

    let brandId, brandName, img;
    if (choice === '__new__') {
      brandName = $('#f-custom-name').value.trim();
      if (!brandName) return err('请填写自定义具体名称。');
      img = $('#f-custom-img').value;
      const exist = customBrands.find(b => b.cat === cat && b.name === brandName);
      if (exist) { brandId = exist.id; }
      else { const nb = { id: uid('c'), cat, name: brandName, img }; customBrands.push(nb); brandId = nb.id; }
    } else {
      const b = findBrand(choice);
      if (!b) return err('请选择具体名称。');
      brandId = b.id; brandName = b.name; img = b.img;
    }
    const patch = { date, cat, brandId, brandName, variant: $('#f-variant').value.trim(), img,
      amount, unit, cupSizeMl: cup, volumeMl: toMl(cat, amount, unit, cup), company,
      note: $('#f-note').value.trim() };
    if (editingId) store.update(editingId, patch);
    else store.add({ id: uid('r'), ...patch, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    hide('#modal-form');
    toast(editingId ? '记录已更新' : '已记一杯');
    if (!$('#drawer-day').classList.contains('hidden')) openDay(date);
    render();
  }

  /* ---------- 统计 ---------- */
  function yearRecords() {
    const y = new Date().getFullYear(), t = todayStr();
    return records.filter(r => r.date >= `${y}-01-01` && r.date <= t);
  }
  function stats() {
    const yr = yearRecords();
    const dates = new Set(yr.map(r => r.date));
    const vol = yr.reduce((s,r) => s + r.volumeMl, 0);
    const allDates = new Set(records.map(r => r.date));
    const t = todayStr();
    let cur = 0;
    if (allDates.has(t)) { let d = t; while (allDates.has(d)) { cur++; d = shiftDate(d, -1); } }
    let maxStreak = 0;
    const sorted = Array.from(dates).sort();
    let run = 0, prev = null;
    sorted.forEach(d => { run = (prev && dayDiff(prev, d) === 1) ? run + 1 : 1; if (run > maxStreak) maxStreak = run; prev = d; });
    let noDrink = 0;
    if (!allDates.has(t)) { let d = t; while (!allDates.has(d) && noDrink < 3650) { noDrink++; d = shiftDate(d, -1); } }
    const last = records.length ? records.map(r => r.date).sort().pop() : null;
    return { yr, dates, vol, cur, maxStreak, noDrink,
      lastDays: last ? dayDiff(last, t) : null,
      companies: yr.map(r => companyOf(r)),
      byCat: CATEGORIES.map(c => {
        const rs = yr.filter(r => r.cat === c.id);
        return { ...c, volume: rs.reduce((s,r)=>s+r.volumeMl,0), count: rs.length };
      }),
      byMonth: Array.from({length: new Date().getMonth()+1}, (_, i) => {
        const rs = yr.filter(r => Number(r.date.slice(5,7)) === i+1);
        return { month: i+1, volume: rs.reduce((s,r)=>s+r.volumeMl,0), days: new Set(rs.map(r=>r.date)).size };
      })
    };
  }
  function kpi(label, value, unit, sub) {
    return `<div class="kpi"><div class="label">${label}</div><div class="value">${value}${unit?`<small>${unit}</small>`:''}</div>${sub?`<div class="sub">${sub}</div>`:''}</div>`;
  }
  function renderStats() {
    const s = stats(), y = new Date().getFullYear();
    $('#stats-range').textContent = `${y}-01-01 至 ${todayStr()} · 实时重算`;
    $('#kpi-grid').innerHTML =
      kpi('饮酒次数', s.yr.length, '次', '同日多条各计 1 次') +
      kpi('饮酒天数', s.dates.size, '天', '按日期去重') +
      kpi('总饮酒量', fmt(s.vol), 'ml', s.vol >= 1000 ? `约 ${fmt(s.vol/1000)} L` : '换算后容量合计');
    $('#rhythm-grid').innerHTML =
      `<div class="rhythm-item"><div class="label">连续饮酒天数</div><div class="value">${s.cur} <small class="muted">天</small></div><div class="sub">本年度最长 ${s.maxStreak} 天；今日无记录则记为 0</div></div>` +
      `<div class="rhythm-item"><div class="label">连续未饮酒天数</div><div class="value">${records.length ? s.noDrink : '—'} <small class="muted">天</small></div><div class="sub">自今日向前回溯，今日计入</div></div>` +
      `<div class="rhythm-item"><div class="label">最后一次饮酒距今</div><div class="value">${s.lastDays===null?'—':s.lastDays} <small class="muted">天</small></div><div class="sub">今日饮酒为 0 天</div></div>`;

    const agg = s.byCat.filter(c => (statMeasure === 'volume' ? c.volume : c.count) > 0)
      .sort((a,b) => (statMeasure==='volume'?b.volume-a.volume:b.count-a.count));
    const total = agg.reduce((sum,c) => sum + (statMeasure==='volume'?c.volume:c.count), 0);
    if (!agg.length) $('#chart-category').innerHTML = `<div class="empty">本年暂无记录</div>`;
    else {
      const H = 12 + agg.length * 32, max = Math.max(...agg.map(c => statMeasure==='volume'?c.volume:c.count));
      $('#chart-category').innerHTML = `<svg class="chart" viewBox="0 0 320 ${H}" role="img" aria-label="按酒类分布">
        ${agg.map((c,i) => {
          const y = 8 + i*32, v = statMeasure==='volume'?c.volume:c.count;
          const w = Math.max(2, (v/max) * 150);
          const txt = statMeasure==='volume' ? `${fmt(v)} ml · ${(v/total*100).toFixed(0)}%` : `${v} 次 · ${(v/total*100).toFixed(0)}%`;
          return `<text x="0" y="${y+15}">${c.name.length>6?c.name.slice(0,6):c.name}</text>
            <rect x="84" y="${y+4}" width="${w}" height="16" rx="4" fill="${c.color}"></rect>
            <text class="val" x="${88+w}" y="${y+16}">${txt}</text>`;
        }).join('')}</svg>`;
    }

    const ms = s.byMonth, maxV = Math.max(1, ...ms.map(m=>m.volume)), maxD = Math.max(1, ...ms.map(m=>m.days));
    const W = 640, H = 190, bw = Math.min(30, (W-40)/ms.length*0.36), gap = (W-40)/ms.length;
    $('#chart-month').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="按月份趋势">
      <line class="grid-line" x1="20" y1="140" x2="${W-20}" y2="140"></line>
      ${ms.map((m,i) => {
        const x = 20 + i*gap + gap/2;
        const hv = (m.volume/maxV)*106, hd = (m.days/maxD)*106;
        return `<rect class="bar-vol" x="${x-bw-2}" y="${140-hv}" width="${bw}" height="${Math.max(hv,1)}" rx="3"></rect>
          <rect class="bar-day" x="${x+2}" y="${140-hd}" width="${bw}" height="${Math.max(hd,1)}" rx="3"></rect>
          <text x="${x}" y="${154}" text-anchor="middle">${m.month}月</text>
          ${m.volume ? `<text class="val" x="${x-bw/2-2}" y="${136-hv}" text-anchor="middle">${fmt(m.volume)}</text>` : ''}
          ${m.days ? `<text x="${x+bw/2+2}" y="${136-hd}" text-anchor="middle">${m.days}天</text>` : ''}`;
      }).join('')}</svg>`;

    const counts = Object.fromEntries(COMPANIES.map(c => [c.id, s.companies.filter(x => x === c.id).length]));
    const totalC = s.companies.length;
    const topC = COMPANIES.reduce((a, b) => counts[b.id] > counts[a.id] ? b : a, COMPANIES[0]);
    const bands = COMPANIES.map(c => ({ label: c.name, n: counts[c.id] }));
    const bmax = Math.max(1, ...bands.map(b => b.n));
    $('#chart-people').innerHTML = `<div class="kpi-grid" style="grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px">
      <div><div class="label muted small">独酌占比</div><div class="value" style="font-size:20px">${totalC?(counts.solo/totalC*100).toFixed(0):0}<small>%</small></div></div>
      <div><div class="label muted small">最常见场合</div><div class="value" style="font-size:20px">${totalC?esc(topC.name):'—'}</div></div></div>
      <svg class="chart" viewBox="0 0 320 ${bands.length*30+8}" role="img" aria-label="人数分档">
      ${bands.map((b,i) => `<text x="0" y="${18+i*30}">${b.label}</text>
        <rect x="88" y="${6+i*30}" width="${Math.max(2,(b.n/bmax)*130)}" height="16" rx="4" fill="#C9A97E"></rect>
        <text class="val" x="${92+(b.n/bmax)*130}" y="${18+i*30}">${b.n} 次 · ${totalC?(b.n/totalC*100).toFixed(0):0}%</text>`).join('')}</svg>`;

    $('#rules-body').innerHTML = CATEGORIES.map(c =>
      `<tr><td><span class="cat-dot" style="background:${c.color}"></span>${c.name}</td><td>${c.unit}</td><td>${c.hint}</td></tr>`).join('');
  }

  /* ---------- 弹层 / 提示 ---------- */
  function show(sel) { $(sel).classList.remove('hidden'); }
  function hide(sel) { $(sel).classList.add('hidden'); }
  let toastTimer;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }
  function confirmDialog(title, body, onOk, okText, extraHtml) {
    $('#confirm-title').textContent = title;
    $('#confirm-body').textContent = body;
    $('#confirm-ok').textContent = okText || '确定';
    $('#confirm-extra').innerHTML = extraHtml || '';
    $('#confirm-extra').classList.toggle('hidden', !extraHtml);
    confirmHandler = onOk;
    show('#modal-confirm');
  }
  function closeOverlays() { $$('.overlay').forEach(o => o.classList.add('hidden')); $('#more-menu').classList.add('hidden'); $('#btn-more').setAttribute('aria-expanded','false'); }

  /* ---------- 导入导出 ---------- */
  function exportJSON() {
    const data = { app: 'Another Round', version: 1, exportedAt: new Date().toISOString(), records, customBrands };
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `another-round-backup-${todayStr()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('已导出备份');
  }
  function handleImportFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        if (!d || !Array.isArray(d.records)) throw new Error('格式不正确');
        pendingImport = d;
        confirmDialog('导入数据', `文件中含 ${d.records.length} 条记录。请选择导入方式，覆盖会删除本机现有全部数据。`, () => {
          const mode = ($('input[name="import-mode"]:checked') || {}).value || 'merge';
          if (mode === 'replace') { records = d.records.slice(); customBrands = Array.isArray(d.customBrands) ? d.customBrands.slice() : []; }
          else {
            const ids = new Set(records.map(r=>r.id));
            d.records.forEach(r => { if (r && r.id && !ids.has(r.id)) { records.push(r); ids.add(r.id); } });
            const cids = new Set(customBrands.map(b=>b.id));
            (d.customBrands || []).forEach(b => { if (b && b.id && !cids.has(b.id)) { customBrands.push(b); cids.add(b.id); } });
          }
          store.persist(); render(); toast('导入完成');
        }, '开始导入', `<label><input type="radio" name="import-mode" value="merge" checked> 合并（保留现有，按 id 去重追加）</label>
          <label><input type="radio" name="import-mode" value="replace"> 覆盖（清空现有数据后写入）</label>`);
      } catch (e) { toast('导入失败：文件不是有效的备份 JSON'); }
    };
    reader.readAsText(file);
  }

  /* ---------- 事件绑定 ---------- */
  $('#tab-calendar').addEventListener('click', () => setView('calendar'));
  $('#tab-stats').addEventListener('click', () => setView('stats'));
  $('#prev-month').addEventListener('click', () => { calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } renderCalendar(); });
  $('#next-month').addEventListener('click', () => { calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } renderCalendar(); });
  $('#btn-today').addEventListener('click', () => { const d = new Date(); calYear = d.getFullYear(); calMonth = d.getMonth(); renderCalendar(); });
  $('#btn-add').addEventListener('click', () => openForm());
  $('#calendar').addEventListener('click', e => { const cell = e.target.closest('.cal-cell'); if (cell) openDay(cell.dataset.date); });
  $('#calendar').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const cell = e.target.closest('.cal-cell'); if (cell) { e.preventDefault(); openDay(cell.dataset.date); } } });
  $('#btn-add-for-day').addEventListener('click', e => { hide('#drawer-day'); openForm(null, e.currentTarget.dataset.date); });
  $('#day-list').addEventListener('click', e => {
    const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
    if (ed) { hide('#drawer-day'); openForm(ed.dataset.edit); }
    if (dl) {
      confirmDialog('删除记录', '删除后不可撤销，确定删除这条记录吗？', () => {
        const r = records.find(x => x.id === dl.dataset.del);
        store.remove(dl.dataset.del);
        if (r && !$('#drawer-day').classList.contains('hidden')) openDay(r.date);
        render(); toast('已删除');
      }, '删除');
    }
  });
  $('#record-form').addEventListener('submit', submitForm);
  $('#f-cat').addEventListener('change', () => { $('#f-cup').value = ''; fillBrandSelect(); });
  $('#f-brand').addEventListener('change', () => $('#custom-box').classList.toggle('hidden', $('#f-brand').value !== '__new__'));
  $('#f-custom-img').addEventListener('change', e => { $('#custom-preview').src = e.target.value; });
  ['#f-amount','#f-cup'].forEach(s => $(s).addEventListener('input', updatePreview));
  $$('[data-close]').forEach(b => b.addEventListener('click', closeOverlays));
  $$('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeOverlays(); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOverlays(); });
  $('#confirm-cancel').addEventListener('click', () => hide('#modal-confirm'));
  $('#confirm-ok').addEventListener('click', () => { const fn = confirmHandler; confirmHandler = null; hide('#modal-confirm'); if (fn) fn(); });
  $('#btn-more').addEventListener('click', e => { e.stopPropagation(); const m = $('#more-menu'); m.classList.toggle('hidden'); $('#btn-more').setAttribute('aria-expanded', String(!m.classList.contains('hidden'))); });
  document.addEventListener('click', e => { if (!e.target.closest('.more-wrap')) { $('#more-menu').classList.add('hidden'); $('#btn-more').setAttribute('aria-expanded','false'); } });
  $('#more-menu').addEventListener('click', e => {
    const act = (e.target.closest('[data-act]') || {}).dataset?.act;
    $('#more-menu').classList.add('hidden');
    if (act === 'export') exportJSON();
    if (act === 'import') $('#file-import').click();
    if (act === 'rules') { setView('stats'); setTimeout(() => $('#rules-card').scrollIntoView({behavior:'smooth', block:'start'}), 80); }
    if (act === 'clear') confirmDialog('清空全部数据', '将删除本机全部饮酒记录与自定义酒品，且不可撤销。建议先导出备份。', () => { store.clearAll(); closeOverlays(); render(); toast('已清空'); }, '确认清空');
  });
  $('#file-import').addEventListener('change', e => { if (e.target.files[0]) handleImportFile(e.target.files[0]); e.target.value = ''; });
  $('#measure-toggle').addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    statMeasure = b.dataset.m;
    $$('#measure-toggle button').forEach(x => x.classList.toggle('active', x === b));
    renderStats();
  });
  let rzTimer;
  window.addEventListener('resize', () => { clearTimeout(rzTimer); rzTimer = setTimeout(() => { if (view === 'calendar') renderCalendar(); }, 160); });

  /* ---------- 启动 ---------- */
  fillCatSelect();
  fillBrandSelect();
  $('#f-date').value = todayStr();
  $('#f-date').max = todayStr();
  setView('calendar');
})();
