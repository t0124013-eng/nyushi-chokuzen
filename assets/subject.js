/* 教科ページ共通スクリプト：各教科HTMLの window.SUBJECT を読んで画面を組み立てる
   左＝「問題」と「模範解答」を切り替えて表示／右＝解説動画とチャプター */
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

  const secs = S.sections.map((s, i) => ({ ...s, i, ts: toSec(s.t) }));
  const VID = vidId(S.video);
  const chapters = [...(S.intro && toSec(S.intro.t) !== null ? [{ label: 'はじめに', sub: S.intro.label || '', ts: toSec(S.intro.t), i: -1 }] : []),
                    ...secs.map(s => ({ label: '大問' + s.no, sub: s.short || s.title.split('（')[0], ts: s.ts, i: s.i, page: s.page }))];
  /* 模範解答の画像（各教科HTMLで kaito を指定しなければ img/教科-kaito-1.jpg） */
  const KAITO = S.kaito || ['img/' + S.key + '-kaito-1.jpg'];
  /* 左の切り替え：問題・模範解答（＋各教科HTMLに keiko があれば「傾向と解説」） */
  const EXTRA = [{ id: 'kaito', label: '模範解答', pages: KAITO, w: 1237, h: 1746 }];
  if (S.keiko) EXTRA.push({ id: 'keiko', label: '傾向と解説', pages: S.keiko.pages, w: S.keiko.w, h: S.keiko.h });
  const VIEWS = ['mondai', ...EXTRA.map(v => v.id)];
  /* 修正のお知らせ（各教科HTMLに notice があれば、その表示の上に案内を出す） */
  const NOTICE = S.notice || null;
  let noticeClosed = false;
  if (NOTICE) { try { noticeClosed = localStorage.getItem('sk-notice-' + S.key + '-' + NOTICE.id) === '1'; } catch (e) {} }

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
    ${S.pdf.keiko ? `<a class="btn${NOTICE && NOTICE.view === 'keiko' ? ' upd' : ''}" href="${S.pdf.keiko}" target="_blank" rel="noopener">傾向と解説を印刷${NOTICE && NOTICE.view === 'keiko' && NOTICE.print ? NOTICE.print : ''}</a>` : ''}
  </div></div>

  <main class="stage" id="stage">
    <section class="doc" id="doc" data-view="mondai" aria-label="問題と模範解答">
      <div class="dtools">
        <div class="seg" role="tablist" aria-label="表示の切り替え">
          <button type="button" role="tab" data-view="mondai" aria-selected="true">問題</button>
          ${EXTRA.map(v => `<button type="button" role="tab" data-view="${v.id}" aria-selected="false">${v.label}${NOTICE && NOTICE.view === v.id ? '<span class="seg-upd">更新</span>' : ''}</button>`).join('')}
        </div>
        <div class="qchips" id="qchips">${secs.map(s => `<button type="button" data-q="${s.i}">大問${s.no}</button>`).join('')}</div>
        <span class="pg" id="pg">1 / ${S.pages.length}</span>
        <div class="z"><button type="button" data-z="-10" aria-label="縮小">－</button><button type="button" data-z="0" aria-label="幅に合わせる">↔</button><button type="button" data-z="10" aria-label="拡大">＋</button></div>
      </div>
      <div class="pages" id="mondai">
        ${S.pages.map((p, i) => `<figure class="page" id="p${i + 1}" data-n="${i + 1}">
          ${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
          <img src="${p.src}" alt="${S.name} 問題 ${i + 1}ページ目" loading="${i < 2 ? 'eager' : 'lazy'}" width="${S.pageW}" height="${S.pageH}">
          <span class="no">${i + 1}</span>
        </figure>`).join('')}
      </div>
      ${EXTRA.map(v => `<div class="pages" id="${v.id}" hidden>
        ${NOTICE && NOTICE.view === v.id && !noticeClosed ? `<div class="upd-note" role="status">
          <span class="un-ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></span>
          <div><b>${NOTICE.date}に内容を一部修正しました</b><span>${NOTICE.text}</span></div>
          <button type="button" class="un-x" aria-label="お知らせを閉じる">×</button>
        </div>` : ''}
        ${v.pages.map((src, i) => `<figure class="page ${v.id}"><span class="tag">${v.label}</span>
          <img src="${src}" alt="${S.name} ${v.label} ${i + 1}ページ目" loading="lazy" width="${v.w}" height="${v.h}"></figure>`).join('')}
      </div>`).join('')}
      </div>
    </section>

    <div class="split" id="split" role="separator" aria-orientation="vertical" aria-label="左右の幅を調整" tabindex="0"></div>

    <aside class="side" id="side" aria-label="解説動画">
      <div class="player">${VID ? '<div id="yt"></div>' :
        `<div class="novid"><div><i>▶</i><b>解説動画は準備中です</b><span>公開までは、問題と模範解答で学習できます。</span></div></div>`}</div>
      <div class="cheerbox"><p>${S.cheer.text}</p><small>${S.cheer.from}</small></div>
    </aside>
  </main>`);

  const stage = $('#stage'), doc = $('#doc');
  const wide = () => matchMedia('(min-width:901px)').matches;

  /* ---------- 幅の調整（ドラッグ／矢印キー） ---------- */
  const setSplit = v => { v = Math.min(72, Math.max(38, v)); document.body.style.setProperty('--split', v + '%'); store.set('split2', v); };
  setSplit(store.get('split2', S.split || 56));
  const sp = $('#split');
  sp.addEventListener('pointerdown', e => {
    sp.setPointerCapture(e.pointerId); sp.classList.add('drag');
    const r = stage.getBoundingClientRect();
    const mv = ev => setSplit((ev.clientX - r.left) / r.width * 100);
    const up = () => { sp.classList.remove('drag'); sp.removeEventListener('pointermove', mv); sp.removeEventListener('pointerup', up); };
    sp.addEventListener('pointermove', mv); sp.addEventListener('pointerup', up);
  });
  sp.addEventListener('keydown', e => {
    const cur = store.get('split2', 56);
    if (e.key === 'ArrowLeft') setSplit(cur - 3);
    if (e.key === 'ArrowRight') setSplit(cur + 3);
  });

  /* ---------- 問題／模範解答の切り替え ---------- */
  const pos = {};
  const setView = v => {
    const now = doc.dataset.view; if (now === v) return;
    if (wide()) pos[now] = doc.scrollTop;
    doc.dataset.view = v;
    VIEWS.forEach(id => { $('#' + id).hidden = id !== v; });
    $$('.seg [data-view]').forEach(b => b.setAttribute('aria-selected', b.dataset.view === v));
    const ex = EXTRA.find(x => x.id === v);
    $('#pg').textContent = ex ? (ex.pages.length > 1 ? `${ex.pages.length}ページ` : '') : ($('#pg').dataset.m || `1 / ${S.pages.length}`);
    if (wide()) doc.scrollTop = pos[v] || 0;
  };
  $$('.seg [data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  $$('.upd-note .un-x').forEach(b => b.addEventListener('click', () => {
    b.closest('.upd-note').remove();
    try { localStorage.setItem('sk-notice-' + S.key + '-' + NOTICE.id, '1'); } catch (e) {}
  }));
  { const h = location.hash.replace('#view-', ''); if (location.hash.startsWith('#view-') && VIEWS.includes(h)) setView(h); }

  /* ---------- 拡大・縮小 ---------- */
  let zoom = store.get('zoom', S.zoom || 100);
  const setZoom = z => { zoom = Math.min(200, Math.max(50, z)); doc.style.setProperty('--zoom', zoom); store.set('zoom', zoom); };
  $$('.dtools [data-z]').forEach(b => b.addEventListener('click', () => setZoom(b.dataset.z === '0' ? (S.zoom || 100) : zoom + Number(b.dataset.z))));
  setZoom(zoom);

  /* ---------- 今見ているページと大問 ---------- */
  const secOfPage = n => secs.reduce((a, s) => (n >= s.page ? s : a), secs[0]);
  const pgObs = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting || doc.dataset.view !== 'mondai') return;
      const n = Number(e.target.dataset.n);
      const t = `${n} / ${S.pages.length}`;
      $('#pg').textContent = t; $('#pg').dataset.m = t;
      const s = secOfPage(n);
      $$('#qchips button').forEach(b => b.classList.toggle('here', Number(b.dataset.q) === s.i));
    });
  }, { root: wide() ? doc : null, rootMargin: '-35% 0px -60% 0px' });
  $$('#mondai .page').forEach(p => pgObs.observe(p));

  const showPage = n => {
    setView('mondai');
    const el = $('#p' + n); if (!el) return;
    if (wide()) doc.scrollTo({ top: el.offsetTop - 64, behavior: 'smooth' });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  };
  $$('#qchips button').forEach(b => b.addEventListener('click', () => showPage(secs[Number(b.dataset.q)].page)));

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
  }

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
