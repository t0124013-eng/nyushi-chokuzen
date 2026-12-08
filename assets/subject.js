/* 教科ページ共通スクリプト：各教科HTMLの window.SUBJECT を読んで画面を組み立てる */
{
  const S = window.SUBJECT;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const NAV = [['kokugo','国語'],['sansu','算数'],['rika','理科'],['shakai','社会']];

  /* "12:34" / "1:02:03" / 数値 → 秒 */
  const toSec = v => {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return v;
    return String(v).split(':').reduce((a, x) => a * 60 + Number(x), 0);
  };
  const fmt = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), r = s % 60; return m + ':' + String(r).padStart(2, '0'); };
  /* URLでもIDでも受け付ける */
  const vidId = v => {
    if (!v) return '';
    const m = String(v).match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(v) ? v : '');
  };

  document.body.classList.add('subj');
  document.body.style.setProperty('--c', `var(--${S.key})`);
  document.title = `${S.name}｜入試直前対策会｜桜丘中学校`;

  const secs = S.sections.map((s, i) => ({ ...s, i, ts: toSec(s.t) }));
  const chapters = [...(S.intro ? [{ label: 'はじめに', sub: S.intro.label || '出題の全体像', ts: toSec(S.intro.t), page: 1, i: -1 }] : []),
                    ...secs.map(s => ({ label: '大問' + s.no, sub: s.title, ts: s.ts, page: s.page, i: s.i }))];
  const VID = vidId(S.video);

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
    <span class="meta">2026年度 第1回（2月1日）　試験時間 <b>${S.minutes}分</b></span>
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
        <span class="pg" id="pg">1 / ${S.pages.length} ページ</span>
        <div class="z"><button type="button" data-z="-10" aria-label="縮小">－</button><button type="button" data-z="0">幅に合わせる</button><button type="button" data-z="10" aria-label="拡大">＋</button></div>
      </div>
      <div class="pages" id="pages">
        ${S.pages.map((p, i) => `<figure class="page" id="p${i + 1}" data-n="${i + 1}" style="margin:0">
          ${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
          <img src="${p.src}" alt="${S.name} 問題 ${i + 1}ページ目" loading="${i < 2 ? 'eager' : 'lazy'}" width="${S.pageW}" height="${S.pageH}">
        </figure>`).join('')}
      </div>
    </section>

    <div class="video">
      <div class="player" id="player">${VID ? '<div id="yt"></div>' :
        `<div class="novideo"><div><b>解説動画は準備中です</b><span>公開までは、問題と下の解説で学習できます。</span></div></div>`}</div>
      <div class="chaps" id="chaps" role="list" aria-label="動画のチャプター">
        ${chapters.map((c, k) => `<button type="button" class="chap" role="listitem" data-k="${k}"><b>${c.label}${c.ts !== null ? `　<small>${fmt(c.ts)}</small>` : ''}</b><small>${c.sub}</small></button>`).join('')}
      </div>
      <div class="tabs" role="tablist">
        <button type="button" role="tab" data-tab="prob" aria-selected="true">問題を見る</button>
        <button type="button" role="tab" data-tab="side" aria-selected="false">ポイントと答え</button>
      </div>
    </div>

    <section class="side" id="side" aria-label="解説">
      <h2>${S.headline}</h2>
      <p class="lead" style="margin:0;color:var(--sub)">${S.overview}</p>
      <div class="allans"><button type="button" id="allans">答えをすべて開く</button></div>
      ${secs.map(s => `
      <article class="sec" id="q${s.no}" data-i="${s.i}">
        <div class="hd"><span class="no">${s.no}</span><h3>${s.title}</h3><span class="tm">${s.time || ''}</span></div>
        <p class="lead">${s.lead}</p>
        <ul class="pts">${s.points.map(x => `<li>${x}</li>`).join('')}</ul>
        <div class="jump">
          <button type="button" data-go="${s.i}">問題を表示</button>
          ${VID && s.ts !== null ? `<button type="button" data-play="${s.i}">▶ 解説動画（${fmt(s.ts)}〜）</button>` : ''}
        </div>
        <details class="ans"><summary>答えと解き方のヒント</summary>
          <table class="atab"><tbody>${s.answers.map(a => `<tr><th>${a[0]}</th><td><span class="a">${a[1]}</span>${a[2] ? `<div class="e">${a[2]}</div>` : ''}</td></tr>`).join('')}</tbody></table>
        </details>
      </article>`).join('')}
      <div class="cheerbox"><p>${S.cheer.text}</p><small>${S.cheer.from}</small></div>
    </section>
  </main>`);

  /* ---------- 問題ビューア ---------- */
  const prob = $('#prob'), stage = $('#stage');
  const wide = () => matchMedia('(min-width:901px)').matches;
  let zoom = 100;
  const setZoom = z => { zoom = Math.min(200, Math.max(50, z)); $('#pages').style.setProperty('--zoom', zoom); };
  $$('.ptools [data-z]').forEach(b => b.addEventListener('click', () => setZoom(b.dataset.z === '0' ? 100 : zoom + Number(b.dataset.z))));
  setZoom(S.zoom || 100);

  const pgObs = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) $('#pg').textContent = `${e.target.dataset.n} / ${S.pages.length} ページ`; });
  }, { root: wide() ? prob : null, rootMargin: '-40% 0px -55% 0px' });
  $$('.page').forEach(p => pgObs.observe(p));

  const showPage = n => {
    const el = $('#p' + n); if (!el) return;
    if (!wide()) setTab('prob');
    if (wide()) prob.scrollTo({ top: el.offsetTop - 56, behavior: 'smooth' });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  };

  /* ---------- タブ（900px未満） ---------- */
  const setTab = t => {
    stage.dataset.tab = t;
    $$('.tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
  };
  $$('.tabs [data-tab]').forEach(b => b.addEventListener('click', () => { setTab(b.dataset.tab); window.scrollTo({ top: stage.offsetTop, behavior: 'smooth' }); }));

  /* ---------- 大問カードのハイライト ---------- */
  const markSec = i => {
    $$('.sec').forEach(s => s.classList.toggle('on', Number(s.dataset.i) === i));
    $$('.chap').forEach((c, k) => c.setAttribute('aria-current', chapters[k].i === i));
    const cur = $(`.chap[aria-current="true"]`); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  const showSec = i => {
    const el = $(`.sec[data-i="${i}"]`); if (!el) return;
    if (wide()) $('#side').scrollTo({ top: el.offsetTop - 8, behavior: 'smooth' });
  };

  /* ---------- YouTube ---------- */
  let player = null, ready = false;
  if (VID) {
    window.onYouTubeIframeAPIReady = () => {
      player = new YT.Player('yt', {
        videoId: VID,
        host: 'https://www.youtube-nocookie.com',
        playerVars: { rel: 0, playsinline: 1, modestbranding: 1 },
        events: { onReady: () => { ready = true; } }
      });
    };
    const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(tag);
    /* 再生位置に合わせて今の大問を光らせる */
    let last = null;
    setInterval(() => {
      if (!ready || !player.getCurrentTime) return;
      const now = player.getCurrentTime();
      let cur = null;
      chapters.forEach(c => { if (c.ts !== null && now >= c.ts) cur = c; });
      if (cur && cur !== last) { last = cur; markSec(cur.i); }
    }, 1000);
  }
  const seek = ts => { if (ready && ts !== null) { player.seekTo(ts, true); player.playVideo(); } };

  /* ---------- チャプター・ボタン ---------- */
  const go = (c, play) => {
    markSec(c.i);
    if (c.page) showPage(c.page);
    if (c.i >= 0) { showSec(c.i); history.replaceState(null, '', '#q' + secs[c.i].no); }
    if (play) seek(c.ts);
  };
  $$('.chap').forEach((b, k) => b.addEventListener('click', () => go(chapters[k], true)));
  $$('[data-go]').forEach(b => b.addEventListener('click', () => go(chapters.find(c => c.i === Number(b.dataset.go)), false)));
  $$('[data-play]').forEach(b => b.addEventListener('click', () => {
    const c = chapters.find(c => c.i === Number(b.dataset.play));
    go(c, true); if (!wide()) $('.video').scrollIntoView({ block: 'start' });
  }));

  /* 答えをすべて開く／閉じる */
  $('#allans').addEventListener('click', e => {
    const open = !$$('details.ans').every(d => d.open);
    $$('details.ans').forEach(d => d.open = open);
    e.currentTarget.textContent = open ? '答えをすべて閉じる' : '答えをすべて開く';
  });

  /* #q2 のようなリンクで開いたとき */
  const fromHash = () => {
    const no = location.hash.replace('#q', '');
    const s = secs.find(x => String(x.no) === no);
    if (s) setTimeout(() => go(chapters.find(c => c.i === s.i), false), 300);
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
