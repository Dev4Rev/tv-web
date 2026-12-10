(function () {
  'use strict';

  function parseM3U(text) {
    var lines = text.split(/\r?\n/);
    var channels = [];
    var current = null;
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i].trim();
      if (!t) continue;
      if (t.indexOf('#EXTINF') === 0) {
        var afterComma = t.indexOf(',');
        var name = afterComma !== -1 ? t.slice(afterComma + 1).trim() : 'Без названия';
        var logoMatch = t.match(/tvg-logo="([^"]*)"/);
        var groupMatch = t.match(/group-title="([^"]*)"/);
        current = {
          name: name,
          logo: logoMatch ? logoMatch[1] : '',
          group: (groupMatch && groupMatch[1]) ? groupMatch[1] : 'Без группы'
        };
      } else if (t.charAt(0) !== '#' && current) {
        current.url = normalizeUrl(t);
        channels.push(current);
        current = null;
      }
    }
    return channels;
  }

  function normalizeUrl(url) {
    return String(url || '').replace(/^["']|["']$/g, '').trim();
  }

  function parsePlaylistJson(text) {
    var data = JSON.parse(text);
    var items = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : null);
    if (!items) throw new Error('bad-json-playlist');
    return items.map(function (item) {
      if (!item) return null;
      var url = normalizeUrl(item.url || item.stream || item.src || '');
      if (!/^https?:\/\//i.test(url)) return null;
      return {
        name: String(item.name || item.title || 'Без названия').trim() || 'Без названия',
        logo: String(item.logo || item.image || item.thumb || '').trim(),
        group: String(item.group || item.category || (data && data.title) || 'Без группы').trim() || 'Без группы',
        url: url
      };
    }).filter(Boolean);
  }

  function loadPlaylist(url) {
    // Таймаут 20 секунд через AbortController
    var controller = null;
    var timeoutId = null;
    var signal = null;

    if (typeof AbortController !== 'undefined') {
      controller = new AbortController();
      signal = controller.signal;
      timeoutId = setTimeout(function () { controller.abort(); }, 20000);
    }

    var opts = { cache: 'no-cache' };
    if (signal) opts.signal = signal;

    return fetch(url, opts)
      .then(function (r) {
        if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function (text) {
        if (!text || text.length < 2) throw new Error('empty');
        var trimmed = text.trim();
        // JSON-плейлист (локальный каталог/манифест) — удобно для модерации.
        if (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[' || /\.json(\?|#|$)/i.test(String(url || ''))) {
          try { return parsePlaylistJson(trimmed); } catch (e) {
            // если это был .json, пробрасываем ошибку; иначе пробуем как M3U
            if (/\.json(\?|#|$)/i.test(String(url || ''))) throw e;
          }
        }
        return parseM3U(text);
      })
      .catch(function (e) {
        if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
        if (e && e.name === 'AbortError') throw new Error('timeout');
        throw e;
      });
  }

  window.dev4revParseM3U = parseM3U;
  window.dev4revParsePlaylistJson = parsePlaylistJson;
  window.dev4revLoadPlaylist = loadPlaylist;
  window.dev4revNormalizeUrl = normalizeUrl;
})();