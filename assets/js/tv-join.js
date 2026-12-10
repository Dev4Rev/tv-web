(function () {
  'use strict';

  var form = document.getElementById('tvJoinForm');
  if (!form) return;

  var statusEl = document.getElementById('tvJoinStatus');
  var submitBtn = document.getElementById('tvJoinSubmit');
  var sourceSelect = document.getElementById('sourceSelect');
  var sourceOtherWrap = document.getElementById('sourceOtherWrap');
  var sourceOther = document.getElementById('sourceOther');
  var mediaHelpBtn = document.getElementById('mediaHelpBtn');
  var mediaHelp = document.getElementById('mediaHelp');
  var endpoint = form.getAttribute('data-endpoint') || 'https://formsubmit.co/ajax/hello@dev4rev.ru';
  var RATE_KEY = 'dev4rev.tvJoinLastSubmit';
  var RATE_MS = 60 * 1000; // 1 заявка в минуту
  var MIN_FILL_MS = 4000;  // защита от мгновенных бот-отправок
  var openedAt = Date.now();
  var sending = false;

  function setStatus(message, kind, html) {
    if (!statusEl) return;
    if (html) statusEl.innerHTML = html;
    else statusEl.textContent = message || '';
    statusEl.className = 'join-form__status' + (kind ? ' is-' + kind : '');
  }

  function val(name) {
    var el = form.elements[name];
    return el ? String(el.value || '').trim() : '';
  }

  function isValidHttpUrl(value) {
    try {
      var u = new URL(value);
      return u.protocol === 'https:' && !!u.hostname && u.hostname.indexOf('.') !== -1;
    } catch (e) {
      return false;
    }
  }

  function isShortenedUrl(value) {
    try {
      var u = new URL(value);
      var host = (u.hostname || '').toLowerCase();
      var shorteners = [
        'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'clck.ru', 'cutt.ly', 'is.gd',
        'ow.ly', 'rb.gy', 'shorturl.at', 'tiny.cc', 'rebrand.ly', 'clckk.ru', 'lnnk.in', 't.ly'
      ];
      if (shorteners.indexOf(host) !== -1) return true;
      if (host === 't.me' && /^\/\+/.test(u.pathname)) return true;
      return false;
    } catch (e) {
      return false;
    }
  }

  function looksLikePlaylistUrl(value) {
    return /\.(m3u8?|xml)(\?|#|$)/i.test(value);
  }

  function looksLikeMediaUrl(value) {
    if (/\.(mp4|webm|m3u8|jpg|jpeg|png|webp|gif)(\?|#|$)/i.test(value)) return true;
    try {
      var u = new URL(value);
      var host = (u.hostname || '').toLowerCase();
      var allowedHosts = ['youtube.com', 'www.youtube.com', 'youtu.be', 'm.youtube.com',
        'vk.com', 'www.vk.com', 'vkvideo.ru', 'www.vkvideo.ru', 'rutube.ru', 'www.rutube.ru',
        't.me', 'telegram.me', 'www.t.me'];
      for (var i = 0; i < allowedHosts.length; i++) {
        if (host === allowedHosts[i] || host.slice(-('.' + allowedHosts[i]).length) === '.' + allowedHosts[i]) return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function isReasonableContact(value) {
    if (!value || value.length < 3 || value.length > 120) return false;
    // email
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return true;
    // @nickname / @nickname (platform) / t.me/name / phone-like
    if (/^@?[a-zA-Z0-9._-]{3,}(?:\s*\(.+\))?$/.test(value)) return true;
    if (/^https?:\/\/t\.me\/[a-zA-Z0-9_]+\/?$/.test(value)) return true;
    // allow "ник (платформа)" in unicode
    if (/^[^\s].{2,}\s*\(.{2,}\)$/.test(value)) return true;
    return false;
  }

  function getRateLeft() {
    try {
      var last = Number(localStorage.getItem(RATE_KEY) || 0);
      if (!last) return 0;
      var left = RATE_MS - (Date.now() - last);
      return left > 0 ? left : 0;
    } catch (e) {
      return 0;
    }
  }

  function markSubmitted() {
    try { localStorage.setItem(RATE_KEY, String(Date.now())); } catch (e) {}
  }

  function syncSourceOther() {
    var isOther = sourceSelect && sourceSelect.value === 'Другое';
    if (sourceOtherWrap) sourceOtherWrap.hidden = !isOther;
    if (sourceOther) {
      sourceOther.required = !!isOther;
      if (!isOther) sourceOther.value = '';
    }
  }

  if (sourceSelect) sourceSelect.addEventListener('change', syncSourceOther);
  syncSourceOther();

  if (mediaHelpBtn && mediaHelp) {
    mediaHelpBtn.addEventListener('click', function () {
      var open = mediaHelp.hidden;
      mediaHelp.hidden = !open;
      mediaHelpBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function mailtoFallback(payload) {
    var subject = 'Заявка в «Я в телевизоре» — ' + (payload.contact || 'без контакта');
    var body = [
      'Заявка с tv.dev4rev.ru/in',
      '',
      'Откуда узнали: ' + (payload.source || ''),
      'Контакт/ник: ' + (payload.contact || ''),
      'Ссылка на плейлист: ' + (payload.playlist_url || '(не указана)'),
      'Ссылка на фото/видео: ' + (payload.media_url || ''),
      '',
      'Подтверждение прав: да'
    ].join('\n');
    return 'mailto:hello@dev4rev.ru?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    setStatus('', '');

    var honey = val('_honey');
    if (honey) {
      setStatus('Спасибо! Заявка принята.', 'ok');
      form.reset();
      syncSourceOther();
      return;
    }

    var left = getRateLeft();
    if (left > 0) {
      var sec = Math.ceil(left / 1000);
      return setStatus('Заявку уже отправляли недавно. Подождите ' + sec + ' сек. перед повторной отправкой.', 'warn');
    }

    if (Date.now() - openedAt < MIN_FILL_MS) {
      return setStatus('Проверьте данные и попробуйте отправить ещё раз через пару секунд.', 'warn');
    }

    var source = val('source');
    var sourceOtherValue = val('source_other');
    var fullSource = source === 'Другое' ? ('Другое: ' + sourceOtherValue) : source;

    var payload = {
      source: fullSource,
      contact: val('contact'),
      playlist_url: val('playlist_url'),
      media_url: val('media_url'),
      rights_confirmed: form.elements.rights_confirmed && form.elements.rights_confirmed.checked ? 'yes' : 'no',
      page: window.location.href,
      submitted_at: new Date().toISOString(),
      _subject: 'Заявка в «Я в телевизоре» — dev4rev TV',
      _template: 'table',
      _captcha: 'false'
    };

    if (!source) return setStatus('Выберите, откуда вы о нас узнали.', 'err');
    if (source === 'Другое' && !sourceOtherValue) return setStatus('Уточните, откуда вы о нас узнали.', 'err');
    if (source === 'Другое' && sourceOtherValue.length < 2) return setStatus('Уточнение источника слишком короткое.', 'err');
    if (!payload.contact) return setStatus('Укажите никнейм (с платформой) или почту.', 'err');
    if (!isReasonableContact(payload.contact)) return setStatus('Укажите контакт в понятном формате: @ник (платформа) или email.', 'err');

    if (payload.playlist_url) {
      if (!isValidHttpUrl(payload.playlist_url)) return setStatus('Ссылка на плейлист должна начинаться с https://', 'err');
      if (isShortenedUrl(payload.playlist_url)) return setStatus('Сокращённые ссылки не принимаются. Укажите прямую ссылку на плейлист.', 'err');
      if (!looksLikePlaylistUrl(payload.playlist_url)) return setStatus('Для плейлиста нужна прямая ссылка на .m3u, .m3u8 или .xml.', 'err');
    }

    if (!payload.media_url) return setStatus('Укажите ссылку на фото или видео с вашим участием.', 'err');
    if (!isValidHttpUrl(payload.media_url)) return setStatus('Ссылка на фото/видео должна начинаться с https://', 'err');
    if (isShortenedUrl(payload.media_url)) return setStatus('Сокращённые ссылки не принимаются. Укажите прямую ссылку.', 'err');
    if (!looksLikeMediaUrl(payload.media_url)) return setStatus('Укажите прямую ссылку на файл (mp4/webm/m3u8/jpg/png/webp) или публичную ссылку YouTube/VK/Rutube/Telegram.', 'err');

    if (payload.rights_confirmed !== 'yes') return setStatus('Нужно подтвердить права на материал и согласие на обработку заявки.', 'err');

    sending = true;
    if (submitBtn) submitBtn.disabled = true;
    setStatus('Отправляем заявку…', 'warn');

    fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { ok: res.ok, data: data };
      });
    }).then(function (result) {
      var data = result.data || {};
      var ok = result.ok && (data.success !== false && data.success !== 'false');
      if (ok) {
        markSubmitted();
        form.reset();
        syncSourceOther();
        if (mediaHelp) { mediaHelp.hidden = true; }
        if (mediaHelpBtn) { mediaHelpBtn.setAttribute('aria-expanded', 'false'); }
        setStatus('Заявка отправлена. Мы проверим её вручную и свяжемся с вами, если материал подойдёт для эфира.', 'ok');
        return;
      }
      var errMsg = (data && (data.message || data.error)) || 'Сервис отправки временно недоступен.';
      throw new Error(errMsg);
    }).catch(function (err) {
      var mail = mailtoFallback(payload);
      var safeErr = escapeHtml((err && err.message) ? err.message : 'Ошибка отправки');
      setStatus('', 'err',
        'Не удалось отправить заявку автоматически (' + safeErr + '). ' +
        'Проверьте интернет и попробуйте ещё раз. ' +
        'Если не получится — <a href="' + escapeHtml(mail) + '">отправьте заявку письмом</a>.'
      );
    }).finally(function () {
      sending = false;
      if (submitBtn) submitBtn.disabled = false;
    });
  });
})();
