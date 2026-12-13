// РќРµРёР·РІРµСЃС‚РЅС‹Рµ Р°РґСЂРµСЃР° РїРµСЂРµРІРѕРґРёРј РЅР° РєР°РЅРѕРЅРёС‡РЅСѓСЋ СЃС‚СЂР°РЅРёС†Сѓ 404. Р Р°Р±РѕС‚Р°РµС‚ Рё С‚РѕРіРґР°,
// РєРѕРіРґР° С…РѕСЃС‚РёРЅРі РѕС‚РґР°РµС‚ index.html РІРјРµСЃС‚Рѕ РѕС€РёР±РєРё (SPA-РїРѕРґРѕР±РЅС‹Р№ fallback).
(function () {
  try {
    var path = window.location.pathname.replace(/\/+$/, '') || '/';
    var known = ['/', '/index', '/index.html', '/privacy', '/privacy.html', '/404', '/404.html', '/in', '/in.html', '/make-playlist', '/make-playlist/', '/make-playlist.html'];
    if (known.indexOf(path) !== -1) return;
    var from = window.location.pathname + window.location.search;
    var query = from && from !== '/' ? '?from=' + encodeURIComponent(from.slice(0, 300)) : '';
    window.location.replace(new URL('/404' + query, window.location.href).href);
  } catch (e) {}
})();

(function () {
  try {
    // Р РµР¶РёРј В«РљРёРЅРѕС‚РµР°С‚СЂВ».
    var cinemaPref = 'off';
    try {
      if (localStorage.getItem('dev4rev.cinema') === 'on') cinemaPref = 'on';
    } catch (e) {}
    document.documentElement.dataset.cinema = cinemaPref;

    // РўР’-СЂРµР¶РёРј РЅРµРґРѕСЃС‚СѓРїРµРЅ РЅР° РјРѕР±РёР»СЊРЅС‹С… (touch-only Р±РµР· hover, РЅРµ SmartTV)
    var isMobile = false;
    try {
      isMobile = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    } catch (e) {}

    if (isMobile) {
      var uaM = navigator.userAgent || '';
      var isTvUAM = /SmartTV|Tizen|Web0S|WebOS|HbbTV|NETCAST|Viera|BRAVIA|Aquos|SmartHub|AndroidTV|GoogleTV|AppleTV|PhilipsTV|Hisense|Vestel|Roku/i.test(uaM);
      if (!isTvUAM) {
        document.documentElement.dataset.tvMode = 'off';
        try { localStorage.removeItem('dev4rev.tvMode'); } catch (e) {}
        return;
      }
    }

    var tvPref = localStorage.getItem('dev4rev.tvMode');
    if (tvPref === 'on' || tvPref === 'off') {
      document.documentElement.dataset.tvMode = tvPref;
    } else {
      var ua = navigator.userAgent || '';
      var isTvUA = /SmartTV|Tizen|Web0S|WebOS|HbbTV|NETCAST|Viera|BRAVIA|Aquos|SmartHub|AndroidTV|GoogleTV|AppleTV|PhilipsTV|Hisense|Vestel|Roku/i.test(ua);
      // РђРІС‚Рѕ РІРєР»СЋС‡Р°РµРј С‚РѕР»СЊРєРѕ РґР»СЏ СЏРІРЅС‹С… TV/РєРѕРЅСЃРѕР»СЊРЅС‹С… UA. Р‘РѕР»СЊС€РѕР№ СЌРєСЂР°РЅ
      // РЅР° РџРљ вЂ” РЅРµ РїСЂРёР·РЅР°Рє РўР’: РїРѕР»СЊР·РѕРІР°С‚РµР»СЊ РјРѕР¶РµС‚ РїСЂРѕСЃС‚Рѕ РёРјРµС‚СЊ РјРѕРЅРёС‚РѕСЂ.
      document.documentElement.dataset.tvMode = isTvUA ? 'on' : 'off';
    }
  } catch (e) {}
})();

