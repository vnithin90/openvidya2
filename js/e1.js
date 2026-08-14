/* E1 — What is charge? Student investigation. */
(function () {
  'use strict';
  var O = window.OV;
  var F = O.figures;

  var STEPS = [
    'entry', 'encounter',
    'predict1', 'observe1',
    'predict2', 'observe2',
    'observe3',
    'conflict', 'judge', 'falsify',
    'model', 'history', 'maths', 'ledger'
  ];
  var PHASE = {
    entry: 0, encounter: 0,
    predict1: 1, predict2: 1,
    observe1: 2, observe2: 2, observe3: 2,
    conflict: 3, judge: 3, falsify: 3,
    model: 4, history: 4, maths: 4, ledger: 4
  };
  var PHASE_NAMES = ['Question', 'Predict', 'Observe', 'Judge', 'Model'];

  var SHORT = { attract: 'Attract', repel: 'Repel', nothing: 'Nothing' };
  var TRIO = [
    { id: 'attract', label: 'Attract — move toward each other' },
    { id: 'repel', label: 'Repel — move apart' },
    { id: 'nothing', label: 'Nothing much / I could not tell' }
  ];

  function blank() {
    return {
      step: 'entry',
      p1: null, p1why: '', p1locked: false,
      o1: null,
      p2: null, p2why: '', p2locked: false,
      o2: null,
      o3: null,
      judge: null, judgeLocked: false, judgeNudge: false, judgeFirst: null,
      falsify: null,
      franklin: null,
      sawNames: false,
      retell: '',
      nothings: 0
    };
  }

  var S = O.load('e1', blank);

  function persist() { O.save('e1', S); }

  function go(step) { S.step = step; persist(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  function pick(field, val) {
    if (field === 'p1' && S.p1locked) return;
    if (field === 'p2' && S.p2locked) return;
    if (field === 'judge' && S.judgeLocked) return;
    S[field] = val;
    persist();
    render();
  }

  function lock(field) {
    if (field === 'p1' && S.p1 && O.whyOk(S.p1why)) S.p1locked = true;
    if (field === 'p2' && S.p2 && O.whyOk(S.p2why)) S.p2locked = true;
    if (field === 'judge' && S.judge) {
      if (!S.judgeNudge && S.judge === 'A') {
        S.judgeFirst = 'A';
        S.judgeNudge = true;
        S.judge = null;
      } else {
        S.judgeLocked = true;
      }
    }
    persist();
    render();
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
    if (confirm('Start E1 again? Locked predictions will be cleared.')) {
      O.clear('e1');
      S = blank();
      persist();
      render();
      window.scrollTo({ top: 0 });
    }
  }

  var SCREEN = {};

  SCREEN.entry = function () {
    return '<p class="kicker">Investigation E1 · Electricity</p>' +
      '<h1>What is charge?</h1>' +
      '<p class="lead">Write what you think will happen. Then try it. If you look first, you will not know what you really expected.</p>' +
      '<div class="card quiet"><h3 style="margin-top:0">You will need</h3>' +
        F.apparatusScene() +
        '<ul><li>Two balloons</li><li>Thread</li><li>Dry hair, or a wool jumper</li></ul>' +
        '<p class="small muted" style="margin-bottom:0">On a damp day the balloons often do nothing. The effect fades in seconds. Try a drier room, or wait for a drier day.</p>' +
      '</div>' +
      '<p class="small muted">Once you lock a prediction, this page will not let you change it. Reloading will not unlock it.</p>' +
      O.actions(O.btnGo('encounter', 'Begin'));
  };

  SCREEN.encounter = function () {
    return '<p class="kicker">The question</p>' +
      '<h2>Rub two balloons on your hair. Hold them near each other.</h2>' +
      F.pairScene({ angle: 0, leftLabel: 'rubbed', rightLabel: 'rubbed' }) +
      '<p>You rubbed both balloons the same way. Nothing else has been done to them.</p>' +
      '<p>Before you try it: what do you expect?</p>' +
      O.actions(O.btnGo('entry', 'Back', true, 'ghost') + O.btnGo('predict1', 'Make my prediction'));
  };

  SCREEN.predict1 = function () {
    var body = '<p class="kicker">Prediction 1 of 2</p>' +
      '<h2>Two rubbed balloons, brought close.</h2>' +
      F.pairScene({ angle: 0, leftLabel: 'rubbed', rightLabel: 'rubbed' }) +
      '<p class="small muted">They have not moved yet. This is only the setup.</p>' +
      O.choices('p1', TRIO, S.p1, S.p1locked) +
      O.whyHint() +
      '<textarea data-field="p1why"' + (S.p1locked ? ' disabled' : '') + ' placeholder="Because…">' + O.esc(S.p1why) + '</textarea>';
    if (S.p1locked) {
      body += O.lockedBox('Locked prediction', SHORT[S.p1], 'This page will not let you change it.');
      body += O.lookAround();
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('observe1', 'Now do the experiment'));
    } else {
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('p1', 'Commit this prediction', !!(S.p1 && O.whyOk(S.p1why))) +
        '<span class="small muted">This page will not let you change it after you lock.</span>');
    }
    return body;
  };

  SCREEN.observe1 = function () {
    var ang = S.o1 === 'repel' ? 17 : S.o1 === 'attract' ? -8 : 0;
    var body = '<p class="kicker">Observation 1</p>' +
      '<h2>Rub both balloons. Hang them. Let go.</h2>' +
      F.pairScene({ angle: ang, leftLabel: 'rubbed', rightLabel: 'rubbed' }) +
      (S.o1 ? '<p class="fig-cap">This picture follows what you recorded, not a textbook result.</p>' : '') +
      O.lockedBox('Your locked prediction', SHORT[S.p1]) +
      '<p>What actually happened?</p>' +
      O.choices('o1', [
        { id: 'attract', label: 'They moved toward each other' },
        { id: 'repel', label: 'They moved apart' },
        { id: 'nothing', label: 'Nothing — or I could not tell' }
      ], S.o1, false);
    if (S.o1 === 'nothing') {
      body += '<div class="card warn"><p style="margin:0"><strong>If nothing happened, the air is probably damp.</strong> ' +
        'The effect fades quickly then. Rub longer, try fresher balloons, or move to a drier room. ' +
        'Write down what you see when it does work.</p></div>';
    }
    if (S.o1 && S.o1 !== 'nothing') body += O.contrast(S.p1, S.o1, SHORT[S.p1], SHORT[S.o1]);
    var canGo = !!S.o1 && S.o1 !== 'nothing';
    if (S.o1 === 'nothing') {
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('predict2', 'I still could not see it — continue anyway', true, '') +
        '<span class="small muted">Better to retry the experiment if you can.</span>');
    } else {
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('predict2', 'Continue', canGo));
    }
    return body;
  };

  SCREEN.predict2 = function () {
    var body = '<p class="kicker">Prediction 2 of 2</p>' +
      '<h2>Now take one of those same balloons near your hair.</h2>' +
      F.hairScene({ lift: 0 }) +
      '<p>Same balloon. Same rubbing. This time you hold it near your hair, not near the other balloon.</p>' +
      O.choices('p2', TRIO, S.p2, S.p2locked) +
      O.whyHint() +
      '<textarea data-field="p2why"' + (S.p2locked ? ' disabled' : '') + ' placeholder="Because…">' + O.esc(S.p2why) + '</textarea>';
    if (S.p2locked) {
      body += O.lockedBox('Locked prediction', SHORT[S.p2]);
      body += O.lookAround();
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('observe2', 'Now try it'));
    } else {
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('p2', 'Commit this prediction', !!(S.p2 && O.whyOk(S.p2why))));
    }
    return body;
  };

  SCREEN.observe2 = function () {
    var body = '<p class="kicker">Observation 2</p>' +
      '<h2>Hold the rubbed balloon near your hair. Do not touch the hair.</h2>' +
      F.hairScene({ lift: S.o2 === 'attract' ? 1 : 0 }) +
      O.lockedBox('Your locked prediction', SHORT[S.p2]) +
      '<p>What happened?</p>' +
      O.choices('o2', [
        { id: 'attract', label: 'The hair moved toward the balloon' },
        { id: 'repel', label: 'The hair moved away' },
        { id: 'nothing', label: 'Nothing / could not tell' }
      ], S.o2, false);
    if (S.o2) body += O.contrast(S.p2, S.o2, SHORT[S.p2], SHORT[S.o2]);
    return body + O.actions(O.btnBack(STEPS, S.step) + O.btnGo('observe3', 'One more', !!S.o2));
  };

  SCREEN.observe3 = function () {
    var ang = S.o3 === 'attract' ? -8 : S.o3 === 'repel' ? 17 : 0;
    return '<p class="kicker">Observation 3</p>' +
      '<h2>One rubbed balloon. One balloon straight from the packet.</h2>' +
      F.pairScene({ angle: ang, leftLabel: 'rubbed', rightLabel: 'from the packet', rightFaded: false }) +
      (S.o3 ? '<p class="fig-cap">This picture follows what you recorded, not a textbook result.</p>' : '') +
      '<p class="small muted">Both balloons are drawn the same, because they <em>look</em> the same. The picture does not tell you which one was rubbed.</p>' +
      '<p>No prediction this time. Just look.</p>' +
      O.choices('o3', [
        { id: 'attract', label: 'They moved toward each other' },
        { id: 'repel', label: 'They moved apart' },
        { id: 'nothing', label: 'Nothing — or I could not tell' }
      ], S.o3, false) +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('conflict', 'Put the three together', !!S.o3));
  };

  SCREEN.conflict = function () {
    var you = [];
    if (S.o1) you.push('two rubbed balloons: ' + SHORT[S.o1].toLowerCase());
    if (S.o2) you.push('balloon and hair: ' + SHORT[S.o2].toLowerCase());
    if (S.o3) you.push('rubbed and from the packet: ' + SHORT[S.o3].toLowerCase());
    var off = (S.o1 && S.o1 !== 'repel') || (S.o2 && S.o2 !== 'attract') || (S.o3 && S.o3 !== 'attract');
    return '<p class="kicker">The conflict</p>' +
      '<h2>Three results from one balloon.</h2>' +
      (you.length ? '<p class="small muted">You recorded: ' + O.esc(you.join('; ')) + '.</p>' : '') +
      (off
        ? '<div class="card warn"><p style="margin:0">One of your rows is not the usual dry-room result. The next pictures show what happens when the effect lasts long enough to see. If a row showed nothing, that was probably damp air.</p></div>'
        : '') +
      '<p>When the experiment works, the same balloon does this:</p>' +
      '<div class="triad">' +
        '<div class="triad-item"><div class="triad-partner">near<br><strong>another rubbed balloon</strong></div>' +
          F.miniScene('pair') + '<div class="triad-out repel">PUSHED APART</div></div>' +
        '<div class="triad-item"><div class="triad-partner">near<br><strong>your hair</strong></div>' +
          F.miniScene('hair') + '<div class="triad-out attract">PULLED TOGETHER</div></div>' +
        '<div class="triad-item"><div class="triad-partner">near<br><strong>a balloon from the packet</strong></div>' +
          F.miniScene('plain') + '<div class="triad-out attract">PULLED TOGETHER</div></div>' +
      '</div>' +
      '<p class="small muted">The balloon on the left is the same one every time. Picture 1 and picture 3 look almost the same. The balloons do opposite things. You cannot tell those two other balloons apart just by looking.</p>' +
      O.quoteWhy('Your reason, before any of this:', S.p1why) +
      '<div class="card accent"><p style="margin:0"><strong>The same balloon does two opposite things.</strong> ' +
        (S.p1why && /stick/i.test(S.p1why)
          ? 'So it cannot just be that the balloon became sticky. '
          : 'So it cannot just be one idea that always pulls. ') +
        'What happens depends on which other object you bring near it. Charged is not the same as “attracts.”</p></div>' +
      '<p>Rows 1 and 2 are the ones an explanation of <em>rubbing</em> has to cover. Row 3 is strange — nobody rubbed that balloon. Keep it in your pocket.</p>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('judge', 'Judge two explanations'));
  };

  SCREEN.judge = function () {
    var cards =
      '<div class="models">' +
        '<button class="model-card' + (S.judge === 'A' ? ' on' : '') + '" type="button" aria-pressed="' + (S.judge === 'A') + '"' +
          (S.judgeLocked ? ' disabled' : '') + ' data-pick="judge" data-val="A">' +
          '<span class="tag">Student A</span>' +
          '<p>“Rubbing makes things sticky. Two sticky things push apart because they are both sticky the same way.”</p>' +
        '</button>' +
        '<button class="model-card' + (S.judge === 'B' ? ' on' : '') + '" type="button" aria-pressed="' + (S.judge === 'B') + '"' +
          (S.judgeLocked ? ' disabled' : '') + ' data-pick="judge" data-val="B">' +
          '<span class="tag">Student B</span>' +
          '<p>“Rubbing moves something from the hair onto the balloon. The balloon gets one kind. The hair is left with the other kind. Same kinds push apart. Different kinds pull together.”</p>' +
        '</button>' +
      '</div>';
    var body;
    if (S.judgeNudge && !S.judgeLocked) {
      body = '<p class="kicker">Judgment · look again</p>' +
        '<h2>Look at just this row.</h2>' +
        '<div class="triad">' +
          '<div class="triad-item"><div class="triad-partner">your hair</div>' +
            F.miniScene('hair') + '<div class="triad-out attract">PULLED TOGETHER</div></div>' +
        '</div>' +
        '<div class="card quiet"><p style="margin:0">You chose A: rubbing makes things sticky. Look at just this row. Sticky balloon, sticky hair. Which way should they move?</p></div>' +
        cards +
        '<p class="small muted">Your first pick is still recorded. You can keep it, or change your mind.</p>' +
        O.actions(O.btnBack(STEPS, S.step) + O.btnLock('judge', 'Commit again', !!S.judge));
      return body;
    }
    body = '<p class="kicker">Judgment</p>' +
      '<h2>Two students explain the first two results.</h2>' +
      '<div class="triad">' +
        '<div class="triad-item"><div class="triad-partner">another rubbed balloon</div>' +
          F.miniScene('pair') + '<div class="triad-out repel">PUSHED APART</div></div>' +
        '<div class="triad-item"><div class="triad-partner">your hair</div>' +
          F.miniScene('hair') + '<div class="triad-out attract">PULLED TOGETHER</div></div>' +
      '</div>' +
      '<p class="small muted">Row 3 — the balloon from the packet — is still sitting in your pocket. Judge A and B on the two rows rubbing actually produced.</p>' +
      cards +
      '<p class="small muted">Which explanation covers the <strong>rubbed</strong> rows — the pair, and the hair?</p>';
    if (S.judgeLocked) {
      body += '<div class="card ' + (S.judge === 'B' ? 'accent' : 'warn') + '">' +
        (S.judge === 'B'
          ? '<p style="margin:0"><strong>B covers rows 1 and 2.</strong> A has only one idea: sticky. But the balloon pushes one thing away and pulls another closer. B has two kinds, so both of those results are possible. It also says where the something came from: the hair.</p>' +
            '<p>Row 3 is still strange — nobody rubbed that balloon. B does not explain row 3. It does not forbid it either. Keep row 3 in your pocket.</p>'
          : '<p style="margin:0"><strong>The hair row is the hard one for A.</strong> If rubbing only makes things sticky, why does the balloon pull hair closer and push another rubbed balloon away? A has one idea, and there are two opposite results. <strong>B is the account that covers rows 1 and 2:</strong> two kinds, moved not made.</p>' +
            '<p>Row 3 is still strange — nobody rubbed that balloon. B does not explain it. Keep it in your pocket.</p>') +
        '</div>' +
        (S.judgeFirst && S.judgeFirst !== S.judge
          ? '<p class="small muted">You first picked A, then switched. Changing your mind is different from being told.</p>'
          : '') +
        O.lookAround() +
        O.actions(O.btnBack(STEPS, S.step) + O.btnGo('falsify', 'Continue'));
    } else {
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('judge', 'Commit my judgment', !!S.judge));
    }
    return body;
  };

  SCREEN.falsify = function () {
    var body = '<p class="kicker">Judgment, harder</p>' +
      '<h2>What would show that B is wrong?</h2>' +
      '<p>If B is right, there should be something you could see that would make you drop it. What would that be?</p>' +
      O.choices('falsify', [
        { id: 'both', label: 'The same two objects both pull together and push apart' },
        { id: 'third', label: 'Finding a third kind that is not either of the two' },
        { id: 'colour', label: 'Finding that a red balloon works differently from a blue one' },
        { id: 'none', label: 'Nothing — B just sounds right' }
      ], S.falsify, false);
    if (S.falsify) {
      var msg;
      if (S.falsify === 'both') msg = '<strong>Yes.</strong> B says a given pair either pulls together or pushes apart, not both. If the same pair did both, you would have to drop B.';
      else if (S.falsify === 'third') msg = '<strong>Yes, that would also break B.</strong> B says there are only two kinds.';
      else if (S.falsify === 'colour') msg = 'You can test colour easily. B never mentioned colour, so a colour effect would be extra news. It would not, by itself, show that the two-kinds idea is wrong.';
      else msg = '<strong>Slow down.</strong> If nothing could show B is wrong, then B is not really being tested. B does say two sharp things: there are only two kinds, and the pair decides what happens.';
      body += '<div class="card quiet"><p style="margin:0">' + msg + '</p></div>';
    }
    return body + O.actions(O.btnBack(STEPS, S.step) + O.btnGo('model', 'Name what you have found', !!S.falsify));
  };

  SCREEN.model = function () {
    O.earn('charge');
    return '<p class="kicker">The model</p>' +
      '<h2>A name for what you found.</h2>' +

      '<h3>1. Two kinds</h3>' +
      F.e1Kinds() +
      '<p>There are two kinds of electric charge. Same kinds push apart. Different kinds pull together.</p>' +

      '<h3>2. Rubbing moves it</h3>' +
      F.e1Moved() +
      '<p>A model that fits the two rubbed rows: rubbing <strong>moves</strong> charge rather than making it. What one object gained, the other lost. The balloons do not show which kind moved, and they do not prove that nothing was created. That is the simple story we will use.</p>' +

      '<h3>3. Why one balloon did two opposite things</h3>' +
      '<div class="triad">' +
        '<div class="triad-item"><div class="triad-partner">near<br><strong>another rubbed balloon</strong></div>' +
          F.miniScene('pair') + '<div class="triad-out repel">PUSHED APART</div></div>' +
        '<div class="triad-item"><div class="triad-partner">near<br><strong>your hair</strong></div>' +
          F.miniScene('hair') + '<div class="triad-out attract">PULLED TOGETHER</div></div>' +
      '</div>' +
      '<p>The same balloon can push one thing away and pull another closer. What happens depends on which other object you bring near it.</p>' +
      '<div class="card quiet"><p style="margin:0"><strong>Still in your pocket:</strong> a balloon nobody rubbed was pulled in. Two kinds do not yet say why. That is the next investigation.</p></div>' +

      '<h3>4. Neutral is not empty</h3>' +
      F.e1Neutral() +
      '<p>Before you rubbed your hair, it already had both kinds, in balance. Neutral means balanced. It does not mean empty.</p>' +

      '<p class="small muted">This is the <strong>charge</strong> idea you built. It is on <a href="../models.html">My models</a> in this tab.</p>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('history', 'Why “positive” and “negative”?') +
        O.btnGo('maths', 'Skip history for now', true, ''));
  };

  SCREEN.history = function () {
    S.sawNames = true;
    persist();
    var body = '<p class="kicker">Philadelphia, 1747</p>' +
      '<h2>Someone else had your problem.</h2>' +
      '<p>You have two kinds and no names for them. Nothing you did says which should be called which.</p>' +
      '<div>' + F.franklinPortrait() +
        '<p>Benjamin Franklin had the same problem. He tried it with three people and a glass tube.</p>' +
        '<p class="small muted">Drawn for this page, not a portrait from life.</p>' +
      '</div>' +

      '<h3>Three people</h3>' +
      F.franklinExperiment() +
      '<p class="small muted">His letter names the two on the wax <strong>A</strong> and <strong>B</strong>. The third he just calls someone standing on the floor. <strong>C</strong> is our label so the picture can point at him.</p>' +

      '<h3>What he saw</h3>' +
      '<p>Both people on the wax were charged — <em>but in opposite ways</em>.</p>' +
      '<p>His picture: a single “electrical fire” spread through everything. Rubbing does not create it. It <strong>moves</strong> it. A ends up with less than his share. B ends up with more.</p>' +

      '<h3>The names</h3>' +
      '<div class="quote">“Hence have arisen some new Terms among us. We say B … are electrised positively; A negatively: Or rather B is electrised <strong>plus</strong> and A <strong>minus</strong>. … These Terms we may use till your Philosophers give us better.”' +
        '<cite>Benjamin Franklin to Peter Collinson, 25 May 1747 · Founders Online</cite></div>' +
      '<p>What do you think he meant by “better”?</p>' +
      O.choices('franklin', [
        { id: 'names', label: 'Better names, to replace plus and minus' },
        { id: 'theory', label: 'A better theory of what electricity actually is' },
        { id: 'tools', label: 'Better instruments to measure with' }
      ], S.franklin, false);
    if (S.franklin) {
      var fr;
      if (S.franklin === 'names') fr = 'He offered the names as <strong>temporary</strong>. He expected someone to supply better ones.';
      else if (S.franklin === 'theory') fr = 'He was hoping for a better picture of what the “electrical fire” actually is. The names were a stopgap. The names stayed. His one-fluid picture did not.';
      else fr = 'Better instruments would have helped him measure. In that letter he was asking for better <strong>words</strong> first. Those temporary words are still the ones we use.';
      body += '<div class="card accent"><p style="margin-top:0">' + fr + '</p>' +
        '<p style="margin-bottom:0">Nobody replaced plus and minus. We are still using his two words, ' +
        (new Date().getFullYear() - 1747) + ' years later.</p></div>' +
        '<table class="results ui">' +
          '<tr><td>Franklin’s picture of electricity as one fluid</td><td>replaced later</td></tr>' +
          '<tr><td>His names, plus and minus</td><td>survived</td></tr>' +
          '<tr><td>His idea that it is moved, never destroyed</td><td>refined and survived</td></tr>' +
        '</table>' +
        '<p>His picture of electricity as one fluid was later replaced. The names plus and minus stayed. Which kind we <em>call</em> positive is only a name. That there are two kinds, and that same kinds push apart, is not only a name.</p>';
    }
    return body + O.actions(O.btnBack(STEPS, S.step) + O.btnGo('maths', 'Write it shorter', !!S.franklin));
  };

  SCREEN.maths = function () {
    return '<p class="kicker">A shorter way to write it</p>' +
      '<h2>Can we say all that in one line?</h2>' +
      (S.sawNames
        ? ''
        : '<div class="card quiet"><p style="margin:0">We need two labels. We will borrow the usual two, plus and minus. Which is which is only a name — the history screen tells you who chose them.</p></div>') +
      '<p>You found two kinds that cancel. Call the amount of one kind Q<span class="sub">+</span> and the other Q<span class="sub">−</span>. What an object <em>shows</em> is the difference:</p>' +
      '<div class="eq">Q<sub>net</sub>  =  Q<sub>+</sub>  −  Q<sub>−</sub>' +
        '<span class="hint">This is not a new discovery. It is a short way to write what the balloons already showed.</span></div>' +
      '<div class="card quiet">' +
        '<p style="margin-top:0"><strong>Try it.</strong> An object holds 500 units of one kind and 500 of the other.</p>' +
        F.cancellationScene() +
        '<p class="small muted">Ten pairs drawn, standing in for 500 of each. Every pair cancels. Not one of them has gone anywhere.</p>' +
        '<div class="eq" style="font-size:1.05rem">Q<sub>net</sub> = 500 − 500 = <strong>0</strong></div>' +
        '<p style="margin-bottom:0">Net charge zero. And yet there are <strong>1000</strong> units sitting in it. Zero net charge does not mean zero charge.</p>' +
      '</div>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('ledger', 'What have we actually established?'));
  };

  SCREEN.ledger = function () {
    O.earn('charge');
    return '<p class="kicker">Investigation complete</p>' +
      '<h2>What do we actually know now?</h2>' +
      '<div class="card"><div class="ledger">' +
        '<div><h3 style="margin-top:0">What you can now say</h3><ul class="yes">' +
          '<li>There are two kinds of charge</li>' +
          '<li>Charge can be moved from one object to another — that is the model we are using</li>' +
          '<li>Same kinds push apart. Different kinds pull together</li>' +
          '<li>The simple story is that one object lost what the other gained</li>' +
          '<li>Neutral means balanced, not empty</li>' +
        '</ul></div>' +
        '<div><h3 style="margin-top:0">What you cannot yet say</h3><ul class="no">' +
          '<li>What is carrying the charge</li>' +
          '<li>Whether charge comes in tiniest possible bits</li>' +
          '<li>Why some materials give charge and others take it</li>' +
          '<li>Why a balloon that nobody rubbed gets pulled in at all — that is the next investigation</li>' +
        '</ul></div>' +
      '</div></div>' +
      '<div class="card accent"><p style="margin:0">Remember the balloon from the packet. Nobody rubbed it, and it still came closer. <strong>That hole is the next investigation.</strong></p></div>' +
      '<p>Write the two-kinds idea in one sentence, for someone who was not here.</p>' +
      '<textarea data-field="retell" placeholder="In one sentence…">' + O.esc(S.retell) + '</textarea>' +
      O.quoteWhy('Your first reason, before any of this:', S.p1why) +
      '<div class="card warn"><p style="margin:0"><strong>If you already knew a word for what carries the charge</strong> — ask how two balloons could possibly have shown you that. They could not. That answer came from somewhere else.</p></div>' +
      O.recordBar() +
      O.actions('<a class="btn primary" href="e4.html">Why did the packet balloon come in? →</a>' +
        '<a class="btn" href="../models.html">See what you built</a>' +
        '<button class="btn ghost" data-restart>Run E1 again</button>');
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

  O.bind(document, {
    go: go,
    pick: pick,
    lock: lock,
    field: field,
    restart: restart
  });

  window.OV_E1 = { STEPS: STEPS, SCREEN: SCREEN, pairGap: F.pairGap, miniGap: F.miniGap, render: render };
  render();
})();
