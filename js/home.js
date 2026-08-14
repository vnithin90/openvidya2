/* Home trail — progress from this tab only. */
(function () {
  'use strict';
  var O = window.OV;

  function status(key) {
    try {
      var raw = sessionStorage.getItem('openvidya-grok.' + key);
      if (!raw) return 'new';
      var o = JSON.parse(raw);
      if (o.step === 'ledger') return 'done';
      if (o.step && o.step !== 'entry') return 'mid';
      return 'new';
    } catch (e) {
      return 'new';
    }
  }

  var label = { new: '', mid: 'in progress', done: 'finished' };

  ['e1', 'e2', 'e3', 'e4'].forEach(function (id) {
    var el = document.getElementById('card-' + id);
    if (!el) return;
    var st = status(id);
    if (st === 'done') el.classList.add('done');
    if (st !== 'new') el.classList.remove('soft');
    if (id === 'e2' && status('e1') === 'done') el.classList.remove('soft');
    if (id === 'e3' && status('e2') === 'done') el.classList.remove('soft');
    if (id === 'e4' && (status('e1') === 'done' || status('e3') === 'done')) el.classList.remove('soft');
    var go = el.querySelector('.go');
    if (go && st === 'mid') go.textContent = 'Continue ' + id.toUpperCase() + ' →';
    if (go && st === 'done') go.textContent = 'Open ' + id.toUpperCase() + ' again →';
    var kick = el.querySelector('.kicker');
    if (kick && label[st]) {
      var tag = document.createElement('span');
      tag.className = 'st';
      tag.textContent = ' ' + label[st];
      kick.appendChild(document.createTextNode(' '));
      kick.appendChild(tag);
    }
  });

  var TITLES = { charge: 'Charge', force: 'Force between charges', field: 'Electric field', polarisation: 'Charge inside a neutral object' };
  var ORDER = ['charge', 'force', 'field', 'polarisation'];
  var earned = O.models();
  if (earned.length) {
    var trail = document.getElementById('trail');
    if (trail) {
      var names = ORDER.filter(function (id) { return earned.indexOf(id) >= 0; })
        .map(function (id) { return TITLES[id] || id; });
      var p = document.createElement('p');
      p.className = 'small muted';
      p.innerHTML = 'Models in this tab: <a href="models.html">' + names.join(', ') + '</a>.';
      trail.parentNode.insertBefore(p, trail.nextSibling);
    }
  }
})();
