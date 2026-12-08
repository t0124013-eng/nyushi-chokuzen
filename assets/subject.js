/* 教科ページ共通スクリプト：各教科HTMLの window.SUBJECT を読んで画面を組み立てる */
{
  const S = window.SUBJECT;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const NAV = [['kokugo','国語'],['sansu','算数'],['rika','理科'],['shakai','社会']];
  const store = {
    get(k, d) { try { const v = localStorage.getItem('sk-' + S.key + '-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('sk-' + S.key + '-' + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* "12:34" / 数値 → 秒 */
  const toSec = v => (v === null || v === undefined || v === '') ? null : typeof v === 'number' ? v : String(v).split(':').reduce((a, x) => a * 60 + Number(x), 0);
  const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  /* URLでもIDでも受け付ける */
  const vidId = v => { if (!v) return ''; const m = String(v).match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(v) ? v : ''); };

  document.body.classList.add('subj');
  document.body.style.setProperty('--c', `var(--${S.key})`);

  const secs = S.sections.map((s, i) => ({ ...s, i, ts: toSec(s.t), last: (S.sections[i + 1] ? S.sections[i + 1].page : S.pages.length + 1) - 1 }));
  secs.forEach(s => { if (s.last < s.page) s.last = s.page; });
  const VID = vidId(S.video);
  const introTs = S.intro ? toSec(S.intro.t) : null;

  document.body.insertAdjacentHTML('afterbegin', `
  <header class="top"><div class="wrap">
    <a class="brand" href="index.html" aria-label="トップへもどる">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><g fill="#e8879b"><circle cx="14" cy="7" r="5"/><circle cx="20.7" cy="11.9" r="5"/><circle cx="18.2" cy="19.8" r="5"/><circle cx="9.8" cy="19.8" r="5"/><circle cx="7.3" cy="11.9" r="5"/></g><circle cx="14" cy="14" r="2.6" fill="#fff"/></svg>
      入試直前対策会
    </a>
    <span class="subname">${S.name}</span>
    <nav aria-label="教科">${NAV.map(([k, n]) => `<a href="${k}.html"${k === S.key ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
  </div></header>

  <div class="bar"><div class="wrap">
    <span class="meta">試験時間 <b>${S.minutes}分</b></span>
    <div class="timer" id="timer" aria-label="本番タイマー">
      <output id="tout">${S.minutes}:00</output>
      <button type="button" id="tgo">スタート</button>
      <button type="button" class="sub" id="treset" aria-label="タイマーをリセット">↺</button>
    </div>
    <span class="sp"></span>
    <a class="btn" href="${S.pdf.mondai}" target="_blank" rel="noopener">問題を印刷</a>
    <a class="btn" href="${S.pdf.kaitou}" target="_blank" rel="noopener">解答用紙を印刷</a>
  </div></div>

  <main class="stage" id="stage" data-tab="prob">
    <section class="prob" id="prob" aria-label="問題">
      <div class="ptools">
        <div class="qchips" id="qchips">${secs.map(s => `<button type="button" data-q="${s.i}">大問${s.no}</button>`).join('')}</div>
        <span class="pg" id="pg">1 / ${S.pages.length}</span>
        <div class="z"><button type="button" data-z="-10" aria-label="縮小">－</button><button type="button" data-z="0" aria-label="幅に合わせる">↔</button><button type="button" data-z="10" aria-label="拡大">＋</button></div>
      </div>
      <div class="pages" id="pages">
        ${S.pages.map((p, i) => `<figure class="page" id="p${i + 1}" data-n="${i + 1}">
          ${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
          <img src="${p.src}" alt="${S.name} 問題 ${i + 1}ページ目" loading="${i < 2 ? 'eager' : 'lazy'}" width="${S.pageW}" height="${S.pageH}">
          <span class="no">${i + 1}</span>
        </figure>`).join('')}
      </div>
    </section>

    <div class="split" id="split" role="separator" aria-orientation="vertical" aria-label="問題と解説の幅を調整" tabindex="0"></div>

    <aside class="side" id="side" aria-label="解説動画と答え">
      <div class="video" id="video">
        <div class="vbox">
          ${VID ? '<div class="player"><div id="yt"></div></div>' :
            '<div class="novid"><i>▶</i><div><b>解説動画は準備中です</b>公開までは、問題と下の解説で学習できます。</div></div>'}
          <div class="vnote" id="vnote"></div>
        </div>
        ${VID ? `<div class="vhead">
          <span>解説動画</span><span class="now" id="vnow"></span><span class="sp"></span>
          ${introTs !== null ? `<button type="button" id="vintro">はじめから</button>` : ''}
          <button type="button" class="mini-btn" id="vmini">小さく表示</button>
        </div>` : ''}
        <div class="tabs" role="tablist">
          <button type="button" role="tab" data-tab="prob" aria-selected="true">問題を見る</button>
          <button type="button" role="tab" data-tab="side" aria-selected="false">ポイントと答え</button>
        </div>
      </div>

      <nav class="qnav" aria-label="大問">
        <div class="qtabs" role="tablist">
          ${secs.map(s => `<button type="button" class="qtab" role="tab" data-q="${s.i}" aria-selected="false">
            <b>大問${s.no}${VID && s.ts !== null ? `<span class="dot">▶ ${fmt(s.ts)}</span>` : ''}</b><small>${s.short || s.title.split('：')[0].split('（')[0]}</small></button>`).join('')}
        </div>
      </nav>

      <div class="qview" id="qview" aria-live="polite"></div>
    </aside>
  </main>`);

  const stage = $('#stage'), prob = $('#prob'), side = $('#side');
  const wide = () => matchMedia('(min-width:901px)').matches;

  /* ---------- 幅の調整（ドラッグ／矢印キー） ---------- */
  const setSplit = v => { v = Math.min(75, Math.max(35, v)); document.body.style.setProperty('--split', v + '%'); store.set('split', v); };
  setSplit(store.get('split', S.split || 58));
  const sp = $('#split');
  sp.addEventListener('pointerdown', e => {
    sp.setPointerCapture(e.pointerId); sp.classList.add('drag');
    const r = stage.getBoundingClientRect();
    const mv = ev => setSplit((ev.clientX - r.left) / r.width * 100);
    const up = () => { sp.classList.remove('drag'); sp.removeEventListener('pointermove', mv); sp.removeEventListener('pointerup', up); };
    sp.addEventListener('pointermove', mv); sp.addEventListener('pointerup', up);
  });
  sp.addEventListener('keydown', e => {
    const cur = store.get('split', 58);
    if (e.key === 'ArrowLeft') setSplit(cur - 3);
    if (e.key === 'ArrowRight') setSplit(cur + 3);
  });

  /* ---------- 問題ビューア ---------- */
  let zoom = store.get('zoom', S.zoom || 100);
  const setZoom = z => { zoom = Math.min(200, Math.max(50, z)); $('#pages').style.setProperty('--zoom', zoom); store.set('zoom', zoom); };
  $$('.ptools [data-z]').forEach(b => b.addEventListener('click', () => setZoom(b.dataset.z === '0' ? (S.zoom || 100) : zoom + Number(b.dataset.z))));
  setZoom(zoom);

  const secOfPage = n => secs.reduce((a, s) => (n >= s.page ? s : a), secs[0]);
  const pgObs = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const n = Number(e.target.dataset.n);
      $('#pg').textContent = `${n} / ${S.pages.length}`;
      const s = secOfPage(n);
      $$('#qchips button').forEach(b => b.classList.toggle('here', Number(b.dataset.q) === s.i));
    });
  }, { root: wide() ? prob : null, rootMargin: '-35% 0px -60% 0px' });
  $$('.page').forEach(p => pgObs.observe(p));

  const showPage = n => {
    const el = $('#p' + n); if (!el) return;
    if (wide()) prob.scrollTo({ top: el.offsetTop - 60, behavior: 'smooth' });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  };

  /* ---------- スマホのタブ ---------- */
  const setTab = t => {
    stage.dataset.tab = t;
    $$('.tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
  };
  $$('.tabs [data-tab]').forEach(b => b.addEventListener('click', () => { setTab(b.dataset.tab); window.scrollTo({ top: stage.offsetTop, behavior: 'smooth' }); }));

  /* ---------- YouTube ---------- */
  let player = null, ready = false;
  if (VID) {
    window.onYouTubeIframeAPIReady = () => {
      player = new YT.Player('yt', {
        videoId: VID, host: 'https://www.youtube-nocookie.com',
        playerVars: { rel: 0, playsinline: 1, modestbranding: 1 },
        events: { onReady: () => { ready = true; } }
      });
    };
    const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(tag);
    /* 再生位置から「いま解説中の大問」を表示 */
    let lastI = null;
    setInterval(() => {
      if (!ready || !player.getCurrentTime) return;
      const now = player.getCurrentTime();
      let cur = null; secs.forEach(s => { if (s.ts !== null && now >= s.ts) cur = s; });
      $('#vnow').textContent = cur ? `いま：大問${cur.no}` : '';
      $$('.qtab').forEach(b => b.querySelector('.dot')?.classList.toggle('live', cur && Number(b.dataset.q) === cur.i));
      if (cur && cur.i !== lastI) { lastI = cur.i; }
    }, 1000);
    const mini = store.get('mini', false);
    side.classList.toggle('mini', mini);
    $('#vmini').textContent = mini ? '大きく表示' : '小さく表示';
    $('#vmini').addEventListener('click', e => {
      const m = side.classList.toggle('mini'); store.set('mini', m);
      e.currentTarget.textContent = m ? '大きく表示' : '小さく表示';
    });
    $('#vintro')?.addEventListener('click', () => seek(introTs));
  }
  const seek = ts => { if (ready && ts !== null) { player.seekTo(ts, true); player.playVideo(); } };

  /* ---------- 大問の表示 ---------- */
  const marks = store.get('marks', {});   // { "1-問1": "o" | "x" }
  let cur = 0, mode = 'pts';

  const renderQ = () => {
    const s = secs[cur];
    const key = a => s.no + '-' + a[0];
    const done = s.answers.filter(a => marks[key(a)]).length;
    const ok = s.answers.filter(a => marks[key(a)] === 'o').length;
    $('#qview').innerHTML = `
      <div class="qhead"><span class="no">${s.no}</span><h2>${s.title}</h2><span class="tm">${s.time || ''}</span></div>
      <div class="qacts">
        <button type="button" data-act="page">問題の${s.page}ページへ</button>
        ${VID && s.ts !== null ? `<button type="button" class="solid" data-act="play">▶ 解説を再生（${fmt(s.ts)}〜）</button>` : ''}
      </div>
      <div class="mode" role="tablist">
        <button type="button" role="tab" data-mode="pts" aria-selected="${mode === 'pts'}">考え方のポイント</button>
        <button type="button" role="tab" data-mode="ans" aria-selected="${mode === 'ans'}">答え合わせ</button>
      </div>
      ${mode === 'pts' ? `
        <p class="lead">${s.lead}</p>
        <ol class="pts">${s.points.map(x => `<li>${x}</li>`).join('')}</ol>
      ` : `
        <div class="score">
          <div class="meter" aria-hidden="true"><i style="width:${s.answers.length ? ok / s.answers.length * 100 : 0}%"></i></div>
          <span>○ ${ok} / ${s.answers.length}問</span>
          <button type="button" data-act="openall">すべての答えを見る</button>
          ${done ? `<button type="button" data-act="clear">やり直す</button>` : ''}
        </div>
        <ul class="alist">${s.answers.map(a => {
          const m = marks[key(a)] || '';
          return `<li class="arow ${m ? 'open' : ''} ${m === 'o' ? 'ok' : m === 'x' ? 'ng' : ''}" data-k="${key(a)}">
            <div class="ah"><span class="q">${a[0]}</span>
              <button type="button" class="reveal">答えを見る</button>
              <span class="a">${a[1]}</span>
              <span class="mk"><button type="button" class="o" aria-pressed="${m === 'o'}" aria-label="正解">○</button><button type="button" class="x" aria-pressed="${m === 'x'}" aria-label="不正解">×</button></span>
            </div>
            ${a[2] ? `<div class="e">${a[2]}</div>` : ''}
          </li>`; }).join('')}</ul>
      `}
      <div class="qfoot">
        <button type="button" data-act="prev" ${cur === 0 ? 'disabled' : ''}>← 大問${secs[cur - 1]?.no ?? ''}</button>
        <button type="button" data-act="next" ${cur === secs.length - 1 ? 'disabled' : ''}>大問${secs[cur + 1]?.no ?? ''} →</button>
      </div>
      ${cur === secs.length - 1 ? `<div class="cheerbox"><p>${S.cheer.text}</p><small>${S.cheer.from}</small></div>` : ''}`;

    $$('.qtab').forEach(b => b.setAttribute('aria-selected', Number(b.dataset.q) === cur));
    $$('#qchips button').forEach(b => b.classList.toggle('sel', Number(b.dataset.q) === cur));
    $('.qtab[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    if (VID) $('#vnote').innerHTML = `<b>大問${s.no}　${s.title}</b>${s.ts !== null ? fmt(s.ts) + 'から解説' : ''}`;
  };

  const select = (i, { page = true, play = false, top = true } = {}) => {
    cur = i; renderQ();
    if (page) showPage(secs[i].page);
    if (play) seek(secs[i].ts);
    if (top && wide()) side.scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(null, '', '#q' + secs[i].no);
  };

  /* 大問タブ（右）と大問チップ（左） */
  $$('.qtab').forEach(b => b.addEventListener('click', () => select(Number(b.dataset.q), { play: true })));
  $$('#qchips button').forEach(b => b.addEventListener('click', () => select(Number(b.dataset.q), { play: false, top: false })));

  /* 大問の中のボタン */
  $('#qview').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const s = secs[cur];
    if (t.dataset.mode) { mode = t.dataset.mode; renderQ(); return; }
    const act = t.dataset.act;
    if (act === 'page') { if (!wide()) setTab('prob'); showPage(s.page); }
    if (act === 'play') { seek(s.ts); if (!wide()) window.scrollTo({ top: stage.offsetTop, behavior: 'smooth' }); }
    if (act === 'prev') select(cur - 1);
    if (act === 'next') select(cur + 1);
    if (act === 'openall') $$('.arow').forEach(r => r.classList.add('open'));
    if (act === 'clear') { s.answers.forEach(a => delete marks[s.no + '-' + a[0]]); store.set('marks', marks); renderQ(); }
    const row = t.closest('.arow');
    if (row && t.classList.contains('reveal')) row.classList.add('open');
    if (row && (t.classList.contains('o') || t.classList.contains('x'))) {
      const v = t.classList.contains('o') ? 'o' : 'x';
      marks[row.dataset.k] = marks[row.dataset.k] === v ? undefined : v;
      if (!marks[row.dataset.k]) delete marks[row.dataset.k];
      store.set('marks', marks); renderQ();
    }
  });

  /* #q2 のようなリンクで開いたとき */
  const fromHash = () => {
    const no = decodeURIComponent(location.hash.replace('#q', ''));
    const s = secs.find(x => String(x.no) === no);
    if (s) setTimeout(() => select(s.i, { play: false }), 200); else renderQ();
  };
  window.addEventListener('hashchange', fromHash); fromHash();

  /* ---------- 本番タイマー ---------- */
  let left = S.minutes * 60, tid = null;
  const out = $('#tout'), tg = $('#tgo'), tw = $('#timer');
  const paint = () => { out.textContent = fmt(left); tw.classList.toggle('end', left <= 0); };
  tg.addEventListener('click', () => {
    if (tid) { clearInterval(tid); tid = null; tg.textContent = '再開'; tw.classList.remove('run'); return; }
    if (left <= 0) left = S.minutes * 60;
    tw.classList.add('run'); tg.textContent = '一時停止';
    const end = Date.now() + left * 1000;
    tid = setInterval(() => {
      left = Math.round((end - Date.now()) / 1000); paint();
      if (left <= 0) { clearInterval(tid); tid = null; tg.textContent = 'スタート'; tw.classList.remove('run'); out.textContent = '終了'; }
    }, 250);
  });
  $('#treset').addEventListener('click', () => { clearInterval(tid); tid = null; left = S.minutes * 60; tg.textContent = 'スタート'; tw.classList.remove('run'); paint(); });
}
