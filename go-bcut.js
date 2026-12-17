/* go_bcut 통합 측정 v1 (2026-12-17)
   bcutrank.com에서 B컷(bcut.maximkorea.net)으로 가는 링크 클릭을 GA4 이벤트 go_bcut 하나로 셉니다.
   - 이 파일은 홈(index.html), 미맥콘(mimaccon.html), 월드컵(worldcup.html)에서 씁니다. <script data-page="..."> 값이 page_type이 됩니다.
   - 모델 페이지는 model-cta-pilot.js, 작품 페이지는 scripts/work-page.js, 링크 모음은 link.html이 같은 이름(go_bcut)으로 직접 보냅니다.
     그 페이지들에 이 파일을 넣으면 두 번 셉니다.
   - 같은 클릭에서 다른 코드가 이미 go_bcut을 보냈으면(window.__goBcutAt) 다시 보내지 않습니다.
   - 운영 주소가 아니거나 ?admin=1 / ?preview=1 / ?measure=1, 관리자 화면에서는 보내지 않고 window.__goBcutLog에만 남깁니다. */
(function () {
  'use strict';
  if (window.__goBcutInstalled) return;
  window.__goBcutInstalled = true;
  var script = document.currentScript;
  var page = (script && script.getAttribute('data-page')) || 'other';
  var AREAS = [
    ['.work-dialog-footer', 'work_modal_footer'], ['.work-dialog', 'work_modal'], ['#top', 'hero_carousel'],
    ['#ranking', 'ranking'], ['#paid-picks', 'paid_picks'], ['#first-buy', 'first_buy'], ['#rediscovery', 'rediscovery'],
    ['#sub', 'subscription'], ['#next', 'coming'], ['#katalk', 'katalk'], ['.mtop', 'top3'], ['.mcta', 'sticky_cta'],
    ['header', 'header'], ['footer', 'footer']
  ];
  function disabled() {
    return !!window.BCUT_ANALYTICS_DISABLED || !!window.IS_ADMIN ||
      !/^(www\.)?bcutrank\.com$/.test(location.hostname) ||
      /[?&](admin|preview|measure)=1(?:&|$)/.test(location.search);
  }
  function area(a, url) {
    if (url.searchParams.get('utm_medium') === 'rank_cta') return 'rank_cta';
    for (var i = 0; i < AREAS.length; i++) if (a.closest(AREAS[i][0])) return AREAS[i][1];
    for (var e = a.parentElement; e && e !== document.body; e = e.parentElement) {
      if (e.id && e.id !== 'dc-root') return 'id_' + e.id.slice(0, 40);
    }
    return 'other';
  }
  function handle(ev) {
    if (ev.type === 'auxclick' && ev.button !== 1) return;
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (e) { return; }
    if (url.hostname !== 'bcut.maximkorea.net') return;
    var at = Date.now();
    // 캡처 단계에서 받고, 같은 클릭의 다른 처리(작품 창 측정 등)가 끝난 뒤 보냅니다.
    setTimeout(function () {
      if (window.__goBcutAt && window.__goBcutAt >= at) return;
      var work = url.pathname.match(/^\/work\/(\d+)/);
      var params = {
        module_id: 'site_outbound_v1', list_id: page, page_type: page,
        link_origin: page + ':' + area(a, url), work_id: work ? work[1] : '',
        link_url: url.href.slice(0, 100), transport_type: 'beacon'
      };
      window.__goBcutAt = Date.now();
      (window.__goBcutLog = window.__goBcutLog || []).push(params);
      if (disabled() || typeof window.gtag !== 'function') return;
      try { window.gtag('event', 'go_bcut', params); } catch (e) {}
    }, 0);
  }
  document.addEventListener('click', handle, true);
  document.addEventListener('auxclick', handle, true);
})();