// Р”РµСЂР¶РёРј С„РёРєСЃРёСЂРѕРІР°РЅРЅС‹Рµ РїР°РЅРµР»Рё РІ РїСЂРµРґРµР»Р°С… РІРёР·СѓР°Р»СЊРЅРѕРіРѕ РІСЊСЋРїРѕСЂС‚Р°. РџРѕСЃР»Рµ РІС‹С…РѕРґР°
// РёР· fullscreen РЅР° РјРѕР±РёР»СЊРЅС‹С… layout viewport РјРѕР¶РµС‚ РѕСЃС‚Р°С‚СЊСЃСЏ С€РёСЂРµ СЌРєСЂР°РЅР°,
// Рё РєРЅРѕРїРєРё РІ С€Р°РїРєРµ В«СѓРµР·Р¶Р°СЋС‚В» РІРїСЂР°РІРѕ.
(function () {
  function sync() {
    var vv = window.visualViewport;
    var root = document.documentElement;
    root.style.setProperty('--vv-w', Math.round((vv && vv.width) || window.innerWidth || 0) + 'px');
    root.style.setProperty('--vv-h', Math.round((vv && vv.height) || window.innerHeight || 0) + 'px');
    root.style.setProperty('--vv-x', Math.round((vv && vv.offsetLeft) || 0) + 'px');
    root.style.setProperty('--vv-y', Math.round((vv && vv.offsetTop) || 0) + 'px');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', sync);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', sync);
    window.visualViewport.addEventListener('scroll', sync);
  }
})();

