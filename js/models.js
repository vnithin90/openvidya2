/* Models you built in this tab. */
(function () {
  'use strict';
  var O = window.OV;
  var have = O.models();

  var CARDS = [
    {
      id: 'charge',
      title: 'Charge',
      from: 'E1',
      href: 'learn/e1.html',
      line: 'There are two kinds of charge. A simple model is that rubbing moves charge rather than making it. Same kinds push apart. Different kinds pull together. Neutral means balanced, not empty.',
      yes: ['There are two kinds', 'A model: charge is moved, not made', 'Same kinds push apart; different kinds pull together', 'Neutral is balanced, not empty'],
      no: ['What carries the charge', 'Whether it comes in tiniest possible bits', 'Why a balloon nobody rubbed gets pulled in']
    },
    {
      id: 'polarisation',
      title: 'Charge inside a neutral object',
      from: 'After E1',
      href: 'learn/e4.html',
      line: 'A rubbed comb — or the packet balloon from E1 — can pull something nobody rubbed. Both kinds stay in the paper and shift a little. The same bits still come closer to a second comb that pulls toward the first.',
      yes: ['Neutral paper can be pulled', 'The same bits still come closer to the second comb', 'The leftover is not the whole story', 'Both kinds stay inside the paper'],
      no: ['What carries the charge', 'Why charge can shift inside paper', 'How far it shifts', 'A measured field gradient']
    },
    {
      id: 'force',
      title: 'Force between charges',
      from: 'E2',
      href: 'learn/e2.html',
      line: 'The push depends on both charges. It gets weaker with distance faster than “twice as far, half the push.” Each ball feels a push of the same size. This bench does not settle the exact power of r.',
      yes: ['Depends on both charges', 'Each ball feels the same size of push', 'Gets weaker faster than 1/r', 'Where this hanging pair stops being trustworthy'],
      no: ['The exact power of r', 'The missing number in front', 'That a touch splits charge equally', 'How the push crosses empty space']
    },
    {
      id: 'field',
      title: 'Electric field',
      from: 'E3',
      href: 'learn/e3.html',
      line: 'A still map cannot tell you if an empty spot can already push. Physics still writes a rule for each place, called the electric field. Today’s arrows did not force that name.',
      yes: ['The question exists', 'A still map cannot decide the two stories', 'Movement and timing would', '“I cannot tell” can be a conclusion'],
      no: ['That the field is “real stuff”', 'That your map was measured', 'How the field falls with distance', 'Whether the delay is real']
    }
  ];

  var root = document.getElementById('models');
  if (!root) return;

  var cards;
  if (!have.length) {
    cards = '<div class="card quiet"><p style="margin:0">Nothing built in this tab yet. <a href="learn/e1.html">Start with E1</a>.</p></div>';
  } else {
    cards = CARDS.map(function (c) {
      var open = have.indexOf(c.id) >= 0;
      if (!open) {
        return '<article class="card locked-model"><p class="kicker">' + c.from + '</p><h2>' + c.title + '</h2>' +
          '<p class="muted">Not built in this tab yet. Finish <a href="' + c.href + '">' + c.from + '</a>.</p></article>';
      }
      return '<article class="card earned"><p class="kicker">Built from ' + c.from + '</p><h2>' + c.title + '</h2>' +
        '<p>' + c.line + '</p>' +
        '<div class="ledger"><div><h3>You can now say</h3><ul class="yes">' +
          c.yes.map(function (x) { return '<li>' + x + '</li>'; }).join('') +
        '</ul></div><div><h3>You still cannot say</h3><ul class="no">' +
          c.no.map(function (x) { return '<li>' + x + '</li>'; }).join('') +
        '</ul></div></div>' +
        '<p><a class="btn" href="' + c.href + '">Reopen ' + c.from + '</a></p></article>';
    }).join('');
  }

  root.innerHTML = cards + O.recordBar();
})();
