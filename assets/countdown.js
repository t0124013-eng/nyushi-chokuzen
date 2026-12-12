/* 公開前カウントダウン
   ・OPEN_AT（日本時間）になるまで、トップは桜のカウントダウン画面だけを表示
   ・教科ページを公開前に開いたときはトップ（カウントダウン）へ移動
   ・URLの最後に ?preview=1 を付けると、公開前でも中身を確認できる（その端末で記憶） */
(function () {
  /* ▼ 公開日時（日本時間）。変更するときはここだけ書き換える */
  var OPEN_AT = Date.UTC(2026, 11, 13, 15, 0, 0); // = 2026年12月14日 0:00（日本時間）
  var BUD_DAYS = 7; // つぼみが咲き始める日数（公開の何日前から1日1つ咲くか）

  var q = location.search;
  try {
    if (/[?&]preview=1/.test(q)) localStorage.setItem('sk-preview', '1');
    if (/[?&]preview=0/.test(q)) localStorage.removeItem('sk-preview');
  } catch (e) {}
  var preview = false;
  try { preview = localStorage.getItem('sk-preview') === '1'; } catch (e) {}
  if (Date.now() >= OPEN_AT || preview) return;

  var isTop = !!document.currentScript && document.currentScript.dataset.page === 'top';
  if (!isTop) { location.replace('index.html'); return; }

  document.documentElement.classList.add('soon');

  var css = '' +
    'html.soon body>*:not(#soon){display:none!important}' +
    '#soon{position:relative;overflow:hidden;min-height:100vh;min-height:100dvh;background:#1c2a4a;color:#fff;font-family:"Noto Sans JP",sans-serif;display:flex;flex-direction:column}' +
    '#soon .hd{position:relative;display:flex;align-items:center;gap:12px;padding:28px clamp(20px,5vw,72px) 0;font:700 17px "Zen Maru Gothic",sans-serif}' +
    '#soon .mn{position:relative;flex:1;display:flex;align-items:center;gap:clamp(24px,4vw,64px);padding:20px clamp(20px,5vw,72px) 40px}' +
    '#soon .tx{flex:1 1 520px;min-width:0;display:flex;flex-direction:column;gap:22px}' +
    '#soon .eb{margin:0;font-size:15px;font-weight:700;color:#f3b6c3;letter-spacing:.06em}' +
    '#soon h1{margin:0;font:900 clamp(36px,5vw,60px)/1.15 "Zen Maru Gothic",sans-serif}' +
    '#soon .ld{margin:0;font-size:17px;line-height:1.8;color:#dfe5f3;max-width:30em}' +
    '#soon .dt{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}' +
    '#soon .dt span{font-size:14px;font-weight:700;color:#1c2a4a;background:#e8879b;border-radius:999px;padding:4px 14px}' +
    '#soon .dt b{font:900 26px "Zen Maru Gothic",sans-serif}' +
    '#soon .cd{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;max-width:560px}' +
    '#soon .cd div{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);border-radius:18px;padding:16px 6px 12px;text-align:center}' +
    '#soon .cd b{display:block;font:900 clamp(32px,4.4vw,56px)/1 "Zen Maru Gothic",sans-serif;font-variant-numeric:tabular-nums}' +
    '#soon .cd small{display:block;margin-top:8px;font-size:14px;font-weight:700;color:#c9d2e6}' +
    '#soon .mt{display:flex;align-items:center;gap:14px}' +
    '#soon .mt i{display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid #e8879b;box-sizing:border-box;margin-right:6px}' +
    '#soon .mt i.on{background:#e8879b}' +
    '#soon .mt span{font-size:14px;color:#c9d2e6}' +
    '#soon .art{flex:1 1 460px;min-width:0;max-width:560px;width:100%;position:relative;aspect-ratio:560/520}' +
    '#soon .art svg.br{position:absolute;inset:0;width:100%;height:100%;transform-origin:100% 10%;animation:sk-sway 7s ease-in-out infinite}' +
    '#soon .bd{position:absolute;width:0;height:0}' +
    '#soon .bd svg{position:absolute}' +
    '#soon .fl{left:-36px;top:-36px;width:72px;height:72px;animation:sk-bloom .9s cubic-bezier(.2,.8,.2,1.2) both}' +
    '#soon .bu{left:-11px;top:-15px;width:22px;height:30px}' +
    '#soon .pt{position:absolute;top:0;width:14px;height:10px;border-radius:12px 0 12px 0;background:#f4b8c6;animation:sk-fall linear infinite;pointer-events:none}' +
    '#soon .ft{position:relative;padding:0 clamp(20px,5vw,72px) 24px;font-size:13px;color:#aab6d0}' +
    '@keyframes sk-fall{0%{transform:translate(0,-40px) rotate(0);opacity:0}10%{opacity:.9}100%{transform:translate(-160px,105vh) rotate(540deg);opacity:0}}' +
    '@keyframes sk-sway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}' +
    '@keyframes sk-bloom{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}' +
    '@media (max-width:820px){#soon .mn{flex-direction:column-reverse;align-items:stretch;padding-top:4px}#soon .art{max-width:330px;margin:0 auto -50px}#soon .tx{gap:16px}#soon .mn{padding-bottom:24px}#soon .hd{font-size:15px;padding-top:20px}#soon .cd{gap:8px}#soon .dt b{font-size:21px}#soon .ld{font-size:15px}}' +
    '@media (prefers-reduced-motion:reduce){#soon *{animation:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var FLOWER = '<g fill="#f6c3cf"><ellipse cx="0" cy="-15" rx="10" ry="14"/><ellipse cx="14.3" cy="-4.6" rx="10" ry="14" transform="rotate(72 14.3 -4.6)"/><ellipse cx="8.8" cy="12.1" rx="10" ry="14" transform="rotate(144 8.8 12.1)"/><ellipse cx="-8.8" cy="12.1" rx="10" ry="14" transform="rotate(216 -8.8 12.1)"/><ellipse cx="-14.3" cy="-4.6" rx="10" ry="14" transform="rotate(288 -14.3 -4.6)"/></g><circle r="6" fill="#e8879b"/><circle r="2.6" fill="#fff"/>';
  var BUD = '<ellipse cx="0" cy="-2" rx="7" ry="11" fill="#e8879b"/><path d="M-7 4 Q0 14 7 4 Z" fill="#6b8f4e"/>';
  var SPOTS = [[86,12],[70,24],[56,38],[40,52],[27,66],[17,79],[37,24]];
  var PETALS = [[8,13,2],[18,17,9],[30,15,4],[44,19,12],[55,14,7],[66,18,1],[74,16,10],[83,13,5],[91,20,14],[98,15,3]];

  var t = new Date(OPEN_AT);
  var jst = new Date(OPEN_AT + 9 * 3600000);
  var dateLabel = (jst.getUTCMonth() + 1) + '月' + jst.getUTCDate() + '日（' + '日月火水木金土'[jst.getUTCDay()] + '）' + jst.getUTCHours() + ':' + String(jst.getUTCMinutes()).padStart(2, '0');

  function build() {
    var el = document.createElement('section');
    el.id = 'soon';
    el.setAttribute('aria-label', '公開までのカウントダウン');
    el.innerHTML =
      PETALS.map(function (p) { return '<span class="pt" aria-hidden="true" style="left:' + p[0] + '%;animation-duration:' + p[1] + 's;animation-delay:-' + p[2] + 's"></span>'; }).join('') +
      '<header class="hd"><svg width="30" height="30" viewBox="0 0 28 28" aria-hidden="true"><g fill="#e8879b"><circle cx="14" cy="7" r="5"/><circle cx="20.7" cy="11.9" r="5"/><circle cx="18.2" cy="19.8" r="5"/><circle cx="9.8" cy="19.8" r="5"/><circle cx="7.3" cy="11.9" r="5"/></g><circle cx="14" cy="14" r="2.6" fill="#fff"/></svg>桜丘中学校　入試直前対策会</header>' +
      '<div class="mn"><div class="tx">' +
        '<p class="eb">6年生のみなさん・保護者の皆さまへ</p>' +
        '<h1>まもなく、<br>ひらきます。</h1>' +
        '<p class="ld">昨年の入試問題を、先生の解説動画といっしょに学べるサイトを準備しています。つぼみが全部ひらいたら、公開です。</p>' +
        '<div class="dt"><span>公開日</span><b>' + dateLabel + '</b></div>' +
        '<div class="cd" role="timer" aria-label="公開までの残り時間"><div><b id="sk-d">-</b><small>日</small></div><div><b id="sk-h">--</b><small>時間</small></div><div><b id="sk-m">--</b><small>分</small></div><div><b id="sk-s">--</b><small>秒</small></div></div>' +
        '<div class="mt"><div aria-hidden="true" id="sk-dots"></div><span id="sk-bl"></span></div>' +
      '</div>' +
      '<div class="art"><svg class="br" viewBox="0 0 560 520" role="img" aria-label="つぼみが少しずつひらいていく桜の枝">' +
        '<circle cx="300" cy="250" r="210" fill="#24365e"/><circle cx="300" cy="250" r="150" fill="#2b3f6b"/>' +
        '<path d="M600 40 C 470 70, 400 120, 330 200 S 190 330, 70 430" fill="none" stroke="#5b3a3a" stroke-width="16" stroke-linecap="round"/>' +
        '<path d="M600 40 C 470 70, 400 120, 330 200 S 190 330, 70 430" fill="none" stroke="#7a4f4b" stroke-width="6" stroke-linecap="round" opacity=".6"/>' +
        '<path d="M410 128 C 430 190, 470 230, 520 250" fill="none" stroke="#5b3a3a" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M290 240 C 250 210, 220 170, 210 110" fill="none" stroke="#5b3a3a" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M190 340 C 210 380, 250 400, 300 410" fill="none" stroke="#5b3a3a" stroke-width="7" stroke-linecap="round"/>' +
      '</svg><div id="sk-buds"></div></div></div>' +
      '<footer class="ft">© 桜丘中学校　入試直前対策会</footer>';
    document.body.prepend(el);
  }

  var lastOpened = -1;
  function tick() {
    var left = OPEN_AT - Date.now();
    if (left <= 0) { location.reload(); return; }
    var s = Math.floor(left / 1000), pad = function (n) { return String(n).padStart(2, '0'); };
    document.getElementById('sk-d').textContent = Math.floor(s / 86400);
    document.getElementById('sk-h').textContent = pad(Math.floor(s / 3600) % 24);
    document.getElementById('sk-m').textContent = pad(Math.floor(s / 60) % 60);
    document.getElementById('sk-s').textContent = pad(s % 60);
    var opened = Math.max(0, Math.min(SPOTS.length, BUD_DAYS - Math.ceil(left / 86400000)));
    if (opened !== lastOpened) {
      lastOpened = opened;
      document.getElementById('sk-buds').innerHTML = SPOTS.map(function (p, i) {
        var on = i < opened;
        return '<div class="bd" aria-hidden="true" style="left:' + p[0] + '%;top:' + p[1] + '%">' +
          (on ? '<svg class="fl" viewBox="-30 -30 60 60" style="animation-delay:' + (i * 0.12) + 's">' + FLOWER + '</svg>'
              : '<svg class="bu" viewBox="-12 -16 24 32">' + BUD + '</svg>') + '</div>';
      }).join('');
      document.getElementById('sk-dots').innerHTML = SPOTS.map(function (_, i) { return '<i class="' + (i < opened ? 'on' : '') + '"></i>'; }).join('');
      document.getElementById('sk-bl').textContent = 'つぼみ ' + opened + ' / ' + SPOTS.length + ' がひらきました';
    }
  }

  function start() { build(); tick(); setInterval(tick, 1000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
