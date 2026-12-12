(function () {
  'use strict';
  var api = window.BCUTModelData, grid = document.getElementById('grid');
  if (!api || !grid || !grid.dataset.model) return;
  var model = grid.dataset.model;
  var rankingLink = document.querySelector('.hero .sub + a[href="https://bcutrank.com/"]');
  if (rankingLink && rankingLink.textContent.trim() === '이번 주 B컷 랭킹 보기 →') {
    rankingLink.addEventListener('click', function () {
      if (window.BCUT_ANALYTICS_DISABLED || window.IS_ADMIN || typeof window.gtag !== 'function') return;
      if (!/^https?:$/.test(location.protocol) ||
          !['bcutrank.com', 'www.bcutrank.com', 'kdhwan0803.github.io'].includes(location.hostname) ||
          /[?&](admin|preview|measure)=1(?:&|$)/.test(location.search)) return;
      window.gtag('event', 'model_ranking_link_click', { model: model });
    });
  }
  function text(id, value) { var element = document.getElementById(id); if (element) element.textContent = value; }
  function meta(selector, value) { var element = document.querySelector(selector); if (element) element.setAttribute('content', value); }
  function html(element, value) {
    if (!element) return;
    if (window.BCUTImages) { if (!window.BCUTImages.matches(element, value)) element.innerHTML = value; return; }
    var template = document.createElement('template'); template.innerHTML = value;
    // Compare browser-normalized HTML so an unchanged refresh keeps loaded
    // images and the user's focused element instead of replacing the DOM.
    if (element.innerHTML !== template.innerHTML) element.innerHTML = value;
  }
  function apply(data) {
    var state = api.summary(data, model);
    document.title = state.title;
    meta('meta[name="description"]', state.description);
    meta('meta[property="og:title"]', state.title);
    meta('meta[property="og:description"]', state.description);
    meta('meta[property="og:image"]', state.image);
    text('cnt', state.count); text('cnt2', state.count + '편'); text('upcnt', state.upcoming.length + '편');
    grid.dataset.count = state.count;
    if (!window.BCUTModelBrowse || !window.BCUTModelBrowse.update(state, data)) html(grid, api.cards(state, false));
    var upwrap = document.getElementById('upwrap'), upgrid = document.getElementById('upgrid');
    if (upwrap && upgrid) { html(upgrid, api.cards(state, true)); upwrap.hidden = !state.upcoming.length; }
    var intro = document.querySelector('.intro'), faq = document.querySelector('.faq');
    html(intro, api.intro(state));
    html(faq, api.faqHTML(state));
    document.querySelectorAll('[data-latest-work]').forEach(function (link) { link.href = state.latestUrl; });
    document.querySelectorAll('.rel .chip').forEach(function (link) {
      var count = link.querySelector('b'); if (!count) return;
      var related = link.childNodes[0].textContent.trim();
      count.textContent = '화보 ' + api.summary(data, related, state.date).count;
    });
    // Keep popularity ordering and destinations; refresh only their existing image IDs.
    document.querySelectorAll('.mtop a').forEach(function (link) {
      var match = link.href.match(/\/work\/(\d+)/), img = link.querySelector('img');
      var work = match && data.works[match[1]];
      if (work && img) {
        var original = window.BCUTImages ? window.BCUTImages.original(img) : img.getAttribute('src');
        if (original !== api.image(work.img)) img.src = api.image(work.img);
      }
    });
    renderFirstPicks(data);
    var schema = document.querySelector('script[type="application/ld+json"]');
    var canonical = document.querySelector('link[rel="canonical"]');
    if (schema && canonical) {
      var existing; try { existing = JSON.parse(schema.textContent); } catch (e) { existing = []; }
      schema.textContent = JSON.stringify(api.schema(state, canonical.href, existing));
    }
    document.dispatchEvent(new CustomEvent('bcut:model-update', { detail: state }));
  }
  // '처음이라면' starter picks: drawn from the same weighted pool as the home corner (data.json firstBuy.items, w 1~3).
  // A new draw on each page load; the 60-second data refresh keeps the same three unless the pool changes.
  // Public covers (safe:true) only; links go straight to the B컷 work page with firstBuy.utm.
  var firstPickDraw = null;
  function attr(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function firstPicksStyle() {
    if (document.getElementById('bcut-mfirst-css')) return;
    var style = document.createElement('style'); style.id = 'bcut-mfirst-css';
    style.textContent = '.mfirst{margin:6px 0 34px;padding:18px 16px;border:1px solid rgba(255,90,99,.28);border-radius:14px;background:rgba(255,90,99,.05)}' +
      '.mfirst h2{font-size:17px;font-weight:900;letter-spacing:-.4px;margin:0}.mfirst h2 b{color:#ff5a63}' +
      '.mfirst .lead{font-size:12px;color:rgba(255,255,255,.6);margin:5px 0 12px;line-height:1.6}' +
      '.mfirst .row{display:grid;grid-template-columns:repeat(3,minmax(0,200px));gap:10px}' +
      '.mfirst a{display:block;background:#101015;border:1px solid rgba(255,255,255,.09);border-radius:12px;overflow:hidden;color:inherit;text-decoration:none}' +
      '.mfirst a:focus-visible{outline:2px solid #ff5a63;outline-offset:3px}' +
      '.mfirst .im{aspect-ratio:2/3;background:#17171d}.mfirst .im img{width:100%;height:100%;object-fit:cover;display:block}' +
      '.mfirst .tx{padding:9px 10px 11px}.mfirst .md{font-size:11px;font-weight:800;color:rgba(255,255,255,.65)}' +
      '.mfirst .tt{font-size:13px;font-weight:800;line-height:1.3;margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
      '@media(max-width:640px){.mfirst{padding:15px 12px}.mfirst .row{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.mfirst .tt{font-size:11.5px}.mfirst .md{font-size:10px}.mfirst .tx{padding:7px 7px 9px}}';
    document.head.appendChild(style);
  }
  function firstPickTitle(title) {
    return String(title || '').replace(/\(\s*19\s*\)/g, '').replace(/\[[^\]]*\]/g, '').replace(/\(\s*(photo|video)[^)]*\)/gi, '').replace(/\s{2,}/g, ' ').trim() || String(title || '');
  }
  function drawFirstPicks(pool, count, weight, models) {
    var keyed = pool.map(function (id) { return { id: id, k: Math.pow(Math.random(), 1 / Math.max(0.1, weight(id))) }; })
      .sort(function (x, y) { return y.k - x.k; });
    var out = [], seen = {}, rest = [];
    keyed.forEach(function (x) {
      if (out.length >= count) return;
      var ms = models(x.id);
      if (ms.some(function (m) { return seen[m]; })) { rest.push(x.id); return; }
      ms.forEach(function (m) { seen[m] = 1; }); out.push(x.id);
    });
    rest.forEach(function (id) { if (out.length < count) out.push(id); });
    return out;
  }
  function renderFirstPicks(data) {
    var conf = data.firstBuy, today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    var existing = document.getElementById('first-picks'), weights = {};
    var pool = conf && conf.enabled === true && Array.isArray(conf.items) ? conf.items.map(function (p) {
      var id = String(p && p.id); weights[id] = Number(p && p.w) > 0 ? Number(p.w) : 1; return id;
    }).filter(function (id, i, all) {
      var w = data.works[id]; return all.indexOf(id) === i && w && w.safe === true && w.img && !(w.pub && w.pub > today);
    }) : [];
    var count = Number(conf && conf.picksShow) > 0 ? Number(conf.picksShow) : 3, sig = pool.slice().sort().join(',') + '|' + count;
    if (!firstPickDraw || firstPickDraw.sig !== sig) firstPickDraw = { sig: sig, ids: drawFirstPicks(pool, count, function (id) { return weights[id]; }, function (id) { return (data.works[id].models || []).map(String); }) };
    var picks = pool.length >= count ? firstPickDraw.ids : [];
    if (picks.length < 3 || picks.length < count) { if (existing) existing.remove(); return; }
    var u = conf.utm || {}, slug = (location.pathname.match(/([^/]+)\.html$/) || [])[1] || 'model';
    var query = 'utm_source=' + encodeURIComponent(u.source || 'bcutrank') + '&utm_medium=' + encodeURIComponent(u.medium || 'referral') +
      '&utm_campaign=' + encodeURIComponent(u.campaign || 'first_visit') + '&utm_content=' + encodeURIComponent('model_' + slug);
    var cards = picks.map(function (id, i) {
      var w = data.works[id], title = firstPickTitle(w.title);
      return '<a href="https://bcut.maximkorea.net/work/' + encodeURIComponent(id) + '?' + attr(query) + '" target="_blank" rel="noopener" data-first-pick="' + attr(id) + '" data-pick-position="' + (i + 1) + '">' +
        '<div class="im"><img src="' + attr(api.image(w.img)) + '" alt="' + attr(title) + '" loading="lazy"></div>' +
        '<div class="tx"><div class="md">' + attr((w.models || []).join(' & ')) + '</div><div class="tt">' + attr(title) + '</div></div></a>';
    }).join('');
    var inner = '<h2>' + attr(conf.picksTitle || 'B컷이 처음이라면 이 3편부터').replace(/(이 3편부터)$/, '<b>$1</b>') + '</h2>' +
      '<p class="lead">' + attr(conf.picksIntro || '처음 B컷을 찾은 분들이 많이 고른 화보예요') + '</p><div class="row">' + cards + '</div>';
    firstPicksStyle();
    if (!existing) {
      existing = document.createElement('section'); existing.className = 'mfirst'; existing.id = 'first-picks';
      existing.setAttribute('aria-label', 'B컷 입문 추천 화보');
      var anchor = document.querySelector('section.rel') || document.querySelector('.endcta');
      if (anchor) anchor.parentNode.insertBefore(existing, anchor); else grid.parentNode.appendChild(existing);
      existing.addEventListener('click', function (event) {
        var link = event.target.closest && event.target.closest('a[data-first-pick]');
        if (!link || window.BCUT_ANALYTICS_DISABLED || window.IS_ADMIN || typeof window.gtag !== 'function') return;
        try { window.gtag('event', 'model_firstpick_click', { model: model, work_id: link.dataset.firstPick, card_position: Number(link.dataset.pickPosition) || 0 }); } catch (e) {}
      });
    }
    html(existing, inner);
  }
  var pending;
  function refresh() {
    if (pending) return pending;
    pending = fetch('../data.json', { cache: 'no-cache' }).then(function (response) {
      if (!response.ok) throw new Error('data.json HTTP ' + response.status);
      return response.json();
    }).then(function (data) {
      if (!data || !data.works || typeof data.works !== 'object') throw new Error('Invalid catalogue');
      apply(data);
    }).catch(function (error) { console.warn('모델 정보 갱신 실패: 정적 정보를 유지합니다.', error.message); })
      .finally(function () { pending = null; });
    return pending;
  }
  if (document.body.dataset.modelSpeed === '1') {
    function initialRefresh() {
      if (window.requestIdleCallback) window.requestIdleCallback(refresh, { timeout: 2000 });
      else setTimeout(refresh, 0);
    }
    if (document.readyState === 'complete') initialRefresh();
    else window.addEventListener('load', initialRefresh, { once: true });
  } else refresh();
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
})();

/* Keep approved public cover templates intact on model pages as well. */
(function(){if(document.getElementById("november-public-covers"))return;var s=document.createElement("style");s.id="november-public-covers";s.textContent="/* Public November covers: keep the full template, logo and age/media badges visible. */\nimg[src*=\"assets/covers/dec2026-public-\"],img[src*=\"assets/covers/nov2026-public-\"],img[src*=\"assets/covers/oct2026-public-\"],img[src*=\"assets/covers/sep2026-public-\"],img[src*=\"assets/covers/aug2026-public-\"],img[src*=\"assets/covers/jul2026-public-\"],img[src*=\"assets/covers/jun2026-public-\"],img[src*=\"assets/covers/may2026-public-\"],img[src*=\"assets/covers/apr2026-public-\"],img[src*=\"assets/covers/mar2026-public-\"],img[src*=\"assets/covers/feb2025-public-\"],img[src*=\"assets/covers/oct2023-public-\"],img[src*=\"assets/covers/jan2026-public-\"],img[src*=\"assets/covers/nov2023-public-\"]{object-fit:contain!important;object-position:center!important;transform:none!important;background:#f5ead3}\n";document.head.appendChild(s);})();