// РџСѓР±Р»РёС‡РЅС‹Рµ СЃСЃС‹Р»РєРё РЅР° РїР»РµР№Р»РёСЃС‚С‹ РІСЃРµРіРґР° РІРµРґСѓС‚ РЅР° РєР°РЅРѕРЅРёС‡РµСЃРєРёР№ С…РѕСЃС‚ СЃР°Р№С‚Р°.
// РћС‚РЅРѕСЃРёС‚РµР»СЊРЅС‹Рµ РїСѓС‚Рё Рё РєРѕСЂРѕС‚РєР°СЏ С„РѕСЂРјР° tv.dev4rev.ru/... РїСЂРµРІСЂР°С‰Р°СЋС‚СЃСЏ РІ
// https://tv.dev4rev.ru/{РїСѓС‚СЊ РґРѕ РїР»РµР№Р»РёСЃС‚Р°}.m3u.
window.dev4revPlaylistLink = function (raw) {
  var value = String(raw == null ? '' : raw).trim();
  if (!value) return '';
  // Р›РѕРєР°Р»СЊРЅС‹Рµ РїРѕРґР±РѕСЂРєРё СЃСѓС‰РµСЃС‚РІСѓСЋС‚ С‚РѕР»СЊРєРѕ РІ СЌС‚РѕРј Р±СЂР°СѓР·РµСЂРµ вЂ” РѕСЃС‚Р°РІР»СЏРµРј РєР°Рє РµСЃС‚СЊ.
  if (/^local:/i.test(value)) return value;
  if (/^tv\.dev4rev\.ru\//i.test(value)) value = 'https://' + value;
  if (/^\.?\//.test(value)) {
    var canonical = document.querySelector('link[rel="canonical"]');
    var base = canonical && canonical.href && /^https:\/\//i.test(canonical.href)
      ? canonical.href : 'https://tv.dev4rev.ru/';
    try { value = new URL(value, base).href; } catch (e) {}
  }
  return value;
};

// Р”РёР°Р»РѕРіРё РїР»РµРµСЂР° live РІРЅСѓС‚СЂРё .player__video-wrap (РЅСѓР¶РЅРѕ РґР»СЏ fullscreen).
// РџРѕРєР° РєР°РєРѕР№-С‚Рѕ РёР· РЅРёС… РѕС‚РєСЂС‹С‚, СЃРЅРёРјР°РµРј transform Сѓ .reveal Рё СЂР°Р·СЂРµС€Р°РµРј
// РїР°РЅРµР»СЏРј РІС‹С…РѕРґРёС‚СЊ Р·Р° РїСЂРµРґРµР»С‹ РјР°Р»РµРЅСЊРєРѕРіРѕ РѕРєРЅР° РІРёРґРµРѕ.
window.dev4revSyncPlayerDialogs = function () {
  var player = document.getElementById('playerSection');
  if (!player) return;
  var channels = document.getElementById('playerChannels');
  var quality = document.getElementById('qualityMenu');
  var open = !!(channels && (channels.classList.contains('is-open') ||
                             channels.classList.contains('is-closing'))) ||
             !!(quality && quality.classList.contains('is-open') && !quality.hidden);
  player.classList.toggle('has-dialog', open);
  var wrap = document.getElementById('playerWrap');
  if (wrap) wrap.classList.toggle('has-dialog', open);
};

// РџР°РЅРµР»Рё РїР»РµРµСЂР° РѕС‚РєСЂС‹РІР°СЋС‚СЃСЏ РїРѕ РѕС‡РµСЂРµРґРё: РІС‹РґРІРёР¶РЅР°СЏ РїР°РЅРµР»СЊ Рё РјРµРЅСЋ РєР°С‡РµСЃС‚РІР°
// РЅРµ РґРѕР»Р¶РЅС‹ РїРµСЂРµРєСЂС‹РІР°С‚СЊ РґСЂСѓРі РґСЂСѓРіР°.
window.dev4revClosePlayerDialogs = function (except) {
  if (except !== 'channels' && window.dev4revApp && window.dev4revApp.setPlayerListOpen) {
    window.dev4revApp.setPlayerListOpen(false);
  }
  var quality = document.getElementById('qualityMenu');
  if (except !== 'quality' && quality) {
    quality.classList.remove('is-open');
    var btn = document.getElementById('qualityBtn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  if (window.dev4revSyncPlayerDialogs) window.dev4revSyncPlayerDialogs();
};

// Р•СЃР»Рё РїР»РµРµСЂ СЃС‚РѕРёС‚ РЅРёР·РєРѕ РЅР° СЃС‚СЂР°РЅРёС†Рµ, РїР°РЅРµР»СЊ РјРѕР¶РµС‚ СѓР№С‚Рё Р·Р° РЅРёР¶РЅСЋСЋ РіСЂР°РЅРёС†Сѓ
// СЌРєСЂР°РЅР°. РџРѕРґРєСЂСѓС‡РёРІР°РµРј РїР»РµРµСЂ Рє С†РµРЅС‚СЂСѓ С‚РѕР»СЊРєРѕ РєРѕРіРґР° РѕРЅ СЂРµР°Р»СЊРЅРѕ РЅРµ РїРѕРјРµС‰Р°РµС‚СЃСЏ.
window.dev4revEnsurePlayerDialogVisible = function (target) {
  var player = document.getElementById('playerSection');
  if (!player) return;
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  if (window.matchMedia && window.matchMedia('(max-width: 720px)').matches) return;
  var channels = document.getElementById('playerChannels');
  target = target ||
    (channels && channels.classList.contains('is-open') ? channels : null) ||
    document.getElementById('playerWrap') || player;
  var r = target.getBoundingClientRect();
  var topLimit = 76;
  var bottomLimit = window.innerHeight - 12;
  if (r.top < topLimit || r.bottom > bottomLimit) {
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
};

// Р”Р»РёРЅРЅС‹Рµ РЅР°Р·РІР°РЅРёСЏ РІ С€Р°РїРєРµ РїР»РµРµСЂР° (РєР°РЅР°Р», РїРѕРґР±РѕСЂРєР°, РїР»РµР№Р»РёСЃС‚) РЅРµ РѕР±СЂРµР·Р°РµРј:
// РµСЃР»Рё СЃС‚СЂРѕРєР° РЅРµ РїРѕРјРµС‰Р°РµС‚СЃСЏ, РѕРЅР° РјРµРґР»РµРЅРЅРѕ РїСЂРѕРєСЂСѓС‡РёРІР°РµС‚СЃСЏ С‚СѓРґР°-РѕР±СЂР°С‚РЅРѕ.
// РљР°Р¶РґС‹Р№ СЌР»РµРјРµРЅС‚-РєРѕРЅС‚РµР№РЅРµСЂ РїРѕР»СѓС‡Р°РµС‚ РІРЅСѓС‚СЂРµРЅРЅРёР№ span.ticker__text.
(function () {
  var tickers = [];

  var TICKER_DURATION = '10s';

  function measure(entry) {
    var el = entry.el;
    if (!el || !el.isConnected) return;
    var text = entry.text.getBoundingClientRect().width;
    var box = el.clientWidth;
    var shift = Math.max(0, Math.ceil(text - box + 4));
    entry.shift = shift;
    if (shift > 0) {
      el.style.setProperty('--ticker-shift', shift + 'px');
      // РћРґРЅР° РґР»РёС‚РµР»СЊРЅРѕСЃС‚СЊ РЅР° РІСЃРµ СЃС‚СЂРѕРєРё: РѕРЅРё РґРІРёР¶СѓС‚СЃСЏ СЃРёРЅС…СЂРѕРЅРЅРѕ.
      el.style.setProperty('--ticker-duration', TICKER_DURATION);
    } else {
      el.style.removeProperty('--ticker-shift');
      el.style.removeProperty('--ticker-duration');
    }
  }

  // РџРµСЂРµР·Р°РїСѓСЃРєР°РµРј РІСЃРµ Р°РЅРёРјР°С†РёРё РѕРґРЅРѕРІСЂРµРјРµРЅРЅРѕ вЂ” РёРЅР°С‡Рµ СЃС‚СЂРѕРєРё, РѕР±РЅРѕРІР»С‘РЅРЅС‹Рµ
  // РІ СЂР°Р·РЅС‹Рµ РјРѕРјРµРЅС‚С‹, РїРѕР»Р·СѓС‚ РІ СЂР°Р·РЅС‹С… С„Р°Р·Р°С….
  function syncAnimations() {
    tickers.forEach(function (entry) {
      if (entry.el) entry.el.classList.remove('is-overflowing');
    });
    void document.documentElement.offsetWidth;
    tickers.forEach(function (entry) {
      if (entry.el && entry.shift > 0) entry.el.classList.add('is-overflowing');
    });
  }

  function refresh() {
    tickers.forEach(measure);
    syncAnimations();
  }

  window.dev4revTicker = {
    set: function (el, text) {
      if (!el) return;
      var entry = null;
      for (var i = 0; i < tickers.length; i++) {
        if (tickers[i].el === el) { entry = tickers[i]; break; }
      }
      if (!entry) {
        var inner = document.createElement('span');
        inner.className = 'ticker__text';
        while (el.firstChild) el.removeChild(el.firstChild);
        el.appendChild(inner);
        entry = { el: el, text: inner, shift: 0 };
        tickers.push(entry);
      }
      var value = String(text == null ? '' : text);
      if (entry.text.textContent !== value) entry.text.textContent = value;
      el.title = value;
      // Р—Р°РјРµСЂСЏРµРј СЃСЂР°Р·Сѓ: РІ С„РѕРЅРѕРІРѕР№ РІРєР»Р°РґРєРµ requestAnimationFrame РјРѕР¶РµС‚ РЅРµ
      // РІС‹Р·РІР°С‚СЊСЃСЏ РІРѕРІСЃРµ, Р° С€РёСЂРёРЅР° СЃС‚СЂРѕРєРё СѓР¶Рµ Р°РєС‚СѓР°Р»СЊРЅР° РїРѕСЃР»Рµ РІСЃС‚Р°РІРєРё С‚РµРєСЃС‚Р°.
      measure(entry);
      syncAnimations();
      if (window.requestAnimationFrame) requestAnimationFrame(function () {
        measure(entry);
        syncAnimations();
      });
    },
    refresh: refresh
  };

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refresh, 120);
  });
  window.addEventListener('dev4rev:tvchange', refresh);
  ['dev4rev:playerstate', 'dev4rev:channelchange', 'dev4rev:playlistchange',
   'dev4rev:cinemachange'].forEach(function (name) {
    window.addEventListener(name, refresh);
  });
})();


