(function () {
  'use strict';

  var treeEl = document.getElementById('mkTree');
  var editorEl = document.getElementById('mkEditor');
  var selKindEl = document.getElementById('mkSelKind');
  var output = document.getElementById('plOutput');
  var statusEl = document.getElementById('plStatus');
  if (!treeEl || !editorEl || !output) return;

  var uid = 1;
  function nid() { return 'n' + (uid++); }

  var state = {
    root: [
      { id: nid(), type: 'collection', name: 'Моя подборка', children: [
        { id: nid(), type: 'playlist', name: 'Мой плейлист', children: [
          { id: nid(), type: 'source', name: 'Пример источника', url: 'https://example.com/stream.m3u8', logo: '', children: [] }
        ] }
      ] }
    ],
    selected: null
  };

  function setStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg || '';
    statusEl.className = 'join-form__status' + (kind ? ' is-' + kind : '');
  }

  function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function escAttr(s) { return String(s || '').replace(/"/g, "'"); }

  function findNode(id, list, parent) {
    list = list || state.root;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return { node: list[i], parent: parent || null, list: list, index: i };
      if (list[i].children && list[i].children.length) {
        var found = findNode(id, list[i].children, list[i]);
        if (found) return found;
      }
    }
    return null;
  }

  function selectedInfo() { return state.selected ? findNode(state.selected) : null; }

  function select(id) {
    state.selected = id;
    render();
  }

  function kindLabel(t) {
    return t === 'collection' ? 'Подборка' : t === 'playlist' ? 'Плейлист' : 'Источник';
  }

  function iconFor(t) {
    if (t === 'collection') return '▣';
    if (t === 'playlist') return '≡';
    return '▶';
  }

  function renderTree(list, depth) {
    var html = '';
    (list || []).forEach(function (node) {
      var sel = state.selected === node.id ? ' is-selected' : '';
      html += '<div class="mk-node mk-node--' + node.type + sel + '" style="--mk-depth:' + depth + '">';
      html += '<button type="button" class="mk-node__row" data-select="' + esc(node.id) + '">';
      html += '<span class="mk-node__icon">' + iconFor(node.type) + '</span>';
      html += '<span class="mk-node__name">' + esc(node.name || '(без имени)') + '</span>';
      html += '<span class="mk-node__kind">' + kindLabel(node.type) + '</span>';
      html += '</button>';
      html += '</div>';
      if (node.children && node.children.length) html += renderTree(node.children, depth + 1);
    });
    return html;
  }

  function render() {
    treeEl.innerHTML = renderTree(state.root, 0) || '<div class="maker__empty">Пусто. Добавьте подборку.</div>';
    renderEditor();
  }

  function renderEditor() {
    var info = selectedInfo();
    if (!info) {
      selKindEl.textContent = 'ничего не выбрано';
      editorEl.innerHTML = '<p class="maker__empty">Выберите элемент слева или добавьте новый.</p>';
      return;
    }
    var n = info.node;
    selKindEl.textContent = kindLabel(n.type);
    var html = '';
    html += '<label class="join-form__field"><span class="join-form__label">Название</span>';
    html += '<input class="join-form__input" id="mkName" type="text" maxlength="200" value="' + esc(n.name || '') + '"></label>';

    if (n.type === 'source') {
      html += '<label class="join-form__field"><span class="join-form__label">URL источника</span>';
      html += '<input class="join-form__input" id="mkUrl" type="url" maxlength="1000" placeholder="https://..." value="' + esc(n.url || '') + '"></label>';
      html += '<label class="join-form__field"><span class="join-form__label">Логотип (необязательно)</span>';
      html += '<input class="join-form__input" id="mkLogo" type="url" maxlength="1000" placeholder="https://..." value="' + esc(n.logo || '') + '"></label>';
      html += '<p class="join-form__hint">Поддерживаются прямые media/stream ссылки, YouTube/VK/Rutube/Telegram, а также ссылки на .m3u/.m3u8.</p>';
    } else {
      html += '<p class="join-form__hint">Имя будет использовано как название ' + (n.type === 'collection' ? 'подборки' : 'плейлиста/группы') + ' в итоговом M3U.</p>';
    }

    html += '<div class="maker__editor-actions">';
    html += '<button type="button" class="shelf__all maker__btn" id="mkUp">Вверх</button>';
    html += '<button type="button" class="shelf__all maker__btn" id="mkDown">Вниз</button>';
    if (n.type !== 'source') {
      var childType = n.type === 'collection' ? 'playlist' : 'source';
      var childLabel = n.type === 'collection' ? '+ Плейлист внутрь' : '+ Источник внутрь';
      html += '<button type="button" class="shelf__all maker__btn" id="mkAddChild" data-child="' + childType + '">' + childLabel + '</button>';
    }
    html += '<button type="button" class="shelf__all maker__btn maker__btn--danger" id="mkDelete">Удалить</button>';
    html += '</div>';
    editorEl.innerHTML = html;

    var nameInput = document.getElementById('mkName');
    nameInput.addEventListener('input', function () { n.name = nameInput.value; syncSelectedRow(); });
    if (n.type === 'source') {
      var urlInput = document.getElementById('mkUrl');
      var logoInput = document.getElementById('mkLogo');
      urlInput.addEventListener('input', function () { n.url = urlInput.value.trim(); });
      logoInput.addEventListener('input', function () { n.logo = logoInput.value.trim(); });
    }
    document.getElementById('mkDelete').addEventListener('click', function () { deleteSelected(); });
    document.getElementById('mkUp').addEventListener('click', function () { moveSelected(-1); });
    document.getElementById('mkDown').addEventListener('click', function () { moveSelected(1); });
    var addChild = document.getElementById('mkAddChild');
    if (addChild) addChild.addEventListener('click', function () { addNode(addChild.getAttribute('data-child'), n); });
  }

  function syncSelectedRow() {
    var info = selectedInfo();
    if (!info) return;
    var btn = treeEl.querySelector('[data-select="' + CSS.escape(info.node.id) + '"] .mk-node__name');
    if (btn) btn.textContent = info.node.name || '(без имени)';
  }

  function deleteSelected() {
    var info = selectedInfo();
    if (!info) return;
    info.list.splice(info.index, 1);
    state.selected = info.parent ? info.parent.id : (state.root[0] && state.root[0].id) || null;
    render();
  }

  function moveSelected(dir) {
    var info = selectedInfo();
    if (!info) return;
    var j = info.index + dir;
    if (j < 0 || j >= info.list.length) return;
    var tmp = info.list[info.index];
    info.list[info.index] = info.list[j];
    info.list[j] = tmp;
    render();
  }

  function makeNode(type) {
    return {
      id: nid(),
      type: type,
      name: type === 'collection' ? 'Новая подборка' : type === 'playlist' ? 'Новый плейлист' : 'Новый источник',
      url: type === 'source' ? '' : undefined,
      logo: type === 'source' ? '' : undefined,
      children: []
    };
  }

  function addNode(type, parentNode) {
    var node = makeNode(type);
    if (type === 'collection') {
      state.root.push(node);
      select(node.id);
      return;
    }
    var parent = parentNode || null;
    if (!parent) {
      var sel = selectedInfo();
      if (sel) {
        if (type === 'playlist') {
          parent = sel.node.type === 'collection' ? sel.node : (sel.parent && sel.parent.type === 'collection' ? sel.parent : null);
        } else if (type === 'source') {
          parent = sel.node.type === 'playlist' ? sel.node : (sel.parent && sel.parent.type === 'playlist' ? sel.parent : null);
        }
      }
    }
    if (!parent) {
      // create containers as needed
      if (type === 'playlist') {
        var c = makeNode('collection');
        state.root.push(c);
        c.children.push(node);
        select(node.id);
        return;
      }
      if (type === 'source') {
        var c2 = state.root[state.root.length - 1];
        if (!c2 || c2.type !== 'collection') { c2 = makeNode('collection'); state.root.push(c2); }
        var p2 = c2.children[c2.children.length - 1];
        if (!p2 || p2.type !== 'playlist') { p2 = makeNode('playlist'); c2.children.push(p2); }
        p2.children.push(node);
        select(node.id);
        return;
      }
    }
    if (type === 'playlist' && parent.type !== 'collection') { setStatus('Плейлист можно добавить только в подборку.', 'warn'); return; }
    if (type === 'source' && parent.type !== 'playlist') { setStatus('Источник можно добавить только в плейлист.', 'warn'); return; }
    parent.children.push(node);
    select(node.id);
  }

  function flatten() {
    var items = [];
    state.root.forEach(function (col) {
      if (col.type !== 'collection') return;
      (col.children || []).forEach(function (pl) {
        if (pl.type !== 'playlist') return;
        (pl.children || []).forEach(function (src) {
          if (src.type !== 'source' || !src.url) return;
          var group = (col.name || 'Подборка') + ' / ' + (pl.name || 'Плейлист');
          items.push({
            name: src.name || src.url,
            url: src.url,
            group: group,
            logo: src.logo || ''
          });
        });
      });
    });
    return items;
  }

  function buildM3U() {
    var items = flatten();
    if (!items.length) { setStatus('Добавь хотя бы один источник с URL.', 'err'); return; }
    var out = ['#EXTM3U'];
    items.forEach(function (it) {
      var attrs = ' group-title="' + escAttr(it.group) + '"';
      if (it.logo) attrs += ' tvg-logo="' + escAttr(it.logo) + '"';
      out.push('#EXTINF:-1' + attrs + ',' + (it.name || 'Без названия'));
      out.push(it.url);
    });
    output.value = out.join('\n') + '\n';
    setStatus('Готово: источников ' + items.length + '.', 'ok');
  }

  function download() {
    var text = output.value.trim();
    if (!text) return setStatus('Сначала собери плейлист.', 'warn');
    var name = ((state.root[0] && state.root[0].name) || 'playlist').replace(/[^\wа-яА-ЯёЁ.-]+/g, '-').replace(/^-+|-+$/g, '') || 'playlist';
    var blob = new Blob([text], { type: 'audio/x-mpegurl;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name + '.m3u';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  function copy() {
    var text = output.value.trim();
    if (!text) return setStatus('Сначала собери плейлист.', 'warn');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { setStatus('Скопировано.', 'ok'); }, function () { setStatus('Не удалось скопировать.', 'err'); });
    } else {
      output.removeAttribute('readonly');
      output.select();
      document.execCommand('copy');
      output.setAttribute('readonly', '');
      setStatus('Скопировано.', 'ok');
    }
  }

  function openOnSite() {
    var text = output.value.trim();
    if (!text) return setStatus('Сначала собери плейлист.', 'warn');
    try {
      sessionStorage.setItem('dev4rev.maker.m3u', text);
      window.location.href = './?playlist=maker';
    } catch (e) {
      setStatus('Не удалось передать плейлист на сайт. Скачай .m3u и открой вручную.', 'err');
    }
  }

  function importFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || '');
      var items = [];
      try {
        if (text.trim().charAt(0) === '{' || text.trim().charAt(0) === '[') items = window.dev4revParsePlaylistJson ? window.dev4revParsePlaylistJson(text) : [];
        else items = window.dev4revParseM3U ? window.dev4revParseM3U(text) : [];
      } catch (e) { items = []; }
      if (!items.length) { setStatus('Не удалось распознать файл.', 'err'); return; }
      var col = makeNode('collection');
      col.name = (file.name || 'Импорт').replace(/\.[^.]+$/, '') || 'Импорт';
      var groups = {};
      items.forEach(function (it) {
        var g = it.group || 'Импорт';
        if (!groups[g]) {
          var pl = makeNode('playlist');
          pl.name = g;
          pl.children = [];
          col.children.push(pl);
          groups[g] = pl;
        }
        var src = makeNode('source');
        src.name = it.name || it.url || 'Источник';
        src.url = it.url || '';
        src.logo = it.logo || '';
        groups[g].children.push(src);
      });
      state.root.push(col);
      state.selected = col.id;
      render();
      setStatus('Импортировано элементов: ' + items.length, 'ok');
    };
    reader.readAsText(file);
  }

  treeEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-select]');
    if (btn) select(btn.getAttribute('data-select'));
  });

  document.getElementById('mkAddCollection').addEventListener('click', function () { addNode('collection'); });
  document.getElementById('mkAddPlaylist').addEventListener('click', function () { addNode('playlist'); });
  document.getElementById('mkAddSource').addEventListener('click', function () { addNode('source'); });
  document.getElementById('mkClear').addEventListener('click', function () {
    state.root = []; state.selected = null; output.value=''; render(); setStatus('Очищено.', 'ok');
  });
  document.getElementById('plBuild').addEventListener('click', buildM3U);
  document.getElementById('plCopy').addEventListener('click', copy);
  document.getElementById('plDownload').addEventListener('click', download);
  document.getElementById('plOpen').addEventListener('click', openOnSite);
  var file = document.getElementById('mkFile');
  document.getElementById('mkImport').addEventListener('click', function () { file.click(); });
  file.addEventListener('change', function () { if (file.files && file.files[0]) importFile(file.files[0]); file.value=''; });

  render();
})();
