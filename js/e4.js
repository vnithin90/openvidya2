/* E4 — Why does a charged comb attract neutral paper? */
(function () {
  'use strict';
  var O = window.OV;
  var F = O.figures;

  var STEPS = [
    'entry', 'encounter',
    'predict1', 'observe1',
    'predict2', 'observe2',
    'together', 'judge', 'assume',
    'model', 'maths', 'ledger'
  ];
  var PHASE = {
    entry: 0, encounter: 0,
    predict1: 1, predict2: 1,
    observe1: 2, observe2: 2, together: 2,
    judge: 3, assume: 3,
    model: 4, maths: 4, ledger: 4
  };
  var PHASE_NAMES = ['Question', 'Predict', 'Observe', 'Judge', 'Model'];

  var P1L = { attract: 'The paper will move toward the comb', repel: 'The paper will move away', nothing: 'Nothing — it is not charged' };
  var P2L = { same: 'It will still move toward the comb', flip: 'It will move away this time', nothing: 'Nothing this time', unsure: 'I cannot tell' };

  var STORY_A = 'These bits of paper already carry a little leftover of one kind. The first comb happens to be the other kind, so it pulls them. Bring the other kind of comb and the same bits should be pushed away.';
  var STORY_B = 'The paper did not pick up extra charge. Charge already in it shifts a tiny way and stays inside. The near side is pulled toward the comb. That side is closer, so it wins. The second comb works the same way on the same bits. So the paper still comes closer.';

  function blank() {
    return {
      step: 'entry',
      p1: null, p1why: '', p1locked: false,
      o1: null,
      p2: null, p2why: '', p2locked: false,
      o2: null,
      judge: null, judgelocked: false,
      assume: null, assumelocked: false
    };
  }

  var S = O.load('e4', blank);
  function persist() { O.save('e4', S); }
  function go(step) { S.step = step; persist(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function pick(field, val) {
    if (field === 'p1' && S.p1locked) return;
    if (field === 'p2' && S.p2locked) return;
    if (field === 'judge' && S.judgelocked) return;
    if (field === 'assume' && S.assumelocked) return;
    S[field] = val;
    persist(); render();
  }
  function lock(field) {
    if (field === 'p1' && S.p1 && O.whyOk(S.p1why)) S.p1locked = true;
    if (field === 'p2' && S.p2 && O.whyOk(S.p2why)) S.p2locked = true;
    if (field === 'judge' && S.judge) S.judgelocked = true;
    if (field === 'assume' && S.assume) S.assumelocked = true;
    persist(); render();
  }
  function field(name, value) {
    S[name] = value;
    persist();
    var p1 = document.querySelector('[data-lock="p1"]');
    if (p1) p1.disabled = !(S.p1 && O.whyOk(S.p1why));
    var p2 = document.querySelector('[data-lock="p2"]');
    if (p2) p2.disabled = !(S.p2 && O.whyOk(S.p2why));
  }
  function restart() {
    if (confirm('Start E4 again? Locked predictions will be cleared.')) {
      O.clear('e4'); S = blank(); persist(); render(); window.scrollTo({ top: 0 });
    }
  }

  var SCREEN = {};

  SCREEN.entry = function () {
    return '<p class="kicker">Investigation E4 · Electricity</p>' +
      '<h1>Why does a rubbed comb pull bits of paper?</h1>' +
      '<p class="lead">You did not rub the paper. Why does it move?</p>' +
      (O.models().indexOf('charge') < 0
        ? '<div class="card quiet"><p style="margin:0">Best after E1. <a href="e1.html">Do E1 first</a> if you have not. You can continue anyway.</p></div>'
        : '') +
      '<div class="card quiet"><h3 style="margin-top:0">You will need</h3>' +
        F.e4Kit() +
        '<ul>' +
          '<li>A dry plastic comb, or a balloon</li>' +
          '<li>Small dry bits of paper. Tear them. Do not rub them.</li>' +
          '<li>A second comb or balloon, if you have one</li>' +
        '</ul>' +
        '<p class="small muted" style="margin-bottom:0">If the room or the paper is damp, nothing happens. Try a drier room.</p>' +
      '</div>' +
      O.actions(O.btnGo('encounter', 'Begin'));
  };

  SCREEN.encounter = function () {
    return '<p class="kicker">The question</p>' +
      '<h2>The paper has not been rubbed. The comb has.</h2>' +
      F.e4CombPaper(false) +
      '<p>In E1 you rubbed two balloons, or a balloon and hair. Here you only rub the comb. The paper is just paper.</p>' +
      '<p>E1: if both kinds in an object cancel, it looks empty. It is not empty.</p>' +
      O.actions(O.btnGo('entry', 'Back', true, 'ghost') + O.btnGo('predict1', 'Make my predictions'));
  };

  SCREEN.predict1 = function () {
    var body = '<p class="kicker">Prediction 1 of 2</p>' +
      '<h2>You rub the comb on dry hair. You hold it near the paper. What happens?</h2>' +
      F.e4CombPaper(false) +
      O.choices('p1', [
        { id: 'attract', label: P1L.attract },
        { id: 'repel', label: P1L.repel },
        { id: 'nothing', label: P1L.nothing }
      ], S.p1, S.p1locked) +
      '<p class="small muted">Why? One sentence.</p>' +
      '<textarea data-field="p1why"' + (S.p1locked ? ' disabled' : '') + ' placeholder="Because…">' + O.esc(S.p1why) + '</textarea>';
    if (S.p1locked) {
      body += O.lockedBox('Locked prediction', P1L[S.p1]);
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('observe1', 'Now try it'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('p1', 'Commit this prediction', !!(S.p1 && O.whyOk(S.p1why))));
    return body;
  };

  SCREEN.observe1 = function () {
    var lift = S.o1 === 'attract';
    var body = '<p class="kicker">Observation 1</p>' +
      '<h2>Rub the comb. Hold it close. Do not touch the paper.</h2>' +
      F.e4CombPaper(lift) +
      O.lockedBox('Your locked prediction', P1L[S.p1] || 'not recorded') +
      '<p>What happened?</p>' +
      O.choices('o1', [
        { id: 'attract', label: 'Bits of paper moved toward the comb' },
        { id: 'repel', label: 'Bits of paper moved away' },
        { id: 'nothing', label: 'Nothing — or I could not tell' }
      ], S.o1, false);
    if (S.o1 === 'nothing') {
      body += '<div class="card warn"><p style="margin:0"><strong>If nothing happened, the air or the paper is probably damp.</strong> Tear smaller bits. Rub longer. Try a balloon. Write what you see when they jump.</p></div>';
    }
    if (S.o1 && S.o1 !== 'nothing') {
      var o1lab = S.o1 === 'attract' ? 'Bits of paper moved toward the comb' : S.o1 === 'repel' ? 'Bits of paper moved away' : S.o1;
      body += O.contrast(S.p1, S.o1 === 'attract' ? 'attract' : S.o1, P1L[S.p1], o1lab);
    }
    if (S.o1 === 'nothing') {
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('predict2', 'I still could not see it — continue anyway', true, '') +
        '<span class="small muted">Better to retry if you can.</span>');
    } else {
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('predict2', 'Continue', !!S.o1));
    }
    return body;
  };

  SCREEN.predict2 = function () {
    var body = '<p class="kicker">Prediction 2 of 2</p>' +
      '<h2>Now try a second comb.</h2>' +
      '<p>Do these steps.</p>' +
      '<ol>' +
        '<li>Keep the first comb — the one you rubbed on hair.</li>' +
        '<li>Take another comb or balloon. Rub it on dry hair, or on a dry plastic bag.</li>' +
        '<li>Hold the two combs near each other. Do not touch the paper yet.</li>' +
        '<li>You want them to <strong>pull toward each other</strong>. Then the second comb is not the same as the first.</li>' +
        '<li>If they push apart, they are the same. Rub the second one on something else dry, and check again.</li>' +
        '<li>When they pull toward each other, hold the second comb near <strong>the same bits of paper</strong> you already used. Do not tear fresh ones.</li>' +
      '</ol>' +
      '<p>If you have only one comb, you cannot do this check. Say so below.</p>' +
      O.choices('p2', [
        { id: 'same', label: P2L.same },
        { id: 'flip', label: P2L.flip },
        { id: 'nothing', label: P2L.nothing },
        { id: 'unsure', label: P2L.unsure }
      ], S.p2, S.p2locked) +
      '<p class="small muted">Why? One sentence.</p>' +
      '<textarea data-field="p2why"' + (S.p2locked ? ' disabled' : '') + ' placeholder="Because…">' + O.esc(S.p2why) + '</textarea>';
    if (S.p2locked) {
      body += O.lockedBox('Locked prediction', P2L[S.p2]);
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('observe2', 'Now try it'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('p2', 'Commit this prediction', !!(S.p2 && O.whyOk(S.p2why))));
    return body;
  };

  SCREEN.observe2 = function () {
    var body = '<p class="kicker">Observation 2</p>' +
      '<h2>The second comb, near the same bits of paper.</h2>' +
      F.e4Reverse() +
      O.lockedBox('Your locked prediction', P2L[S.p2] || 'not recorded') +
      '<p>What happened to those same bits?</p>' +
      O.choices('o2', [
        { id: 'same', label: 'They still moved toward the comb' },
        { id: 'flip', label: 'They moved away' },
        { id: 'nothing', label: 'Nothing / I could not tell / I could not get two combs that pull toward each other' }
      ], S.o2, false);
    if (S.o2 === 'nothing') {
      body += '<div class="card warn"><p style="margin:0">If the two combs would not pull toward each other, say so. When they do, and the room is dry, the paper comes closer to the second comb too.</p></div>';
    }
    if (S.o2 && S.o2 !== 'nothing') body += O.contrast(S.p2, S.o2, P2L[S.p2], S.o2 === 'same' ? P2L.same : P2L.flip);
    body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('together', 'Put the two together', !!S.o2));
    return body;
  };

  SCREEN.together = function () {
    var you = [];
    if (S.o1) you.push('first comb: ' + (S.o1 === 'attract' ? 'paper came closer' : S.o1 === 'repel' ? 'paper moved away' : 'nothing'));
    if (S.o2) you.push('second comb: ' + (S.o2 === 'same' ? 'paper still came closer' : S.o2 === 'flip' ? 'paper moved away' : 'could not tell'));
    var off = (S.o1 && S.o1 !== 'attract') || (S.o2 && S.o2 !== 'same');
    return '<p class="kicker">The two results</p>' +
      '<h2>The same bits. First comb, then second comb.</h2>' +
      (you.length ? '<p class="small muted">You recorded: ' + O.esc(you.join('; ')) + '.</p>' : '') +
      (off
        ? '<div class="card warn"><p style="margin:0">One of your rows is not the usual result. The pictures below show what happens when the bits jump. If nothing happened, the air was damp, or the two combs were the same (they pushed apart).</p></div>'
        : '') +
      F.e4Reverse() +
      '<p>When it works, the paper comes closer to the first comb. It also comes closer to the second comb.</p>' +
      (S.p1why ? '<div class="card quiet"><p class="small muted" style="margin:0 0 .3rem">Your first reason:</p><p style="margin:0"><em>“' + O.esc(S.p1why) + '”</em></p></div>' : '') +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('judge', 'Judge two explanations'));
  };

  SCREEN.judge = function () {
    var body = '<p class="kicker">Judgment</p>' +
      '<h2>Two students look at the same two results.</h2>' +
      '<p>This is not E3. Here the two stories do <em>not</em> say the same thing about the second comb.</p>' +
      '<div class="models">' +
        '<div class="model-card static"><span class="tag">Student A</span><p>“' + STORY_A + '”</p></div>' +
        '<div class="model-card static"><span class="tag">Student B</span><p>“' + STORY_B + '”</p></div>' +
      '</div>' +
      O.choices('judge', [
        { id: 'A', label: 'A. The bits already had leftover. The second comb should push those same bits away.' },
        { id: 'B', label: 'B. The paper did not pick up extra charge. Charge inside it only shifted. Both combs still pull the same bits.' },
        { id: 'neither', label: 'Neither. The two tries cannot tell them apart.' }
      ], S.judge, S.judgelocked);
    if (S.judgelocked) {
      var right = S.judge === 'B';
      body += '<div class="card ' + (right ? 'accent' : 'warn') + '"><p style="margin:0">' +
        (S.judge === 'B'
          ? '<strong>B fits both tries.</strong> A says the same bits should be pushed away by the second comb. You did not see a push. B says both combs still pull those bits.'
          : S.judge === 'A'
            ? '<strong>Look at the second comb again.</strong> If those bits already carried leftover of one kind, the other kind of comb should push them away. When it works, the same bits still come closer. B is the account that covers both tries: nothing extra was added; charge already in the paper only shifted.'
            : '<strong>These two stories do not say the same thing.</strong> A says the second comb pushes the same bits away. B says it still pulls. You already looked. B is the one that matches both tries.') +
        '</p></div>';
      if (S.p2why) {
        body += '<p class="small muted">Your reason before the second try: <em>“' + O.esc(S.p2why) + '”</em></p>';
      }
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('assume', 'A formula a lot of people already know'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('judge', 'Commit my judgment', !!S.judge));
    return body;
  };

  SCREEN.assume = function () {
    var body = '<p class="kicker">Judgment · a formula you may already have</p>' +
      '<h2>Many books write F = q E.</h2>' +
      '<p>That line tells you the force on <em>one leftover sitting in one place</em>.</p>' +
      '<p>The paper is not like that. Both kinds are still in it, in two places. You cannot replace the whole paper by one leftover of zero unless the push is the same at both places.</p>' +
      '<p>The paper moved. So that use of the formula is missing something.</p>' +
      O.choices('assume', [
        { id: 'formula', label: 'Throw the formula away. It is just wrong.' },
        { id: 'q', label: 'Zero leftover does not mean nothing in the paper feels a push.' },
        { id: 'e', label: 'The comb does not push at all.' }
      ], S.assume, S.assumelocked);
    if (S.assumelocked) {
      var ok = S.assume === 'q';
      body += '<div class="card ' + (ok ? 'accent' : 'warn') + '"><p style="margin-top:0">' +
        (ok
          ? '<strong>Zero leftover is not the whole story.</strong> Both kinds are still in the paper. Each kind feels a push. They are not in the same place, and the near push is bigger, so the two pushes do not cancel.'
          : S.assume === 'formula'
            ? '<strong>Do not throw the formula away.</strong> It is right for leftover in one place. This paper is not that. Both kinds are in it, in two places.'
            : '<strong>The comb does push.</strong> You saw paper move. The mistake is treating the whole paper as one leftover of zero.') +
        '</p>' +
        '<p style="margin-bottom:0">We keep F = q E for one leftover in one place. That is not this paper.</p></div>';
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('model', 'Name the picture'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('assume', 'Commit', !!S.assume));
    return body;
  };

  SCREEN.model = function () {
    O.earn('polarisation');
    return '<p class="kicker">The model</p>' +
      '<h2>Charge already in the paper shifts a little. Nothing new is added.</h2>' +

      '<h3>1. Before the comb</h3>' +
      F.e4Inside('balanced') +
      '<p>Both kinds are already in the paper. They cancel. The paper looks empty. It is not. Nothing has to come from the air.</p>' +

      '<h3>2. First comb</h3>' +
      F.e4Inside('first') +
      '<p>The comb pulls one kind closer and pushes the other kind farther. Look at <em>near</em> and <em>far</em>. Count the marks. Still four of each. Only the places changed.</p>' +

      '<h3>3. Why the paper moves</h3>' +
      F.e4Forces() +
      '<p>The near pull is bigger, because that side is closer. The far push is smaller. What is left is a pull toward the comb. That is why the paper jumps.</p>' +

      '<h3>4. Second comb</h3>' +
      F.e4Inside('second') +
      F.e4Reverse() +
      '<p>The two sides in the paper swap. The near side is <em>still</em> pulled toward this comb. So the same bits still come closer. You do not need the paper to have carried leftover already, and you do not need it to pick up extra charge.</p>' +

      '<h3>5. If the two pulls were equal</h3>' +
      F.e4CloserWins() +
      '<p>Then they would cancel and the paper would sit still. The paper moves, so the near pull must be bigger. We did not measure that with a ruler. We say it because otherwise the paper would not jump.</p>' +

      '<div class="card warn"><p style="margin:0"><strong>We are taking something.</strong> In E1, charge you moved onto a balloon stayed where it landed. This is different. Nothing new is added to the paper. Kinds already in it shift a tiny way and stay inside. That is not charge running through the paper the way it runs in metal. We have not shown why paper can do that. We are assuming it.</p></div>' +
      '<p class="small muted">This slide has a name: <strong>polarisation</strong>. It is only a short word for the pictures above. It is on <a href="../models.html">My models</a> in this tab.</p>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('maths', 'Write the formula carefully'));
  };

  SCREEN.maths = function () {
    O.earn('polarisation');
    return '<p class="kicker">A shorter way to write it</p>' +
      '<h2>The formula is about leftover in one place.</h2>' +
      '<div class="eq">F  =  q<sub>net</sub> E' +
        '<span class="hint">This line is for leftover in one place. For the whole paper the leftover is zero — and the paper still moved.</span></div>' +
      '<p>Used on the whole paper as if it were one leftover, this line says nothing happens. What is missing is not a new symbol. The two kinds are in <em>two places</em>, and the push is not the same in those two places.</p>' +
      '<div class="card quiet"><p style="margin-top:0"><strong>Two things are not here, on purpose.</strong></p>' +
        '<p>No formula for how far the charge slides. You did not measure that.</p>' +
        '<p style="margin-bottom:0">No field lines. You saw paper jump. Drawing curves between arrows would add something the experiment did not show.</p></div>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('ledger', 'What do we know now?'));
  };

  SCREEN.ledger = function () {
    O.earn('polarisation');
    return '<p class="kicker">Investigation complete</p>' +
      '<h2>What do we actually know now?</h2>' +
      '<div class="card"><div class="ledger">' +
        '<div><h3 style="margin-top:0">What you can now say</h3><ul class="yes">' +
          '<li>A rubbed comb can pull paper that nobody rubbed</li>' +
          '<li>The second comb still pulls the paper</li>' +
          '<li>Zero leftover is not the whole story</li>' +
          '<li>Both kinds stay in the paper and shift a little</li>' +
        '</ul></div>' +
        '<div><h3 style="margin-top:0">What you cannot yet say</h3><ul class="no">' +
          '<li>What is carrying the charge</li>' +
          '<li>Why charge can slide in paper but not on an E1 balloon</li>' +
          '<li>How far it slides, or how hard the pull is</li>' +
          '<li>That you measured “nearer is stronger” with a ruler</li>' +
        '</ul></div>' +
      '</div></div>' +
      O.lockedBox('Your first reason, before any of this', S.p1why || '(left blank)') +
      '<p>Read it again. “It is not charged, so nothing happens” was a fair first guess. Now you can say what that guess left out.</p>' +
      O.recordBar() +
      O.actions('<a class="btn primary" href="../models.html">See what you built</a>' +
        '<a class="btn" href="../index.html">Home</a>' +
        '<button class="btn ghost" data-restart>Run E4 again</button>');
  };

  function render() {
    var root = document.getElementById('app');
    if (!root) return;
    var fn = SCREEN[S.step] || SCREEN.entry;
    root.innerHTML = O.rail(PHASE_NAMES, PHASE[S.step]) + fn();
    var meta = document.getElementById('stepmeta');
    if (meta) meta.textContent = 'Screen ' + (STEPS.indexOf(S.step) + 1) + ' of ' + STEPS.length;
    if (O.afterRender) O.afterRender();
  }

  O.bind(document, { go: go, pick: pick, lock: lock, field: field, restart: restart });
  window.OV_E4 = { STEPS: STEPS, SCREEN: SCREEN, STORY_A: STORY_A, STORY_B: STORY_B };
  render();
})();
