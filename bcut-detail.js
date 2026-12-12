/* MAXIM B컷 상세 페이지 통일 틀 v1 (시범: detail/works.json에 등록된 작품만) */
(function () {
  if (window.__bcdRun) return; window.__bcdRun = 1;
  var BASE = 'https://bcutrank.com';
  var m = location.pathname.match(/\/work\/(\d{2,6})/); var id = m ? m[1] : ''; if (!id) return;
  function $(s, r) { return (r || document).querySelector(s); }
  function el(h) { var t = document.createElement('div'); t.innerHTML = h.trim(); return t.firstChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clean(s) { return String(s || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim(); }
  function mmss(sec) { sec = +sec || 0; return Math.floor(sec / 60) + '분 ' + (sec % 60) + '초'; }
  function img(w) { var u = w && w.officialImg || ''; try { return new URL(u, BASE + '/').href; } catch (e) { return ''; } }
  function fb(w) { var u = w && w.img || ''; try { u = new URL(u, BASE + '/').href; } catch (e) { u = ''; } return u ? ' data-fb="' + esc(u) + '" onerror="this.onerror=null;this.src=this.getAttribute(\'data-fb\')"' : ''; }
  function kstToday() { var d = new Date(Date.now() + 9 * 3600e3); return d.toISOString().slice(0, 10); }
  function getJSON(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }
  function getFacts() {
    if (window.BCUTWorkFacts) return Promise.resolve(window.BCUTWorkFacts);
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = BASE + '/work-facts.js?v=' + Date.now(); s.onload = function () { window.BCUTWorkFacts ? ok(window.BCUTWorkFacts) : no(new Error('facts')); }; s.onerror = no; document.head.appendChild(s); });
  }
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  getJSON(BASE + '/detail/works.json?v=' + Date.now()).then(function (cfg) {
    var C = cfg && cfg[id]; if (!C) return;
    return Promise.all([getJSON(BASE + '/data.json?v=' + Date.now()), getFacts()]).then(function (r) {
      ready(function () { try { render(C, r[0], r[1]); } catch (e) { undo(); if (window.console) console.warn('bcut-detail', e); } });
    });
  }).catch(function (e) { if (window.console) console.warn('bcut-detail', e); });

  function undo() { ['bcd-css', 'bcd-board', 'bcd-rows', 'bcd-lb'].forEach(function (x) { var n = document.getElementById(x); if (n) n.remove(); });  }

  function render(C, data, factsAll) {
    var works = data.works || {}, w = works[id] || {}, F = (factsAll.works || {})[id] || {}, wk = (data.weeks || [])[data.weeks.length - 1] || {};
    var box = $('#work-view .slider-container');
    if (!box) return;
    var isVideo = C.kind === 'VIDEO', pub = F.publicationDate || w.pub, coin = F.coin;
    if (!pub || !coin) return;
    var ranking = (wk.ranking || []).map(String), rank = ranking.indexOf(id) + 1;
    // 배지: 공개 전 D-n > TOP10 > NEW(7일) > 지난 1위 > 없음
    var days = Math.round((new Date(kstToday()) - new Date(pub)) / 864e5), b = null;
    if (days < 0) b = { c: 'soon', t: '공개 예정 · D-' + (-days) };
    else if (rank && rank <= 10) b = { c: 'top', t: 'TOP 10 · ' + rank + '위' };
    else if (days < 7) b = { c: 'new', t: 'NEW' };
    else if (C.pastNo1) b = { c: 'top', t: C.pastNo1 };
    var P = null;
    if (C.pair) { var PF = (factsAll.works || {})[C.pair] || {}; P = { id: C.pair, video: !isVideo, videos: PF.videos, seconds: PF.seconds, photos: PF.photos, coin: PF.coin }; }
    var model = (w.models || [])[0] || C.model || '', photog = w.photo || C.photographer || '';
    var mainLabel = isVideo ? '▶ 영상판 보기' : '사진판 보기';
    var mainSub = isVideo ? (F.videos ? F.videos + '편 ' + mmss(F.seconds) + ' · ' : '') + coin + '코인' : (F.photos ? F.photos + '장 · ' : '') + coin + '코인';
    var pairTxt = P ? (P.video ? (P.videos ? P.videos + '편 ' + mmss(P.seconds) + ' · ' : '') : (P.photos ? P.photos + '장 · ' : '')) + (P.coin ? P.coin + '코인' : '') : '';
    var meta = [];
    if (days >= 0) meta.push('<span class="g">' + pub.slice(5).replace('-', '.') + ' 공개</span>');
    if (w.b19 || w.b19 === undefined) meta.push('<span class="age">19</span>');
    if (F.photos) meta.push('<span>사진 ' + F.photos + '장</span>');
    if (F.videos) meta.push('<span>영상 ' + F.videos + '편 ' + mmss(F.seconds) + '</span>');
    if (P && P.video && P.videos) meta.push('<span>영상판 ' + P.videos + '편 ' + mmss(P.seconds) + '</span>');
    if (P && !P.video && P.photos) meta.push('<span>사진판 ' + P.photos + '장</span>');
    var hero = (C.hero || []).map(function (u) { var o = typeof u === 'string' ? { src: u } : u; return { u: new URL(o.src, BASE + '/').href, x: o.x == null ? 50 : +o.x, y: o.y == null ? 50 : +o.y }; }); if (!hero.length) return;
    var n = hero.length;

    var css = '#bcd-board,#bcd-rows{background:#0f0e12;color:#f4f1f3;border-radius:14px;overflow:hidden;margin:14px 0}#bcd-board{padding-bottom:14px}#bcd-rows{padding:0 14px 14px}#bcd-body{padding:0 14px}' +
      '#bcd-hero{position:relative;overflow:hidden;font-family:-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all}' +
      '#bcd-hero .fs{position:relative;height:340px;overflow:hidden}#bcd-hero .f{position:absolute;top:0;right:0;bottom:0;left:0;background-size:cover;background-position:center center;opacity:0;animation:bcdf ' + (n * 5) + 's infinite}' +
      '@keyframes bcdf{0%{opacity:0;transform:scale(1.06)}' + (25 / n).toFixed(1) + '%{opacity:1}' + (100 / n).toFixed(1) + '%{opacity:1}' + (120 / n).toFixed(1) + '%{opacity:0;transform:scale(1)}100%{opacity:0}}' +
      '#bcd-hero .fs:after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,rgba(15,14,18,0) 72%,#0f0e12 100%)}' +
      '#bcd-hero .hc{position:relative;z-index:2;margin-top:-22px;padding:0 18px 20px;max-width:760px;color:#f4f1f3}' +
      '.bcd-k{display:flex;gap:8px;align-items:center;font-size:12px;font-weight:700;letter-spacing:1px;color:#ffb8c1}.bcd-k .b{color:#fff;padding:3px 7px;border-radius:4px;letter-spacing:.5px}.bcd-k .b.new{background:#e3263b}.bcd-k .b.top{background:#d4a72c;color:#1b1500}.bcd-k .b.soon{background:#3d6b3d}' +
      '.bcd-t{margin:10px 0 4px;font-size:40px;line-height:1.05;font-weight:900;letter-spacing:-1.2px;color:#fff}.bcd-t small{display:block;font-size:15px;font-weight:600;letter-spacing:0;color:#cfc8d2;margin-top:8px}' +
      '.bcd-m{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:13px;color:#d8d2da;margin-top:10px}.bcd-m .age{border:1px solid #bdb5c0;padding:0 6px;border-radius:3px;font-weight:700;font-size:12px}.bcd-m .g{color:#46d369;font-weight:800}' +
      '.bcd-l{font-size:15px;line-height:1.6;color:#ece7ee;margin:12px 0 14px}' +
      '.bcd-b1{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;background:#fff;color:#141217!important;border-radius:8px;padding:13px 10px;font-weight:900;font-size:18px;border:0;cursor:pointer}.bcd-b1 em{font-style:normal;font-weight:600;font-size:12px;color:#5a5260;margin-top:2px}' +
      '.bcd-b2{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border:1px solid rgba(255,255,255,.28);border-radius:8px;background:rgba(20,18,23,.45);color:#f4f1f3!important;text-decoration:none!important}.bcd-b2 .ic{width:30px;height:30px;flex-shrink:0;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:12px}.bcd-b2 .tx{flex:1;min-width:0}.bcd-b2 b{display:block;font-size:13px}.bcd-b2 em{display:block;font-style:normal;font-size:11.5px;color:#bdb5c0;margin-top:1px}.bcd-b2 .go{font-size:12px;font-weight:800;color:#ffb8c1;white-space:nowrap}' +
      
      '.bcd-sec{padding:24px 3px 4px;font-family:-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#f4f1f3;word-break:keep-all}.bcd-sec h2{font-size:18px;margin:0 0 12px;font-weight:800;color:#fff}.bcd-sec h2 small{font-size:12px;color:#9b93a0;font-weight:500;margin-left:6px}' +
      '.bcd-pv{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.bcd-pvi{position:relative;padding:0;border:0;background:#26232b;border-radius:6px;overflow:hidden;aspect-ratio:2/3;cursor:zoom-in}.bcd-pvi img{width:100%;height:100%;object-fit:cover;display:block}.bcd-pvi span{position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.55);color:#fff;font-size:12px;border-radius:4px;padding:1px 5px}' +
      '.bcd-pvm{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border-radius:6px;aspect-ratio:2/3;background:linear-gradient(150deg,#4a2234,#1b1720);color:#fff}.bcd-pvm b{font-size:22px;font-weight:900}.bcd-pvm span{font-size:12px;color:#cfc8d2;margin-top:6px;line-height:1.4}' +
      '.bcd-ep{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #26232b}.bcd-ep .n{font-size:22px;font-weight:800;color:#8c8592;width:18px;text-align:center}.bcd-ep .th{width:132px;flex-shrink:0;aspect-ratio:16/10;border-radius:6px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#4a2234,#1b1720);font-size:22px}.bcd-ep .th img{width:100%;height:100%;object-fit:cover}.bcd-ep b{display:block;font-size:14.5px;color:#fff}.bcd-ep span{display:block;font-size:12px;color:#a59ea9;margin-top:3px}.bcd-ep p{margin:5px 0 0;font-size:12.5px;line-height:1.5;color:#cfc8d2}' +
      '.bcd-cast{font-size:13px;line-height:1.8;color:#a59ea9}.bcd-cast b{color:#f4f1f3;font-weight:600}.bcd-cast a{color:#ffb8c1!important}.bcd-cast .tag{display:inline-block;background:#26232b;color:#e6e0e8;border-radius:4px;padding:1px 7px;font-size:12px;margin-left:4px}' +
      '.bcd-rw{position:relative}.bcd-row{display:flex;gap:9px;overflow-x:auto;overflow-y:hidden;padding-bottom:10px;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#4a4550 transparent}.bcd-row::-webkit-scrollbar{height:4px}.bcd-row::-webkit-scrollbar-thumb{background:#4a4550;border-radius:4px}.bcd-ar{position:absolute;top:50%;z-index:3;width:38px;height:38px;margin-top:-24px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(15,14,18,.82);color:#fff;font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.bcd-ar.l{left:-6px}.bcd-ar.r{right:-6px}.bcd-ar[hidden]{display:none}.bcd-pc{flex:0 0 116px;color:#d8d2da!important;text-decoration:none!important}.bcd-pc img{width:116px;height:162px;object-fit:cover;border-radius:6px;display:block;background:#26232b}.bcd-pc span{font-size:11.5px;margin-top:6px;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.bcd-pc em{display:block;font-style:normal;font-size:10.5px;color:#8c8592;margin-top:2px}' +
      '.bcd-tp{flex:0 0 150px;position:relative;height:150px;display:block}.bcd-tp b{position:absolute;left:-4px;bottom:-14px;font-size:118px;font-weight:900;line-height:1;color:#0f0e12;-webkit-text-stroke:3px #77707c;letter-spacing:-8px;font-family:Arial,sans-serif}.bcd-tp img{position:absolute;right:0;top:0;width:96px;height:134px;object-fit:cover;border-radius:6px}' +
      '#bcd-sticky{position:fixed;left:0;right:0;bottom:0;z-index:1040;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(15,14,18,.95);border-top:1px solid #26232b;font-family:-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}#bcd-sticky a,#bcd-sticky button{text-align:center;border-radius:8px;padding:11px 6px;font-weight:800;font-size:14px;color:#fff!important;text-decoration:none!important;border:0;cursor:pointer}#bcd-sticky .p{flex:2.2;background:#e3263b}#bcd-sticky .s{flex:1;font-size:12.5px;background:transparent;border:1px solid #4a4550}' +
      '#bcd-lb{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2000;background:rgba(0,0,0,.96);display:none;flex-direction:column;font-family:-apple-system,"Apple SD Gothic Neo",sans-serif}#bcd-lb.on{display:flex}#bcd-lb .tp{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;font-size:13px;color:#cfc8d2}#bcd-lb .tp button{background:none;border:0;color:#fff;font-size:26px}#bcd-lb .st{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center}#bcd-lb .st img{max-width:100%;max-height:100%;object-fit:contain}#bcd-lb.full .st{display:block}#bcd-lb.full .st img{max-width:none;max-height:none;margin:0 auto}#bcd-lb .bt{display:flex;gap:8px;justify-content:center;padding:10px 12px 16px}#bcd-lb .bt button{background:#2c2932;color:#fff;border:0;border-radius:8px;padding:10px 14px;font-size:13px;font-weight:700}#bcd-lb .bt .z{background:#fff;color:#141217}' +
      '#work-view #bcut-paired-version,#work-view #bcut-recs,#work-view #bcut-rankbanner,#work-view .slider-container>.main-slider,#work-view .slider-container>.section-title,#work-view .slider-container>.thumb-slider,#work-view .slider-container>.my-5{display:none!important}#bcut-welcome-back{margin-top:22px}' +
      '@media(min-width:992px){#bcd-board,#bcd-rows{margin:20px}#bcd-hero{height:580px}#bcd-hero .fs{position:absolute;top:0;right:0;bottom:0;width:64%;height:auto}#bcd-hero .fs:after{background:linear-gradient(90deg,#0f0e12 0%,rgba(15,14,18,0) 32%),linear-gradient(180deg,rgba(15,14,18,0) 78%,#0f0e12 100%)}#bcd-hero .hc{position:absolute;left:0;bottom:0;margin:0;padding:0 40px 40px;max-width:540px}#bcd-body{padding:0 40px}#bcd-rows{padding:0 40px 20px}.bcd-t{font-size:60px}.bcd-l{font-size:17px;max-width:560px}.bcd-b1,.bcd-b2{max-width:460px}.bcd-pv{grid-template-columns:repeat(3,200px);gap:12px}.bcd-ep .th{width:210px}.bcd-pc{flex-basis:150px}.bcd-pc img{width:150px;height:210px}.bcd-tp{flex-basis:210px;height:200px}.bcd-tp b{font-size:170px}.bcd-tp img{width:132px;height:184px}}';

    function play() { var x = $('.work-playnow') || $('#work-play'); if (x) x.click(); }
    var heroEl = el('<section id="bcd-hero"><div class="fs">' + hero.map(function (h, i) { return '<div class="f" style="background-image:url(\'' + h.u + '\');background-position:' + h.x + '% ' + h.y + '%;animation-delay:' + (i * 5) + 's"></div>'; }).join('') + '</div>' +
      '<div class="hc"><div class="bcd-k">' + (b ? '<span class="b ' + b.c + '">' + b.t + '</span>' : '') + esc(model) + (photog ? ' · ' + esc(photog) : '') + '</div>' +
      '<h1 class="bcd-t">' + esc(C.title || clean(w.title)) + (C.tagline ? '<small>' + esc(C.tagline) + '</small>' : '') + '</h1><div class="bcd-m">' + meta.join('') + '</div>' +
      (C.logline ? '<p class="bcd-l">' + esc(C.logline) + '</p>' : '') + '<button class="bcd-b1" type="button">' + mainLabel + '<em>' + mainSub + '</em></button>' +
      (P ? '<a class="bcd-b2" href="/work/' + P.id + '"><span class="ic">' + (P.video ? '▶' : '▦') + '</span><span class="tx"><b>' + (P.video ? '영상판' : '사진판') + '은 별도 작품이에요</b><em>' + pairTxt + '</em></span><span class="go">' + (P.video ? '영상판' : '사진판') + ' ↗</span></a>' : '') +
      '</div></section>');

    var prev = [], seen = {};
    [].forEach.call(document.querySelectorAll('#work-wrap img'), function (i) { var s = (i.getAttribute('src') || '').split('?')[0].replace('maximbcut2.', 'maximbcut.'); if (new RegExp('/bp/' + id + '/' + id + '_P_\\d+\\.jpg$').test(s) && !seen[s]) { seen[s] = 1; prev.push(s); } });
    var slots = prev.slice(0, 3), total = isVideo ? F.videos : F.photos;
    var pv = slots.length ? '<section class="bcd-sec"><h2>미리보기<small>누르면 원본 크기로 열려요</small></h2><div class="bcd-pv">' +
      slots.map(function (u, i) { return '<button class="bcd-pvi" data-i="' + i + '" type="button"><img src="' + u + '" alt="미리보기 ' + (i + 1) + '"><span>⤢</span></button>'; }).join('') +
      (slots.length < 3 && total ? '<div class="bcd-pvm"><b>' + total + (isVideo ? '편' : '장') + '</b><span>전체는<br>구매 후 감상</span></div>' : '') + '</div></section>' : '';
    var ch = (C.chapters || []).length ? '<section class="bcd-sec"><h2>챕터<small>' + C.chapters.length + '개 장면' + (total ? ' · ' + total + (isVideo ? '편' : '장') : '') + '</small></h2>' + C.chapters.map(function (c, i) {
      return '<div class="bcd-ep"><div class="n">' + (i + 1) + '</div><div class="th">' + (c.img ? '<img src="' + new URL(c.img, BASE + '/').href + '" alt="">' : '🔒') + '</div><div><b>' + esc(c.t) + '</b><span>' + esc(c.n) + '</span><p>' + esc(c.d) + '</p></div></div>';
    }).join('') + '</section>' : '';
    var cast = '<section class="bcd-sec"><div class="bcd-cast"><b>출연</b> ' + (C.modelId ? '<a href="/creator/' + C.modelId + '">' + esc(model) + '</a>' : esc(model)) + (C.modelTag ? '<span class="tag">' + esc(C.modelTag) + '</span>' : '') +
      (photog ? '<br><b>촬영</b> ' + (w.photoId ? '<a href="/creator/' + esc(w.photoId) + '">' + esc(photog) + '</a>' : esc(photog)) : '') + ((C.keywords || []).length ? '<br><b>키워드</b> ' + esc(C.keywords.join(' · ')) : '') + '</div></section>';

    var today = kstToday();
    function list(f) { return Object.keys(works).filter(function (k) { var x = works[k]; return k !== id && k !== String(C.pair || '') && x.pub && x.pub <= today && img(x) && f(x); }).sort(function (a, c) { return (works[c].pub || '').localeCompare(works[a].pub || ''); }).slice(0, 10); }
    var rM = list(function (x) { return (x.models || []).indexOf(model) >= 0; });
    var rP = photog ? list(function (x) { return x.photo === photog && (x.models || []).indexOf(model) < 0; }) : [];
    var t10 = ranking.slice(0, 10).filter(function (k) { return works[k] && img(works[k]); });
    function poster(k, sub) { var x = works[k]; return '<a class="bcd-pc" href="/work/' + k + '"><img src="' + img(x) + '"' + fb(x) + ' loading="lazy" alt=""><span>' + esc(clean(x.title)) + '</span>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</a>'; }
    var rows = (rM.length ? '<section class="bcd-sec"><h2>' + esc(model) + '의 다른 화보</h2><div class="bcd-row">' + rM.map(function (k) { return poster(k, works[k].pub.slice(5).replace('-', '.') + ' 공개'); }).join('') + '</div></section>' : '') +
      (t10.length ? '<section class="bcd-sec"><h2>지금 B컷 TOP 10<small>' + esc(wk.label || '') + (wk.asOf ? ' · ' + esc(wk.asOf) + ' 기준' : '') + '</small></h2><div class="bcd-row">' + t10.map(function (k, i) { return '<a class="bcd-tp" href="/work/' + k + '"><b>' + (i + 1) + '</b><img src="' + img(works[k]) + '"' + fb(works[k]) + ' alt=""></a>'; }).join('') + '</div></section>' : '') +
      (rP.length ? '<section class="bcd-sec"><h2>' + esc(photog) + ' 작가의 다른 화보</h2><div class="bcd-row">' + rP.map(function (k) { return poster(k, (works[k].models || []).join(', ')); }).join('') + '</div></section>' : '');

    // 모든 조각을 만든 뒤에만 기존 영역을 숨긴다
    document.head.appendChild(el('<style id="bcd-css">' + css + '</style>'));
    var board = el('<div id="bcd-board"></div>'); board.appendChild(heroEl); board.appendChild(el('<div id="bcd-body">' + pv + ch + cast + '</div>'));
    box.insertBefore(board, box.firstElementChild);
    $('.bcd-b1', heroEl).onclick = play;
    box.appendChild(el('<div id="bcd-rows">' + rows + '</div>'));
    [].forEach.call(document.querySelectorAll('#bcd-rows .bcd-row'), function (r) {
      var w = document.createElement('div'); w.className = 'bcd-rw'; r.parentNode.insertBefore(w, r); w.appendChild(r);
      var L = el('<button class="bcd-ar l" type="button" aria-label="이전">‹</button>'), R = el('<button class="bcd-ar r" type="button" aria-label="다음">›</button>');
      w.appendChild(L); w.appendChild(R);
      var upd = function () { L.hidden = r.scrollLeft < 8; R.hidden = r.scrollLeft + r.clientWidth > r.scrollWidth - 8; };
      L.onclick = function () { r.scrollLeft -= r.clientWidth * 0.8; }; R.onclick = function () { r.scrollLeft += r.clientWidth * 0.8; };
      r.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd(); setTimeout(upd, 1500);
    });

    if (slots.length) {
      var lb = el('<div id="bcd-lb"><div class="tp"><span class="c"></span><button type="button" aria-label="닫기">×</button></div><div class="st"><img alt=""></div><div class="bt"><button type="button" class="pv">‹ 이전</button><button type="button" class="z">원본 크기로 보기</button><button type="button" class="nx">다음 ›</button></div></div>');
      document.body.appendChild(lb); var im = $('img', lb), cc = $('.c', lb), zi = $('.z', lb), k = 0;
      var show = function (i) { k = (i + slots.length) % slots.length; im.onload = function () { cc.textContent = (k + 1) + ' / ' + slots.length + ' · ' + im.naturalWidth + '×' + im.naturalHeight; }; im.src = slots[k]; lb.classList.remove('full'); zi.textContent = '원본 크기로 보기'; };
      [].forEach.call(document.querySelectorAll('.bcd-pvi'), function (bt) { bt.onclick = function () { show(+bt.getAttribute('data-i')); lb.classList.add('on'); }; });
      $('.tp button', lb).onclick = function () { lb.classList.remove('on'); };
      $('.pv', lb).onclick = function () { show(k - 1); }; $('.nx', lb).onclick = function () { show(k + 1); };
      zi.onclick = function () { var f = lb.classList.toggle('full'); zi.textContent = f ? '화면에 맞추기' : '원본 크기로 보기'; };
      document.addEventListener('keydown', function (e) { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); });
    }
  }
})();
