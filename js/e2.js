/* E2 — What decides how hard two charges push? */
(function () {
  'use strict';
  var O = window.OV;
  var F = O.figures;

  var STEPS = [
    'entry', 'encounter',
    'predict1', 'predict2', 'predict3',
    'conduction', 'sharing', 'method',
    'observe', 'compare', 'judge1', 'judge2',
    'model', 'recall', 'ledger'
  ];
  var PHASE = {
    entry: 0, encounter: 0,
    predict1: 1, predict2: 1, predict3: 1,
    conduction: 2, sharing: 2, method: 2, observe: 2,
    compare: 3, judge1: 3, judge2: 3,
    model: 4, recall: 4, ledger: 4
  };
  var PHASE_NAMES = ['Question', 'Predict', 'Observe', 'Judge', 'Model'];

  var THREAD_MM = 300;

  function predRatioSmall(n, k) { return Math.pow(0.5, 2 * k / (n + 1)); }

  function tanOfGap(r, L) {
    var s = r / (2 * L);
    if (s >= 0.999) s = 0.999;
    if (s <= 0) return 0;
    return s / Math.sqrt(1 - s * s);
  }

  function lhsGap(r, n, L) {
    return Math.pow(r, n) * tanOfGap(r, L);
  }

  /* Exact hanging-pair map: A/r^n = mg tanθ, r = 2 L sinθ.
     Default L = 300 mm (the 30 cm threads on the kit card). */
  function predRatio(n, k, r0, L) {
    r0 = r0 == null ? 200 : r0;
    L = L == null ? THREAD_MM : L;
    if (!(r0 > 0) || !(L > 0)) return predRatioSmall(n, k);
    var target = lhsGap(r0, n, L) / Math.pow(4, k);
    var lo = 1;
    var hi = r0;
    var i;
    for (i = 0; i < 60; i++) {
      var mid = (lo + hi) / 2;
      if (lhsGap(mid, n, L) > target) hi = mid;
      else lo = mid;
    }
    return ((lo + hi) / 2) / r0;
  }

  function pred(n, k) {
    return predRatio(n, k, num(S.r0) || 200, THREAD_MM);
  }

  function paperEstimateHtml(k) {
    var productWord = { 1: 'a quarter', 2: 'a sixteenth', 3: 'one sixty-fourth' }[k] || 'a small fraction';
    var r2 = Math.pow(0.25, k / 3);
    var r3 = Math.pow(0.25, k / 4);
    function about(x) {
      if (Math.abs(x - 0.25) < 0.03) return 'a quarter';
      if (Math.abs(x - 0.40) < 0.04) return 'about two-fifths';
      if (Math.abs(x - 0.50) < 0.03) return 'a half';
      if (Math.abs(x - 0.63) < 0.04) return 'about three-fifths';
      if (Math.abs(x - 0.71) < 0.04) return 'about seven-tenths';
      return 'about ' + x.toFixed(2);
    }
    return '<div class="card quiet">' +
      '<p style="margin-top:0"><strong>A chain you can do on paper.</strong></p>' +
      '<p>Each round halves the charge on both balls, so the product drops to a quarter.</p>' +
      '<p>' + (k === 1 ? 'One round' : k + ' rounds') + ': the product is ' + productWord + '.</p>' +
      '<p>The balls hang where the push balances the threads. A smaller push means a smaller gap — the gap itself is part of the balance.</p>' +
      '<p>If the sideways pull of the thread grows with the gap, then product / r² tracks like r³. After ' + k + ' round' + (k > 1 ? 's' : '') +
        ', 1/r² says the gap falls to ' + about(r2) + ' of the start (about ' + r2.toFixed(2) + ').</p>' +
      '<p>If the push went as 1/r³, r⁴ tracks the product, and the gap falls only to ' + about(r3) +
        ' (about ' + r3.toFixed(2) + ').</p>' +
      '<p style="margin-bottom:0">The table below does this more carefully, because the threads are not a small-angle idea. It is a refinement of that chain, not a verdict from a black box.</p>' +
      '</div>';
  }

  var P1L = { half: 'Half as strong', quarter: 'A quarter as strong', eighth: 'An eighth as strong', same: 'No change' };
  var P2L = { big: 'The larger charge pushes harder', small: 'The smaller charge pushes harder', equal: 'They push equally' };
  var P3L = { same: 'Unchanged', twice: 'Twice as strong', four: 'Four times as strong', other: 'Something else' };

  function blank() {
    return {
      step: 'entry',
      mode: null,
      p1: null, p1why: '', p1locked: false,
      p2: null, p2why: '', p2locked: false,
      p3: null, p3why: '', p3locked: false,
      share: null, sharelocked: false,
      r0: '', r1: '', r2: '', r3: '',
      j1: null, j1locked: false, j1Nudge: false, j1First: null,
      j2: null, j2locked: false,
      recall1: null, r1locked: false,
      recall3: null, r3locked: false
    };
  }

  var S = O.load('e2', blank);
  function persist() { O.save('e2', S); }
  function go(step) { S.step = step; persist(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function pick(field, val) {
    if (field === 'p1' && S.p1locked) return;
    if (field === 'p2' && S.p2locked) return;
    if (field === 'p3' && S.p3locked) return;
    if (field === 'share' && S.sharelocked) return;
    if (field === 'j1' && S.j1locked) return;
    if (field === 'j2' && S.j2locked) return;
    if (field === 'recall1' && S.r1locked) return;
    if (field === 'recall3' && S.r3locked) return;
    S[field] = val;
    persist(); render();
  }
  function lock(field) {
    var map = { p1: 'p1locked', p2: 'p2locked', p3: 'p3locked', share: 'sharelocked', j1: 'j1locked', j2: 'j2locked', recall1: 'r1locked', recall3: 'r3locked' };
    if (field === 'p1' && !(S.p1 && O.whyOk(S.p1why))) return;
    if (field === 'p2' && !(S.p2 && O.whyOk(S.p2why))) return;
    if (field === 'p3' && !(S.p3 && O.whyOk(S.p3why))) return;
    if (field === 'j1' && S.j1) {
      if (!S.j1Nudge && S.j1 === 'A') {
        S.j1First = 'A';
        S.j1Nudge = true;
        S.j1 = null;
        persist();
        render();
        return;
      }
    }
    if (S[field] && map[field]) S[map[field]] = true;
    persist(); render();
  }
  function field(name, value) {
    S[name] = value;
    persist();
    var go = document.querySelector('[data-go="compare"]');
    if (go) go.disabled = !(num(S.r0) && kUsed() >= 1);
    ['p1', 'p2', 'p3'].forEach(function (id) {
      var el = document.querySelector('[data-lock="' + id + '"]');
      if (el) el.disabled = !(S[id] && O.whyOk(S[id + 'why']));
    });
  }
  function mode(m) { S.mode = m; persist(); render(); }
  function restart() {
    if (confirm('Start E2 again? Locked predictions will be cleared.')) {
      O.clear('e2'); S = blank(); persist(); render(); window.scrollTo({ top: 0 });
    }
  }
  function num(s) { var n = parseFloat(s); return isFinite(n) && n > 0 ? n : null; }
  function kUsed() {
    if (num(S.r3) && num(S.r0)) return 3;
    if (num(S.r2) && num(S.r0)) return 2;
    if (num(S.r1) && num(S.r0)) return 1;
    return 0;
  }
  function measuredRatio() {
    var k = kUsed();
    if (k < 1) return null;
    var end = [null, S.r1, S.r2, S.r3][k];
    return num(end) / num(S.r0);
  }

  function loadExample() {
    /* Messy inverse-square-ish numbers, labelled as example — not a measurement. */
    S.r0 = '200'; S.r1 = '128'; S.r2 = '82'; S.r3 = '52';
    persist(); render();
  }

  var SCREEN = {};

  SCREEN.entry = function () {
    return '<p class="kicker">Investigation E2 · Electricity</p>' +
      '<h1>What decides how hard two charges push?</h1>' +
      '<p class="lead">E1 showed that charges push and pull. This asks what decides how hard. You may finish by saying your numbers cannot decide that. That can be a real answer.</p>' +
      (O.models().indexOf('charge') < 0
        ? '<div class="card quiet"><p style="margin:0">Best after E1. This uses two kinds of charge, moved not made. <a href="e1.html">Start with E1</a> if those words have not come from the balloons yet. You can continue anyway.</p></div>'
        : '') +
      (O.models().indexOf('polarisation') < 0
        ? '<div class="card quiet"><p style="margin:0">If you have not yet asked why an unrubbed balloon comes in, <a href="e4.html">do that first</a>. Same kit world as E1. You can continue anyway.</p></div>'
        : '') +
      '<p>How will you work today?</p>' +
      '<div class="mode-pick">' +
        '<button class="choice' + (S.mode === 'bench' ? '" aria-pressed="true"' : '" aria-pressed="false"') + ' type="button" data-mode="bench"><span class="mark"></span><span><strong>I have the bench.</strong> I will measure real gaps.</span></button>' +
        '<button class="choice' + (S.mode === 'follow' ? '" aria-pressed="true"' : '" aria-pressed="false"') + ' type="button" data-mode="follow"><span class="mark"></span><span><strong>I will judge numbers that were worked out, not measured.</strong> They are marked as not a measurement.</span></button>' +
      '</div>' +
      (S.mode === 'bench'
        ? '<div class="card quiet"><h3 style="margin-top:0">If you have the kit</h3>' +
          '<p>Eight matched metal-coated balls about 20 mm across (two to hang, six spare), two 30 cm threads from one point, a millimetre ruler, a plastic rod and wool. Use a dry day. Keep the starting gap no more than about two-thirds of the thread — about 20 cm on 30 cm threads.</p>' +
          '<p style="margin-bottom:0"><strong>Nobody here has built this apparatus yet.</strong> If you build it, the useful notes are how long the balls take to stop swinging, and how fast the charge leaks while you wait. If those two times overlap, the experiment cannot be done as written.</p></div>'
        : S.mode === 'follow'
          ? '<div class="card warn"><p style="margin:0"><strong>Nobody here has built this apparatus yet.</strong> The later numbers were worked out from a formula. They are not from a class that already ran this. They are not your measurement. Your job is to test whether those numbers can support a claim.</p></div>'
          : '<p class="small muted">This page cannot move the balls for you. If you invent the millimetres, the last judgment is pretend.</p>') +
      O.actions(O.btnGo('encounter', 'Begin', !!S.mode));
  };

  SCREEN.encounter = function () {
    return '<p class="kicker">The question</p>' +
      '<h2>Two charged balls, hanging apart.</h2>' +
      F.hangingPair(0.7) +
      '<p>They stop somewhere. Not touching. Not flying off. If you set it up the same way, they stop at the same gap.</p>' +
      '<p><strong>That gap is something you measure.</strong> A bigger push holds them further apart. You never have to feel the force with your hand.</p>' +
      F.balanceScene() +
      '<p class="small muted">The ball hangs where the sideways push is balanced by the weight and the thread. A bigger push means it hangs further out. That is why a ruler reading can stand in for a force you cannot feel.</p>' +
      '<div class="card accent"><p style="margin:0 0 .5rem"><strong>You do not choose how far apart they sit.</strong> Charge, weight and thread decide that. You only read the gap with a ruler.</p>' +
        '<p style="margin:0"><strong>Do not pick the balls up with your fingers.</strong> Your hand would take the charge away. Everything has to be done without touching a charged ball.</p></div>' +
      O.actions(O.btnGo('entry', 'Back', true, 'ghost') + O.btnGo('predict1', 'Make my predictions'));
  };

  SCREEN.predict1 = function () {
    var body = '<p class="kicker">Prediction 1 of 3 · <span class="ptag">reasoning — you will not hold them apart</span></p>' +
      '<h2>If the two were twice as far apart, how hard would they push?</h2>' +
      F.e2TwiceFar() +
      '<p>Same charges. Just further away. You will not do this by holding the balls apart. Touching them would take the charge away. The push is too small to feel. You will come back to this another way.</p>' +
      O.choices('p1', [
        { id: 'half', label: P1L.half },
        { id: 'quarter', label: P1L.quarter },
        { id: 'eighth', label: P1L.eighth },
        { id: 'same', label: P1L.same }
      ], S.p1, S.p1locked) +
      O.whyHint() +
      '<textarea data-field="p1why"' + (S.p1locked ? ' disabled' : '') + ' placeholder="Because…">' + O.esc(S.p1why) + '</textarea>';
    if (S.p1locked) {
      body += O.lockedBox('Locked prediction', P1L[S.p1]);
      body += O.lookAround();
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('predict2', 'Next prediction'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('p1', 'Commit this prediction', !!(S.p1 && O.whyOk(S.p1why))));
    return body;
  };

  SCREEN.predict2 = function () {
    var body = '<p class="kicker">Prediction 2 of 3 · <span class="ptag">you will test this, later</span></p>' +
      '<h2>One ball carries far more charge than the other.</h2>' +
      F.e2Unequal({ arrows: false }) +
      '<p>Same size. Same weight. <strong>Which one pushes harder on the other?</strong></p>' +
      O.choices('p2', [
        { id: 'big', label: P2L.big },
        { id: 'small', label: P2L.small },
        { id: 'equal', label: P2L.equal }
      ], S.p2, S.p2locked) +
      O.whyHint() +
      '<textarea data-field="p2why"' + (S.p2locked ? ' disabled' : '') + ' placeholder="Because…">' + O.esc(S.p2why) + '</textarea>';
    if (S.p2locked) {
      body += O.lockedBox('Locked prediction', P2L[S.p2]);
      body += O.lookAround();
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('predict3', 'Next prediction'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('p2', 'Commit this prediction', !!(S.p2 && O.whyOk(S.p2why))));
    return body;
  };

  SCREEN.predict3 = function () {
    var body = '<p class="kicker">Prediction 3 of 3 · <span class="ptag">the bench cannot do this at all</span></p>' +
      '<h2>Double the charge on <em>both</em> balls, and imagine the gap stays fixed.</h2>' +
      F.e2DoubleBoth() +
      '<p>What happens to the push?</p>' +
      O.choices('p3', [
        { id: 'same', label: P3L.same },
        { id: 'twice', label: P3L.twice },
        { id: 'four', label: P3L.four },
        { id: 'other', label: P3L.other }
      ], S.p3, S.p3locked) +
      O.whyHint() +
      '<textarea data-field="p3why"' + (S.p3locked ? ' disabled' : '') + ' placeholder="Because…">' + O.esc(S.p3why) + '</textarea>' +
      '<div class="card quiet"><p style="margin:0">If you change the charge, the balls move. You cannot keep the gap the same. The only tool you will have is touching identical balls. That shares charge. It never doubles it. We will come back to this by thinking, not by pretending you measured it.</p></div>';
    if (S.p3locked) {
      body += O.lockedBox('Locked prediction', P3L[S.p3]);
      body += O.lookAround();
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('conduction', 'To the method'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('p3', 'Commit this prediction', !!(S.p3 && O.whyOk(S.p3why))));
    return body;
  };

  SCREEN.conduction = function () {
    return '<p class="kicker">Before you can measure</p>' +
      '<h2>Does charge stay where you put it?</h2>' +
      '<p>In E1 you rubbed a balloon in one place and the whole balloon still worked. Metal is not like that. You will use that difference to change the charge in a known way.</p>' +
      F.conductionScene() +
      '<div class="card accent"><p style="margin:0"><strong>Touch a charged metal ball once, anywhere, and it loses its charge.</strong> The hanging pair falls back together. Touch one patch of a rubbed balloon and the rest still pulls. In metal, charge can move. On rubber it stays put.</p></div>' +
      O.actions(O.btnGo('predict3', 'Back', true, 'ghost') + O.btnGo('sharing', 'Two identical balls touch'));
  };

  SCREEN.sharing = function () {
    var body = '<p class="kicker">Your only tool</p>' +
      '<h2>Two identical metal balls touch. Then what?</h2>' +
      '<p>One is charged. The other is the same size, metal and weight. You have already touched the second one, so it is not charged. They touch, then separate. <strong>How much does each have afterwards?</strong></p>' +
      F.shareScene() +
      O.choices('share', [
        { id: 'all', label: 'The first one keeps it all' },
        { id: 'half', label: 'Half each' },
        { id: 'most', label: 'Most stays on the first' },
        { id: 'depends', label: 'It depends how long they touch' }
      ], S.share, S.sharelocked);
    if (S.sharelocked) {
      body += '<div class="card accent"><p style="margin-top:0"><strong>Half each.</strong> If the two balls are the same, there is no reason one should keep more than the other.</p>' +
        '<p style="margin-bottom:0">That is your tool. You cannot move the hanging balls apart by hand. You can cut the charge on one of them in half by touching it with a clean identical spare.</p></div>' +
        '<div class="card warn"><p style="margin:0"><strong>We are not measuring the half-and-half split today.</strong> We are taking it because the balls are the same. E1 used rubber balloons, where charge stays put. Metal is different. We are telling you that we are assuming this.</p></div>' +
        O.actions(O.btnGo('method', 'How to run a round'));
    } else body += O.actions(O.btnLock('share', 'Commit', !!S.share));
    return body;
  };

  SCREEN.method = function () {
    return '<p class="kicker">The method</p>' +
      '<h2>Charge them together. Then change the charge, not the gap.</h2>' +

      '<h3>1. Put charge on both at once</h3>' +
      F.chargingScene() +
      '<p>Rub a plastic rod on wool or dry hair. Stroke it across the two hanging balls <strong>while they still touch</strong>. Uncharged, they hang together. They share the charge, then push apart. That share stays.</p>' +

      '<h3>2. Each round, cut both charges in half</h3>' +
      F.methodScene() +
      '<p>Touch <strong>each</strong> hanging ball with its own uncharged spare. Both are halved. A used spare is now charged. Touch it with your hand to reset it, or take a fresh spare.</p>' +

      '<h3>3. Check that a spare is really uncharged</h3>' +
      '<div class="card warn"><p style="margin-top:0"><strong>Hold it on the line joining the two balls</strong>, outside the pair, about 5 cm from the nearer one. Watch the gap. Take it away. If the gap changed by more than about 2 mm while it was there, that spare is not clean enough.</p>' +
        '<div class="fig-pair">' + F.nullTestScene(false) + F.nullTestScene(true) + '</div>' +
        '<p style="margin-bottom:0">The left picture is the test. The right picture is the mistake. Held below the pair, the gap may not change even when the spare still has charge. Then every spare looks clean.</p></div>' +

      '<h3>4. You decide when to stop</h3>' +
      '<p>Each round brings the hanging balls closer. More rounds make the three possible rules look more different. They also let charge leak, and the gap gets small, so a millimetre of ruler error matters more.</p>' +
      '<p class="small muted">You will never know how much charge you put on. You do not need to. Compare the later gap with the starting gap. Rub harder and both numbers grow. The ratio is still the question.</p>' +
      O.actions(O.btnGo('sharing', 'Back', true, 'ghost') + O.btnGo('observe', 'Record the gaps'));
  };

  SCREEN.observe = function () {
    var body = '<p class="kicker">Observation</p>' +
      '<h2>Measure, halve, measure again.</h2>' +
      F.sequenceScene() +
      '<p class="small muted">Each round brings them closer. How much closer is what you are about to write down. The picture does not tell you the numbers.</p>';
    if (S.mode === 'follow') {
      S.r0 = '200'; S.r1 = '128'; S.r2 = '82'; S.r3 = '52';
      persist();
      body += '<div class="card warn"><p style="margin:0"><strong>Supplied numbers — not your measurement.</strong> They were worked out from a formula. They are not from a class that already ran this. Do not treat them as a result you obtained. Your job is to judge what they can support.</p></div>';
      body += '<table class="results"><thead><tr><th>Round</th><th>Gap</th></tr></thead><tbody>' +
        '<tr><td>Starting gap</td><td>200 mm</td></tr>' +
        '<tr><td>After 1 round</td><td>128 mm</td></tr>' +
        '<tr><td>After 2 rounds</td><td>82 mm</td></tr>' +
        '<tr><td>After 3 rounds</td><td>52 mm</td></tr>' +
        '</tbody></table>';
    } else {
      body += '<div class="card quiet"><p style="margin:0"><strong>Reading the gap.</strong> Ruler <em>behind</em> the balls, never touching. Centre to centre, straight on. Wait until swinging stops — then read quickly. Charge leaks while you stand there.</p></div>';
      var rows = [
        ['r0', 'Starting gap', 'before any halving'],
        ['r1', 'After 1 round', 'both balls halved once'],
        ['r2', 'After 2 rounds', 'stop if it is getting hard to read'],
        ['r3', 'After 3 rounds', 'only if the reading is still trustworthy']
      ];
      body += '<div class="datasheet">';
      for (var i = 0; i < rows.length; i++) {
        body += '<div class="datarow"><label>' + rows[i][1] + '</label>' +
          '<input type="number" inputmode="decimal" min="1" step="0.5" data-field="' + rows[i][0] + '" value="' + O.esc(S[rows[i][0]]) + '" placeholder="mm">' +
          '<span class="unit">mm</span><span class="hint">' + rows[i][2] + '</span></div>';
      }
      body += '</div>';
    }
    var k = kUsed();
    if (num(S.r0) && k >= 1) body += '<p class="small muted">Recorded: ' + (k + 1) + ' gaps, ' + k + ' halving' + (k > 1 ? 's' : '') + '.</p>';
    body += O.actions(O.btnGo('method', 'Back', true, 'ghost') + O.btnGo('compare', 'See what the ratio says', !!(num(S.r0) && k >= 1)));
    return body;
  };

  SCREEN.compare = function () {
    var k = kUsed();
    if (k < 1) return '<h2>No measurements yet.</h2>' + O.actions(O.btnGo('observe', 'Go back'));
    var m = measuredRatio();
    var ticks = [1, 2, 3].map(function (n) {
      return '<tr><td>If the push got weaker as 1/r' + (n === 1 ? '' : '<sup>' + n + '</sup>') + '</td><td>' + pred(n, k).toFixed(3) + '</td></tr>';
    }).join('');
    return '<p class="kicker">Comparison</p>' +
      '<h2>Your ' + k + ' halving' + (k > 1 ? 's' : '') + ', against three possible rules.</h2>' +
      (S.mode === 'follow' ? '<p class="small muted">Using the supplied numbers — not a bench result. Not your measurement.</p>' : '') +
      paperEstimateHtml(k) +
      O.quoteWhy('You said, before any numbers:', S.p1why) +
      '<table class="results"><tbody>' +
        '<tr><td>Starting gap</td><td>' + num(S.r0).toFixed(1) + ' mm</td></tr>' +
        '<tr><td>After ' + k + ' round' + (k > 1 ? 's' : '') + '</td><td>' + num([, S.r1, S.r2, S.r3][k]).toFixed(1) + ' mm</td></tr>' +
        '<tr><td>Ratio</td><td><strong>' + m.toFixed(3) + '</strong></td></tr>' +
      '</tbody></table>' +
      '<table class="results"><thead><tr><th>If this rule</th><th>Predicted ratio</th></tr></thead><tbody>' + ticks + '</tbody></table>' +
      F.lawChart([
        { name: '1/r', v: pred(1, k) },
        { name: '1/r²', v: pred(2, k) },
        { name: '1/r³', v: pred(3, k) }
      ], m) +
      '<p>Those three predicted numbers use the hanging-pair geometry: the push balances the weight at an angle, with 30 cm threads. Not the small-angle shortcut. Your number came from the ruler' + (S.mode === 'follow' ? ' (in the example)' : '') + '.</p>' +
      '<div class="then-now" style="grid-template-columns:1fr">' +
        [['Your ratio', m], ['If 1/r', pred(1, k)], ['If 1/r²', pred(2, k)], ['If 1/r³', pred(3, k)]].map(function (row) {
          return '<div><span class="lab">' + row[0] + '</span><strong>' + row[1].toFixed(3) + '</strong>' +
            '<div class="bar" aria-hidden="true"><i style="width:' + Math.min(100, row[1] * 100).toFixed(1) + '%"></i></div></div>';
        }).join('') +
      '</div>' +
      O.actions(O.btnGo('observe', 'Back', true, 'ghost') + O.btnGo('judge1', 'Now judge it'));
  };

  SCREEN.judge1 = function () {
    var k = Math.max(1, kUsed());
    var r0 = num(S.r0);
    var pred2mm = r0 ? pred(2, k) * r0 : null;
    var pred3mm = r0 ? pred(3, k) * r0 : null;
    var gapWords = (pred2mm && pred3mm)
      ? ('about ' + Math.abs(pred3mm - pred2mm).toFixed(0) + ' mm between the 1/r² and 1/r³ readings (' + pred2mm.toFixed(0) + ' mm against ' + pred3mm.toFixed(0) + ' mm)')
      : 'the gap between those two rules';
    var cards = '<div class="models">' +
        '<button class="model-card' + (S.j1 === 'A' ? ' on' : '') + '" type="button" data-pick="j1" data-val="A"' + (S.j1locked ? ' disabled' : '') + '>' +
          '<span class="tag">Student A</span><p>“It came nearest the 1/r² number. So the push goes as one over distance squared. Done.”</p></button>' +
        '<button class="model-card' + (S.j1 === 'B' ? ' on' : '') + '" type="button" data-pick="j1" data-val="B"' + (S.j1locked ? ' disabled' : '') + '>' +
          '<span class="tag">Student B</span><p>“Nearest is not enough. Those two answers are only ' + gapWords + '. A leak, or a spare that was not quite clean, could be that big.”</p></button>' +
      '</div>';
    var body;
    if (S.j1Nudge && !S.j1locked) {
      body = '<p class="kicker">Judgment · look again</p>' +
        '<h2>Look at how close those two answers are.</h2>' +
        '<div class="card quiet"><p style="margin:0">You chose A: nearest means done. The 1/r² and 1/r³ readings sit ' + gapWords + '. If leak or a dirty spare could be that big, what has “nearest” actually told you?</p></div>' +
        cards +
        '<p class="small muted">Your first pick is still recorded. You can keep it, or change your mind.</p>' +
        O.actions(O.btnBack(STEPS, S.step) + O.btnLock('j1', 'Commit again', !!S.j1));
      return body;
    }
    body = '<p class="kicker">Judgment</p>' +
      '<h2>Two students look at that table.</h2>' +
      cards;
    if (S.j1locked) {
      body += '<div class="card ' + (S.j1 === 'B' ? 'accent' : 'warn') + '">' +
        (S.j1 === 'B'
          ? '<p style="margin:0"><strong>B is being careful, and that is the point.</strong> “I cannot tell from these numbers” is a real answer. It is not a failed experiment. Getting the usual school formula by luck is not better.</p>'
          : '<p style="margin:0"><strong>Look at how close those two answers are.</strong> ' + gapWords.charAt(0).toUpperCase() + gapWords.slice(1) + '. If leak or a dirty spare could add up to more than that, being nearer one number than the other has not told you which rule is right.</p>') +
        '</div>';
      if (S.j1First && S.j1First !== S.j1) {
        body += '<p class="small muted">You first picked A, then switched. Changing your mind is different from being told.</p>';
      }
      body += O.lookAround();
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('judge2', 'The second prediction'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('j1', 'Commit my judgment', !!S.j1));
    return body;
  };

  SCREEN.judge2 = function () {
    var body = '<p class="kicker">Judgment · prediction 2</p>' +
      '<h2>One ball with much more charge than the other.</h2>' +
      F.e2Unequal({ arrows: false }) +
      '<p>You can make unequal charges with the same tool: halve one hanging ball two extra times. Hang them. The balls have the same weight, so the one that is pushed harder swings further out.</p>' +
      '<p>Your locked prediction was: <strong>' + (S.p2 ? P2L[S.p2] : 'not recorded') + '</strong></p>' +
      O.quoteWhy('You said:', S.p2why) +
      '<p>What do you think the angles will do?</p>' +
      O.choices('j2', [
        { id: 'big', label: 'The ball with more charge swings further out' },
        { id: 'equal', label: 'They swing out the same amount' },
        { id: 'small', label: 'The ball with less charge swings further out' }
      ], S.j2, S.j2locked);
    if (S.j2locked) {
      body += '<div class="card accent"><p style="margin-top:0"><strong>They push equally.</strong> Each ball feels a push of the same size, even if one has more charge. If you already know Newton’s third law from mechanics, this is that law. Many people can say the law and still think the bigger charge pushes harder.</p>' +
        '<p style="margin-bottom:0">A second check, if you have the kit: two balls with half and half, and two balls with all and a quarter, should stop at the same gap. Both pairs have the same product of the two charges.</p>' +
        F.productScene() +
      '</div>' +
        O.actions(O.btnBack(STEPS, S.step) + O.btnGo('model', 'Write what we have'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('j2', 'Commit', !!S.j2));
    return body;
  };

  SCREEN.model = function () {
    O.earn('force');
    return '<p class="kicker">The model</p>' +
      '<h2>What the hanging pair can tell you.</h2>' +

      '<h3>1. The push depends on both charges</h3>' +
      F.productScene() +
      '<p>Half and half, or all and a quarter. Same product of the two charges. Same gap.</p>' +

      '<h3>2. Each ball feels a push of the same size</h3>' +
      F.e2Unequal() +
      '<p>One ball can have more charge. The two still swing out the same amount. The pushes match.</p>' +

      '<h3>3. Farther means a weaker push</h3>' +
      F.sequenceScene() +
      '<p>The push gets weaker faster than “twice as far, half the push.” Your numbers can show that 1/r is a poor fit.</p>' +

      '<h3>4. Squared or cubed?</h3>' +
      '<p>1/r² and 1/r³ sit close. Your numbers may not pick one. “I cannot tell” is a real answer.</p>' +

      '<h3>5. One line</h3>' +
      '<div class="eq">F  ∝  q<sub>1</sub> q<sub>2</sub> / r²' +
        '<span class="hint">The symbol means “goes like”, not “equals”. Your ratios did not separate square from cube. The rest of the course uses the square because other experiments established it — not because this hanging pair did.</span></div>' +
      '<p class="small muted">This is the <strong>force</strong> idea you built. It is on My models in this tab.</p>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('recall', 'Use it on the predictions you locked'));
  };

  SCREEN.recall = function () {
    var body = '<p class="kicker">Your first and third predictions, revisited</p>' +
      '<h2>You have the one-line rule. Use it.</h2>' +
      '<p><strong>Twice as far, same charges. What happens to the push?</strong></p>' +
      O.choices('recall1', [
        { id: 'half', label: P1L.half },
        { id: 'quarter', label: P1L.quarter },
        { id: 'eighth', label: P1L.eighth },
        { id: 'same', label: P1L.same }
      ], S.recall1, S.r1locked);
    if (S.r1locked) {
      body += '<div class="card accent"><p style="margin:0"><strong>A quarter</strong> — if the push goes as 1 over distance squared. Twice the distance then means a quarter of the push. You never held the balls twice as far. The one-line rule is how you answer that. Your own halvings still do not clearly separate squared from cubed. So “half” is more firmly ruled out than “exactly a quarter” is proved. The square itself is taken from other experiments.</p></div>' +
        '<div class="then-now"><div><span class="lab">At the start you said</span><strong>' + (S.p1 ? P1L[S.p1] : '—') + '</strong></div>' +
        '<div><span class="lab">Now you say</span><strong>' + (S.recall1 ? P1L[S.recall1] : '—') + '</strong></div></div>' +
        O.quoteWhy('Your reason at the start:', S.p1why) +
        '<p><strong>Double both charges, gap imagined fixed. What happens to the push?</strong></p>' +
        O.choices('recall3', [
          { id: 'same', label: P3L.same },
          { id: 'twice', label: P3L.twice },
          { id: 'four', label: P3L.four },
          { id: 'other', label: P3L.other }
        ], S.recall3, S.r3locked);
      if (S.r3locked) {
        body += '<div class="card accent"><p style="margin:0"><strong>Four times.</strong> Each charge is doubled, and the push depends on both. People often say twice, because they only follow one of the two changes.</p></div>' +
          '<div class="then-now"><div><span class="lab">At the start you said</span><strong>' + (S.p3 ? P3L[S.p3] : '—') + '</strong></div>' +
          '<div><span class="lab">Now you say</span><strong>' + (S.recall3 ? P3L[S.recall3] : '—') + '</strong></div></div>' +
          O.quoteWhy('Your reason at the start:', S.p3why) +
          O.actions(O.btnGo('ledger', 'What have we established?'));
      } else body += O.actions(O.btnLock('recall3', 'Commit', !!S.recall3));
    } else body += O.actions(O.btnLock('recall1', 'Commit', !!S.recall1));
    return body;
  };

  SCREEN.ledger = function () {
    O.earn('force');
    return '<p class="kicker">Investigation complete</p>' +
      '<h2>What do we actually know now?</h2>' +
      '<div class="card"><div class="ledger">' +
        '<div><h3 style="margin-top:0">What you can now say</h3><ul class="yes">' +
          '<li>The push depends on both charges</li>' +
          '<li>Each ball feels a push of the same size, even if the charges are unequal</li>' +
          '<li>The push gets weaker with distance faster than “twice as far, half the push”</li>' +
          '<li>How far this hanging-pair setup can be trusted, and where it stops</li>' +
          (S.mode === 'follow'
            ? '<li>How to test whether a number you were handed supports the claim made from it</li>'
            : '') +
        '</ul></div>' +
        '<div><h3 style="margin-top:0">What you cannot yet say</h3><ul class="no">' +
          '<li>The exact power of r — nearest is not enough</li>' +
          '<li>The missing number in front — you only compared ratios</li>' +
          '<li>That a touch really splits charge equally — you assumed it</li>' +
          '<li><strong>How the push gets from one ball to the other.</strong> Nothing today asked about the space between them</li>' +
        '</ul></div>' +
      '</div></div>' +
      '<div class="card accent"><p style="margin:0">That last hole is the next investigation. Two objects, not touching, and still a push. <strong>E3 · How does one charge know the other is there?</strong></p></div>' +
      O.recordBar() +
      O.actions('<a class="btn primary" href="e3.html">Go to E3 →</a>' +
        '<a class="btn" href="../models.html">My models</a>' +
        '<button class="btn ghost" data-restart>Run E2 again</button>');
  };

  function render() {
    var root = document.getElementById('app');
    if (!root) return;
    var fn = SCREEN[S.step] || SCREEN.entry;
    root.innerHTML = O.rail(PHASE_NAMES, PHASE[S.step]) + fn();
    var meta = document.getElementById('stepmeta');
    if (meta) meta.textContent = 'Screen ' + (STEPS.indexOf(S.step) + 1) + ' of ' + STEPS.length;
    var ex = document.getElementById('load-ex');
    if (ex && ex.addEventListener) ex.addEventListener('click', loadExample);
    if (O.afterRender) O.afterRender();
  }

  O.bind(document, { go: go, pick: pick, lock: lock, field: field, restart: restart, mode: mode });
  window.OV_E2 = { STEPS: STEPS, SCREEN: SCREEN, predRatio: predRatio, predRatioSmall: predRatioSmall };
  render();
})();
