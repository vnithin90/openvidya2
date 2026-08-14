/* E3 — How does one charge know the other is there? */
(function () {
  'use strict';
  var O = window.OV;
  var F = O.figures;

  var STEPS = ['entry', 'encounter', 'p1', 'p2', 'p3', 'map', 'judge', 'settle', 'explain', 'maths', 'ledger'];
  var PHASE = {
    entry: 0, encounter: 0,
    p1: 1, p2: 1, p3: 1,
    map: 2,
    judge: 3, settle: 3,
    explain: 4, maths: 4, ledger: 4
  };
  var PHASE_NAMES = ['Question', 'Predict', 'No measure', 'Judge', 'Model'];

  var POS = [
    { id: 'N', label: 'above, same distance' },
    { id: 'E', label: 'to the right, same distance' },
    { id: 'S', label: 'below, same distance' },
    { id: 'W', label: 'to the left, same distance' },
    { id: 'Ef', label: 'to the right, further out' },
    { id: 'Wf', label: 'to the left, further out' }
  ];
  var DIRS = [
    { id: 'out', label: 'away' },
    { id: 'in', label: 'toward' },
    { id: 'left', label: 'left' },
    { id: 'right', label: 'right' }
  ];

  var STORY_A = 'Even after you take the second ball away, that spot can still push. The second ball only feels what is already waiting at that spot.';
  var STORY_B = 'Once you take the second ball away, that spot cannot push. A push only happens when both balls are there.';

  function blank() {
    return {
      step: 'entry',
      p1why: '', p1locked: false,
      map: {}, maplocked: false,
      timing: null, timinglocked: false,
      judge: null, judgelocked: false, judgeNudge: false, judgeFirst: null,
      decide: null, decidelocked: false
    };
  }

  var S = O.load('e3', blank);
  function persist() { O.save('e3', S); }
  function go(step) { S.step = step; persist(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function pick(field, val) {
    if (field.indexOf('map:') === 0) {
      if (S.maplocked) return;
      var id = field.slice(4);
      S.map[id] = val;
      persist(); render();
      return;
    }
    if (field === 'judge' && S.judgelocked) return;
    if (field === 'timing' && S.timinglocked) return;
    if (field === 'decide' && S.decidelocked) return;
    S[field] = val;
    persist(); render();
  }
  function lock(field) {
    if (field === 'p1' && S.p1why.trim().length >= 4) S.p1locked = true;
    if (field === 'map' && mapDone()) S.maplocked = true;
    if (field === 'timing' && S.timing) S.timinglocked = true;
    if (field === 'judge' && S.judge) {
      if (!S.judgeNudge && S.judge !== 'neither') {
        S.judgeFirst = S.judge;
        S.judgeNudge = true;
        S.judge = null;
      } else {
        S.judgelocked = true;
      }
    }
    if (field === 'decide' && S.decide) S.decidelocked = true;
    persist(); render();
  }
  function field(name, value) {
    S[name] = value;
    persist();
    var lock = document.querySelector('[data-lock="p1"]');
    if (lock) lock.disabled = S.p1why.trim().length < 4;
  }
  function restart() {
    if (confirm('Start E3 again?')) { O.clear('e3'); S = blank(); persist(); render(); }
  }
  function mapDone() {
    for (var i = 0; i < POS.length; i++) if (!S.map[POS[i].id]) return false;
    return true;
  }

  var SCREEN = {};

  SCREEN.entry = function () {
    return '<p class="kicker">Investigation E3 · Electricity · deeper</p>' +
      '<h1>How does one charge know the other is there?</h1>' +
      '<p class="lead">In E2 two balls pushed without touching. Nobody asked how.</p>' +
      '<div class="card quiet"><p style="margin:0"><strong>You will need nothing.</strong> No balloons. No bench. A pencil and your judgment. Some questions are not settled by measuring harder.</p></div>' +
      '<p class="small muted">Best after E2. Harder than E1 — older students, or a slow conversation. You can continue anyway.</p>' +
      O.actions(O.btnGo('encounter', 'Begin'));
  };

  SCREEN.encounter = function () {
    return '<p class="kicker">The question</p>' +
      '<h2>Every push you have ever given needed contact.</h2>' +
      F.e3Gap() +
      '<p>You lean on a door — your hand is on the door. You kick a ball — your foot touches it.</p>' +
      '<p><strong>Not this one.</strong> In E2 the balls pushed without touching. The air is not doing any pushing you can see.</p>' +
      '<p>Some people say the push is still there if you take the air away. We will not pump the air out here. That claim is not a measurement in this room.</p>' +
      '<div class="card accent"><p style="margin:0">That is strange. Let it stay strange for a moment.</p></div>' +
      O.actions(O.btnGo('entry', 'Back', true, 'ghost') + O.btnGo('p1', 'One question first'));
  };

  SCREEN.p1 = function () {
    var body = '<p class="kicker">Prediction 1 of 3 · <span class="ptag">thought experiment</span></p>' +
      '<h2>Take the second ball away.</h2>' +
      F.e3EmptyPoint() +
      '<p>A charged ball hangs on its own. You bring a second charged ball to a point 10 cm away. It is pushed. Now take that second ball <strong>completely out of the room</strong>.</p>' +
      '<p><strong>What, if anything, do you think is at that point now?</strong></p>' +
      '<textarea data-field="p1why"' + (S.p1locked ? ' disabled' : '') + ' placeholder="I think…">' + O.esc(S.p1why) + '</textarea>' +
      '<p class="small muted">In your own words. You will see this again after you look at the map. There is no list — the wording you reach for is part of the answer.</p>';
    if (S.p1locked) {
      body += O.lockedBox('Locked', S.p1why || '(left blank)');
      body += O.lookAround();
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('p2', 'Next'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('p1', 'Commit', S.p1why.trim().length >= 4));
    return body;
  };

  SCREEN.p2 = function () {
    var rows = '';
    for (var i = 0; i < POS.length; i++) {
      var p = POS[i];
      rows += '<div class="maprow"><span class="maplab">' + p.label + '</span><div class="mapdirs">';
      for (var j = 0; j < DIRS.length; j++) {
        var d = DIRS[j];
        var on = S.map[p.id] === d.id;
        rows += '<button type="button" class="bin' + (on ? ' on' : '') + '"' + (S.maplocked ? ' disabled' : '') +
          ' role="radio" aria-checked="' + (on ? 'true' : 'false') + '"' +
          ' data-pick="map:' + p.id + '" data-val="' + d.id + '">' + d.label + '</button>';
      }
      rows += '</div></div>';
    }
    var body = '<p class="kicker">Prediction 2 of 3</p>' +
      '<h2>Six places. Which way would a small ball be pushed?</h2>' +
      F.e3Map(S.map) +
      '<p>One charged ball, fixed. At each mark, imagine a small ball with <strong>the same kind of charge</strong>. Pick a direction. The picture updates.</p>' +
      '<div class="mapgrid">' + rows + '</div>';
    if (S.maplocked) body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('p3', 'One more'));
    else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('map', 'Commit my map', mapDone()) +
      '<span class="small muted">' + (mapDone() ? 'Locks.' : 'All six first.') + '</span>');
    return body;
  };

  SCREEN.p3 = function () {
    var body = '<p class="kicker">Prediction 3 of 3 · <span class="ptag">this lesson will not answer it</span></p>' +
      '<h2>Now shake one of them.</h2>' +
      F.e3Timing() +
      '<p>Two charged balls, a metre apart. You suddenly jerk the left one sideways. <strong>When does the right one find out?</strong></p>' +
      O.choices('timing', [
        { id: 'instant', label: 'Immediately — the moment I move it' },
        { id: 'delay', label: 'After a delay, however small' },
        { id: 'unsure', label: 'I do not think I can say' }
      ], S.timing, S.timinglocked);
    if (S.timinglocked) {
      body += '<div class="card warn"><p style="margin:0"><strong>Nothing in this lesson answers that</strong>, and nothing you can build at school will either. Hold the thought. It comes back when two stories about the empty spot need a test they actually disagree on.</p></div>';
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('map', 'So what have we got?'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('timing', 'Commit', !!S.timing));
    return body;
  };

  SCREEN.map = function () {
    return '<p class="kicker">What the map is, and is not</p>' +
      '<h2>Look at what you drew.</h2>' +
      F.e3Map(S.map) +
      '<div class="card warn"><p style="margin:0"><strong>We did not measure this map today.</strong> There is a way to do it: fix one charge, carry a small charged ball, write the push. We have not done that. These arrows are what you imagined, not a reading from a ruler. The rail says “No measure” on purpose.</p></div>' +
      '<p>Most people draw arrows pointing away everywhere, shorter further out. Whether that is right is a bench question. Suppose it is exactly right.</p>' +
      O.quoteWhy('Your first answer, before any of this:', S.p1why) +
      '<div class="card accent"><p style="margin:0"><strong>Look at the arrow you drew above the ball.</strong> How did you decide which way it points? You put a ball there — in your head. Every arrow on this map was drawn that way. So the map never told you what is at an empty spot. It told you what would happen if the spot were <em>not</em> empty.</p></div>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('judge', 'Two students disagree'));
  };

  SCREEN.judge = function () {
    var choiceBlock = O.choices('judge', [
      { id: 'A', label: 'A. That spot can still push.' },
      { id: 'B', label: 'B. That spot cannot push.' },
      { id: 'neither', label: 'Neither. Both would draw the same arrows.' }
    ], S.judge, S.judgelocked);
    if (S.judgeNudge && !S.judgelocked) {
      return '<p class="kicker">Judgment · look again</p>' +
        '<h2>Would the arrows come out different?</h2>' +
        F.e3Map(S.map) +
        '<div class="card quiet"><p style="margin:0">You picked A or B — that the empty spot can still push, or that it cannot. Give both students the same six places. Do they draw different arrows, or the same ones?</p></div>' +
        choiceBlock +
        '<p class="small muted">Your first pick is still recorded. You can keep it, or change your mind.</p>' +
        O.actions(O.btnBack(STEPS, S.step) + O.btnLock('judge', 'Commit again', !!S.judge));
    }
    var body = '<p class="kicker">Judgment</p>' +
      '<h2>Two students, one map. Same six arrows.</h2>' +
      F.e3Stories() +
      '<div class="models">' +
        '<div class="model-card static"><span class="tag">Student A</span><p>“' + STORY_A + '”</p></div>' +
        '<div class="model-card static"><span class="tag">Student B</span><p>“' + STORY_B + '”</p></div>' +
      '</div>' +
      '<p>They disagree about the empty spot. They agree about which way a second ball would be pushed.</p>' +
      '<p class="small muted">Unlike the comb and paper — where the second comb could decide — a still map may not be able to choose.</p>' +
      choiceBlock;
    if (S.judgelocked) {
      var right = S.judge === 'neither';
      body += '<div class="card ' + (right ? 'accent' : 'warn') + '"><p style="margin:0">' +
        (right
          ? '<strong>Neither.</strong> Give both students the same six places. They draw the same arrows. The arrows cannot say who is right, because both stories say a second ball would be pushed the same way.'
          : '<strong>Look again.</strong> A says the empty spot can still push. B says it cannot. The arrows only show what happens when a second ball <em>is</em> there. So they cannot choose.') +
        '</p></div>';
      if (S.judgeFirst && S.judgeFirst !== S.judge) {
        body += '<p class="small muted">You changed your mind after looking at the arrows again. That is different from being told.</p>';
      }
      body += O.lookAround();
      body += O.actions(O.btnBack(STEPS, S.step) + O.btnGo('settle', 'Then what would settle it?'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('judge', 'Commit my judgment', !!S.judge));
    return body;
  };

  SCREEN.settle = function () {
    var body = '<p class="kicker">After the judgment</p>' +
      '<h2>What kind of observation could tell them apart?</h2>' +
      F.e3Timing() +
      O.choices('decide', [
        { id: 'closer', label: 'Measure at more positions, much closer in' },
        { id: 'stronger', label: 'Use a much bigger charge' },
        { id: 'moving', label: 'Shake one ball and time when the other one moves' },
        { id: 'bigger', label: 'Repeat it in a far larger room' }
      ], S.decide, S.decidelocked);
    if (S.decidelocked) {
      var ok = S.decide === 'moving';
      body += '<div class="card ' + (ok ? 'accent' : 'warn') + '">' +
        '<p style="margin-top:0"><strong>Move the left ball. Time when the right ball feels it.</strong></p>' +
        '<p>More arrows, a bigger charge, or a bigger room do not help. A and B already agree on those <em>still</em> pictures.</p>' +
        '<p>If the right ball feels the move <em>later</em>, the spot in between had to change first. That is A: the empty spots can still push, one after another, until the push arrives.</p>' +
        '<p>If the right ball feels it <em>at the same time</em>, nothing in between had to change. That is B: a push only happens when both balls are there.</p>' +
        '<p style="margin-bottom:0">A wait only tells you the push is <em>not instant</em>. It does not tell you <em>what is in the empty air</em>. You will not time it here. Across a metre the wait is the time light takes to go a metre.</p></div>' +
        '<div class="then-now"><div><span class="lab">At prediction three you said</span><strong>' +
          (S.timing === 'instant' ? 'Immediately' : S.timing === 'delay' ? 'After a delay' : S.timing === 'unsure' ? 'I cannot say' : '—') +
        '</strong></div><div><span class="lab">What that fits</span><strong>' +
          (S.timing === 'delay' ? 'A. The empty spots change one after another.' : S.timing === 'instant' ? 'B. A push only happens when both balls are there.' : 'Still open.') +
        '</strong></div></div>' +
        O.actions(O.btnBack(STEPS, S.step) + O.btnGo('explain', 'A name for later'));
    } else body += O.actions(O.btnBack(STEPS, S.step) + O.btnLock('decide', 'Commit', !!S.decide));
    return body;
  };

  SCREEN.explain = function () {
    return '<p class="kicker">Explanation</p>' +
      '<h2>What you showed, and a name for later.</h2>' +

      '<h3>1. Nothing is touching</h3>' +
      F.e3Gap() +
      '<p>Charges can push with nothing touching. That is strange. You already saw it.</p>' +

      '<h3>2. Still arrows cannot decide A against B</h3>' +
      F.e3Stories() +
      '<p>Give both students the same six places. They draw the same arrows. The still map cannot say who is right.</p>' +

      '<h3>3. A sudden move and a clock</h3>' +
      F.e3Timing() +
      '<p>That is a test they do not both pass. This lesson does not do that test.</p>' +

      '<h3>4. A name for later</h3>' +
      F.e3EmptyPoint() +
      '<p>Physics still writes a rule for each empty spot: how a small charge would be pushed if you put one there. That rule is called the <strong>electric field</strong>. The name is not a prize the arrows won.</p>' +

      '<h3>5. Why keep the name</h3>' +
      '<div class="card quiet"><p style="margin-top:0">Three reasons. Only the first is anything like what you did today.</p>' +
        '<ol style="margin-bottom:0">' +
          '<li>Each ball only has to feel <em>its own place</em>. It does not have to reach across the gap.</li>' +
          '<li>Later in the course you will move a charge. The other one does wait. A can allow a wait: the empty spots change one after another. B, as written, cannot: if a push only happens when both balls are there, there is nothing in between that needs time.</li>' +
          '<li>Later still, a change can keep going after the charge that started it has stopped. Light will need that. You have not seen that today.</li>' +
        '</ol></div>' +
      '<p class="small muted">Reasons two and three are promises for later. Today’s still map did not show them.</p>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('maths', 'Write it down'));
  };

  SCREEN.maths = function () {
    O.earn('field');
    return '<p class="kicker">A shorter way to write it</p>' +
      '<h2>One line, and two things left out on purpose.</h2>' +
      '<p>Your arrows depend on how much charge you imagined putting at each point. A bigger test ball would be pushed harder everywhere. Divide it out.</p>' +
      '<div class="eq">E  =  F / q<sub>test</sub>' +
        '<span class="hint">The push, divided by the size of whatever you used to measure it. A property of the <em>place</em>, not of the pair.</span></div>' +
      '<div class="card quiet"><p style="margin-top:0"><strong>Two things are not here, on purpose.</strong></p>' +
        '<p><strong>No formula for how E falls with distance.</strong> That was E2’s question, and E2 could not settle 1/r² against 1/r³ either.</p>' +
        '<p style="margin-bottom:0"><strong>No field lines.</strong> You chose six arrows. Joining them into continuous curves adds a claim about the space between the six positions that nothing here supports.</p></div>' +
      '<p class="small muted">This is the <strong>field</strong> idea you built. It is on My models in this tab.</p>' +
      O.actions(O.btnBack(STEPS, S.step) + O.btnGo('ledger', 'What do we know now?'));
  };

  SCREEN.ledger = function () {
    O.earn('field');
    return '<p class="kicker">Investigation complete</p>' +
      '<h2>What do we know now?</h2>' +
      '<div class="card"><div class="ledger">' +
        '<div><h3 style="margin-top:0">What you can now say</h3><ul class="yes">' +
          '<li>The question exists — no contact, and still a force, is strange</li>' +
          '<li>A still map cannot tell you if an empty spot can already push</li>' +
          '<li>A sudden move and a clock would be a test the two stories disagree on</li>' +
          '<li>That “I cannot tell from this” can be a conclusion, not a failure</li>' +
        '</ul></div>' +
        '<div><h3 style="margin-top:0">What you cannot yet say</h3><ul class="no">' +
          '<li>That the field is “real stuff.” Nothing here could</li>' +
          '<li>That your map is even correct — nobody measured it today</li>' +
          '<li>How the field falls off with distance</li>' +
          '<li>Whether the delay is real, or how long it is</li>' +
        '</ul></div>' +
      '</div></div>' +
      O.quoteWhy('Your very first answer, before any of this:', S.p1why) +
      '<p>Read it again. You do not have to have been “wrong.” The useful thing is whether you can now say what your answer was assuming.</p>' +
      O.recordBar() +
      O.actions('<a class="btn primary" href="../models.html">See what you built</a>' +
        '<a class="btn" href="../index.html">Home</a>' +
        (O.models().indexOf('polarisation') < 0
          ? '<a class="btn" href="e4.html">Still open: the packet balloon →</a>'
          : '') +
        '<button class="btn ghost" data-restart>Run E3 again</button>');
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
  window.OV_E3 = { STEPS: STEPS, SCREEN: SCREEN };
  render();
})();
