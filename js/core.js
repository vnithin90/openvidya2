/* Shared investigation runtime. No modules — works from file:// */
(function (g) {
  'use strict';

  var PREFIX = 'openvidya-grok.';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function load(key, blank) {
    try {
      var raw = sessionStorage.getItem(PREFIX + key);
      if (!raw) return blank();
      var o = JSON.parse(raw);
      var b = blank();
      for (var k in b) if (Object.prototype.hasOwnProperty.call(o, k)) b[k] = o[k];
      return b;
    } catch (e) {
      return blank();
    }
  }

  function save(key, state) {
    try { sessionStorage.setItem(PREFIX + key, JSON.stringify(state)); } catch (e) {}
  }

  function clear(key) {
    try { sessionStorage.removeItem(PREFIX + key); } catch (e) {}
  }

  function models() {
    try { return JSON.parse(sessionStorage.getItem(PREFIX + 'models') || '[]'); }
    catch (e) { return []; }
  }

  function earn(id) {
    try {
      var list = models();
      if (list.indexOf(id) < 0) {
        list.push(id);
        sessionStorage.setItem(PREFIX + 'models', JSON.stringify(list));
      }
    } catch (e) {}
  }

  function raw(key) {
    try { return sessionStorage.getItem(PREFIX + key); } catch (e) { return null; }
  }

  function exportRecord() {
    function parse(key) {
      try { return JSON.parse(raw(key) || 'null'); } catch (e) { return null; }
    }
    return {
      kind: 'openvidya-grok-record',
      v: 1,
      saved: new Date().toISOString(),
      models: models(),
      e1: parse('e1'),
      e2: parse('e2'),
      e3: parse('e3'),
      e4: parse('e4')
    };
  }

  function importRecord(obj) {
    if (!obj || obj.kind !== 'openvidya-grok-record') return false;
    if (obj.v != null && typeof obj.v !== 'number') return false;
    if (obj.models != null && Object.prototype.toString.call(obj.models) !== '[object Array]') return false;
    var keys = ['e1', 'e2', 'e3', 'e4'];
    for (var i = 0; i < keys.length; i++) {
      var row = obj[keys[i]];
      if (row != null && (typeof row !== 'object' || Object.prototype.toString.call(row) === '[object Array]')) return false;
    }
    try {
      if (obj.models) sessionStorage.setItem(PREFIX + 'models', JSON.stringify(obj.models));
      keys.forEach(function (k) {
        if (obj[k]) sessionStorage.setItem(PREFIX + k, JSON.stringify(obj[k]));
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  function downloadRecord() {
    var blob = new Blob([JSON.stringify(exportRecord(), null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'openvidya-my-record.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }

  function recordBar() {
    return '<div class="card quiet ui" id="record-bar">' +
      '<p style="margin:0 0 .55rem">Work in this tab is forgotten when you close it. Keep a copy if you will come back another day.</p>' +
      '<div class="actions">' +
        '<button type="button" class="btn" data-save-record>Keep a copy</button>' +
        '<label class="btn file-btn">Open a saved copy<input type="file" accept=".json,application/json" data-load-record></label>' +
      '</div></div>';
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-save-record]') : null;
    if (t) downloadRecord();
  });
  document.addEventListener('change', function (ev) {
    var inp = ev.target;
    if (!inp || !inp.getAttribute || !inp.hasAttribute('data-load-record')) return;
    var f = inp.files && inp.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        if (importRecord(JSON.parse(reader.result))) location.reload();
        else window.alert('That file is not an OpenVidya student record.');
      } catch (e) {
        window.alert('Could not read that file.');
      }
    };
    reader.readAsText(f);
  });

  function rail(names, currentIndex) {
    var out = '<div id="ov-live" class="sr-only ui" aria-live="polite"></div>';
    out += '<ul class="rail ui" aria-label="Where you are in the investigation">';
    for (var i = 0; i < names.length; i++) {
      var cls = i < currentIndex ? 'done' : i === currentIndex ? 'now' : '';
      out += '<li class="' + cls + '">' + esc(names[i]) + '</li>';
    }
    return out + '</ul>';
  }

  function whyOk(s) {
    return String(s || '').trim().length >= 4;
  }

  function whyHint() {
    return '<p class="small muted">Why? One sentence. You will see this again, in your own words, after you look.</p>';
  }

  function quoteWhy(label, text) {
    if (!String(text || '').trim()) return '';
    return '<div class="card quiet"><p class="small muted" style="margin:0 0 .3rem">' + esc(label) + '</p>' +
      '<p style="margin:0"><em>“' + esc(text) + '”</em></p></div>';
  }

  function lookAround() {
    return '<p class="small muted">Before you go on: look around. How many people near you said something different?</p>';
  }

  function btnBack(steps, step) {
    var i = steps.indexOf(step);
    if (i <= 0) return '';
    return btnGo(steps[i - 1], 'Back', true, 'ghost');
  }

  function choices(name, items, current, locked) {
    var out = '<div class="choices ui" role="radiogroup">';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var on = current === it.id;
      out += '<button class="choice" type="button" role="radio" aria-checked="' + (on ? 'true' : 'false') + '"' +
        (locked ? ' disabled' : '') +
        ' data-pick="' + name + '" data-val="' + esc(it.id) + '">' +
        '<span class="mark" aria-hidden="true"></span><span>' + it.label + '</span></button>';
    }
    return out + '</div>';
  }

  function lockedBox(label, value, note) {
    return '<div class="locked ui"><span class="lbl">' + esc(label) + '</span>' +
      '<span class="val">' + esc(value) + '</span>' +
      (note ? '<div class="note">' + esc(note) + '</div>' : '') + '</div>';
  }

  function contrast(pred, obs, predLabel, obsLabel) {
    var mismatch = pred !== obs;
    return '<div class="contrast ui">' +
      '<div class="side"><span class="lbl">You predicted</span><span class="val">' + esc(predLabel) + '</span></div>' +
      '<div class="vs">and then</div>' +
      '<div class="side"><span class="lbl">You recorded</span><span class="val">' + esc(obsLabel) + '</span></div>' +
      '</div>' +
      '<div class="verdict ' + (mismatch ? 'mismatch' : '') + '">' +
        (mismatch
          ? 'That is not what you expected. <strong>We will need to explain the difference.</strong>'
          : 'That matches what you expected. One match is not enough to stop. Keep going.') +
      '</div>';
  }

  function actions(html) { return '<div class="actions ui">' + html + '</div>'; }

  function btnGo(step, label, enabled, extraClass) {
    return '<button class="btn ' + (extraClass || 'primary') + '" data-go="' + step + '"' +
      (enabled === false ? ' disabled' : '') + '>' + label + '</button>';
  }

  function btnLock(field, label, enabled) {
    return '<button class="btn primary" data-lock="' + field + '"' +
      (enabled === false ? ' disabled' : '') + '>' + label + '</button>';
  }

  var lastFocus = null;

  function afterRender() {
    var live = document.getElementById('ov-live');
    if (live) {
      var card = document.querySelector('.verdict, .card.accent, .card.warn');
      live.textContent = card ? String(card.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 280) : '';
    }
    if (!lastFocus) return;
    var el = document.querySelector(lastFocus);
    if (el && !el.disabled && el.focus) {
      try { el.focus(); } catch (e) {}
    }
  }

  function bind(root, api) {
    root.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('[data-go],[data-pick],[data-lock],[data-restart],[data-mode]') : null;
      if (!t) return;
      if (t.hasAttribute('data-restart')) { api.restart(); return; }
      if (t.hasAttribute('data-go')) {
        lastFocus = null;
        api.go(t.getAttribute('data-go'));
        return;
      }
      if (t.hasAttribute('data-pick')) {
        lastFocus = '[data-pick="' + t.getAttribute('data-pick') + '"][data-val="' + t.getAttribute('data-val') + '"]';
        api.pick(t.getAttribute('data-pick'), t.getAttribute('data-val'));
        return;
      }
      if (t.hasAttribute('data-lock')) {
        lastFocus = '[data-lock="' + t.getAttribute('data-lock') + '"]';
        api.lock(t.getAttribute('data-lock'));
        return;
      }
      if (t.hasAttribute('data-mode')) {
        lastFocus = '[data-mode="' + t.getAttribute('data-mode') + '"]';
        api.mode(t.getAttribute('data-mode'));
        return;
      }
    });
    root.addEventListener('input', function (ev) {
      var f = ev.target.getAttribute && ev.target.getAttribute('data-field');
      if (f && api.field) api.field(f, ev.target.value);
    });
  }

  g.OV = {
    esc: esc,
    load: load,
    save: save,
    clear: clear,
    models: models,
    earn: earn,
    exportRecord: exportRecord,
    importRecord: importRecord,
    downloadRecord: downloadRecord,
    recordBar: recordBar,
    rail: rail,
    choices: choices,
    lockedBox: lockedBox,
    contrast: contrast,
    actions: actions,
    btnGo: btnGo,
    btnLock: btnLock,
    btnBack: btnBack,
    whyOk: whyOk,
    whyHint: whyHint,
    quoteWhy: quoteWhy,
    lookAround: lookAround,
    afterRender: afterRender,
    bind: bind
  };
})(window);
