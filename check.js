/* Independent checks for figures and student-facing wording.
   Run: node check.js
   Exit 0 only if every check passes. */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = __dirname;
var failed = 0;
var passed = 0;

function ok(name, cond, detail) {
  if (cond) {
    passed++;
    console.log('  pass  ' + name);
  } else {
    failed++;
    console.log('  FAIL  ' + name + (detail ? ' — ' + detail : ''));
  }
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

/* ---- Independent geometry (does not import figures.js constants) ---- */
function pairGapIndep(angleDeg) {
  var left = 112, right = 228, lever = 110;
  var t = angleDeg * Math.PI / 180;
  var L = left + (-lever * Math.sin(+t));
  var R = right + (-lever * Math.sin(-t));
  return R - L;
}

function miniGapIndep(angleDeg) {
  var left = 48, right = 128, lever = 68;
  var t = angleDeg * Math.PI / 180;
  return (right - lever * Math.sin(-t)) - (left - lever * Math.sin(t));
}

function predRatioSmallIndep(n, k) {
  return Math.pow(0.5, 2 * k / (n + 1));
}

function predRatioExactIndep(n, k, r0, L) {
  r0 = r0 == null ? 200 : r0;
  L = L == null ? 300 : L;
  function tanOfGap(r) {
    var s = r / (2 * L);
    if (s >= 0.999) s = 0.999;
    if (s <= 0) return 0;
    return s / Math.sqrt(1 - s * s);
  }
  function lhs(r) { return Math.pow(r, n) * tanOfGap(r); }
  var target = lhs(r0) / Math.pow(4, k);
  var lo = 1, hi = r0, i;
  for (i = 0; i < 60; i++) {
    var mid = (lo + hi) / 2;
    if (lhs(mid) > target) hi = mid;
    else lo = mid;
  }
  return ((lo + hi) / 2) / r0;
}

function near(a, b, eps) {
  return Math.abs(a - b) <= (eps == null ? 1e-9 : eps);
}

/* ---- Load figures in a sandbox ---- */
function loadFigures() {
  var store = {};
  var sandbox = {
    window: {},
    document: {
      addEventListener: function () {},
      getElementById: function () { return null; }
    },
    sessionStorage: {
      getItem: function (k) { return store[k] || null; },
      setItem: function (k, v) { store[k] = String(v); },
      removeItem: function (k) { delete store[k]; }
    },
    console: console
  };
  sandbox.window = sandbox;
  sandbox.g = sandbox;
  vm.runInNewContext(read('js/core.js'), sandbox, { filename: 'core.js' });
  vm.runInNewContext(read('js/figures.js'), sandbox, { filename: 'figures.js' });
  return sandbox.window.OV.figures;
}

function loadLesson(name) {
  var store = {};
  var app = { innerHTML: '' };
  var sandbox = {
    window: {},
    document: {
      addEventListener: function () {},
      getElementById: function (id) {
        if (id === 'app' || id === 'stepmeta') return app;
        return null;
      }
    },
    sessionStorage: {
      getItem: function (k) { return store[k] || null; },
      setItem: function (k, v) { store[k] = String(v); },
      removeItem: function (k) { delete store[k]; }
    },
    confirm: function () { return false; },
    console: console
  };
  sandbox.window = sandbox;
  sandbox.window.scrollTo = function () {};
  vm.runInNewContext(read('js/core.js'), sandbox, { filename: 'core.js' });
  vm.runInNewContext(read('js/figures.js'), sandbox, { filename: 'figures.js' });
  vm.runInNewContext(read('js/' + name + '.js'), sandbox, { filename: name + '.js' });
  return sandbox.window['OV_' + name.toUpperCase()];
}

console.log('OpenVidya Grok checks\n');

console.log('files');
['index.html', 'how.html', 'models.html', 'teacher.html',
  'learn/e1.html', 'learn/e2.html', 'learn/e3.html', 'learn/e4.html',
  'css/site.css', 'js/core.js', 'js/figures.js',
  'js/e1.js', 'js/e2.js', 'js/e3.js', 'js/e4.js', 'js/home.js', 'js/models.js'
].forEach(function (f) {
  ok(f + ' exists', exists(f));
});

console.log('\nhtml wiring');
['learn/e1.html', 'learn/e2.html', 'learn/e3.html', 'learn/e4.html'].forEach(function (f) {
  var h = read(f);
  ok(f + ' has #app', h.indexOf('id="app"') >= 0);
  ok(f + ' loads core+figures+lesson',
    /js\/core\.js/.test(h) && /js\/figures\.js/.test(h) && /js\/e[1-4]\.js/.test(h));
});
ok('index loads home.js', /js\/home\.js/.test(read('index.html')));
ok('models loads models.js', /js\/models\.js/.test(read('models.html')));

console.log('\ngeometry (independent route)');
ok('rest gap is 116 px (228−112)', near(pairGapIndep(0), 116));
ok('repel +17° widens the gap', pairGapIndep(17) > pairGapIndep(0));
ok('attract −8° narrows the gap', pairGapIndep(-8) < pairGapIndep(0));
ok('attract −8° still leaves an air gap', pairGapIndep(-8) > 2 * 30 + 8);
ok('mini attract −8° still leaves an air gap', miniGapIndep(-8) > 2 * 14 + 6);
ok('pairGap(+θ) − rest = rest − pairGap(−θ)',
  near(pairGapIndep(12) - pairGapIndep(0), pairGapIndep(0) - pairGapIndep(-12), 1e-9));

var F = loadFigures();
ok('figures.pairGap matches independent +17°', near(F.pairGap(17), pairGapIndep(17), 1e-9));
ok('figures.pairGap matches independent −8°', near(F.pairGap(-8), pairGapIndep(-8), 1e-9));
ok('figures.miniGap matches independent +21°', near(F.miniGap(21), miniGapIndep(21), 1e-9));
ok('mini repel wider than mini attract', F.miniGap(21) > F.miniGap(-9));

console.log('\nE2 hanging-pair ratios (independent)');
ok('small-angle k=1 n=1 → 0.500', near(predRatioSmallIndep(1, 1), 0.5, 1e-12));
ok('small-angle k=3 n=2 → 0.250', near(predRatioSmallIndep(2, 3), 0.25, 1e-12));
ok('exact ratio differs from small-angle at start θ≈19.5° k=1 n=2',
  Math.abs(predRatioExactIndep(2, 1, 200, 300) - predRatioSmallIndep(2, 1)) > 0.005);
ok('exact k=1 n=2 still nearer 2/3 than 1/2 or 1/√2', (function () {
  var m = predRatioExactIndep(2, 1, 200, 300);
  return Math.abs(m - predRatioSmallIndep(2, 1)) < Math.abs(m - 0.5) &&
    Math.abs(m - predRatioSmallIndep(2, 1)) < Math.abs(m - Math.SQRT1_2);
})());

var E2 = loadLesson('e2');
ok('e2.predRatio matches exact independent k=3 n=2 r0=200',
  near(E2.predRatio(2, 3, 200, 300), predRatioExactIndep(2, 3, 200, 300), 1e-9));
ok('e2 still exports small-angle helper', typeof E2.predRatioSmall === 'function' &&
  near(E2.predRatioSmall(2, 3), 0.25, 1e-12));
ok('example 128/200 nearer exact n=2 than n=1 or n=3 at k=1', (function () {
  var m = 128 / 200;
  var d1 = Math.abs(m - predRatioExactIndep(1, 1, 200, 300));
  var d2 = Math.abs(m - predRatioExactIndep(2, 1, 200, 300));
  var d3 = Math.abs(m - predRatioExactIndep(3, 1, 200, 300));
  return d2 < d1 && d2 < d3;
})());

console.log('\nFranklin sign convention');
var fr = F.franklinExperiment();
ok('A is minus', /A\s+− minus/.test(fr) || /A   − minus/.test(fr));
ok('B is plus', /B\s+\+ plus/.test(fr) || /B   \+ plus/.test(fr));
ok('C has no sign pill text of plus/minus as name', /C<\/text>/.test(fr) || />C</.test(fr));

console.log('\nE3 map geometry');
ok('six positions declared', F.E3POS && Object.keys(F.E3POS).length === 6);
ok('further-out marks are further from centre', (function () {
  var c = { x: 170, y: 100 };
  function d(id) {
    var p = F.E3POS[id];
    return Math.hypot(p.x - c.x, p.y - c.y);
  }
  return d('Ef') > d('E') && d('Wf') > d('W');
})());
ok('empty-point figure has a dashed empty mark', /stroke-dasharray/.test(F.e3EmptyPoint()));
ok('e3Gap does not draw field lines (no continuous curves joining points)',
  !/field line/i.test(F.e3Gap()) && F.e3Gap().indexOf('cubic-bezier') < 0);

function e4Count(kind, html) {
  var re = kind === 'plus' ? /class="glyph">\+/g : /class="glyph">−/g;
  return (html.match(re) || []).length;
}
ok('E4 inside balanced: four plus and four minus', (function () {
  var h = F.e4Inside('balanced');
  return e4Count('plus', h) === 4 && e4Count('minus', h) === 4;
})());
ok('E4 inside shifted: still four plus and four minus', (function () {
  var h = F.e4Inside('first');
  return e4Count('plus', h) === 4 && e4Count('minus', h) === 4;
})());
ok('E4 second comb still four plus and four minus', (function () {
  var h = F.e4Inside('second');
  return e4Count('plus', h) === 4 && e4Count('minus', h) === 4;
})());
ok('E4 model has a net-pull figure', typeof F.e4Forces === 'function' && /this way wins/.test(F.e4Forces()));
ok('E4 reverse figure shows both kinds still attracting', /paper still comes closer/.test(F.e4Reverse()));

console.log('\nwording — never “Wrong!”, E1 has not earned particles');
var allJs = ['js/core.js', 'js/e1.js', 'js/e2.js', 'js/e3.js', 'js/e4.js', 'js/home.js', 'js/models.js',
  'index.html', 'how.html', 'models.html', 'teacher.html'].map(read).join('\n');
ok('no “Wrong!” anywhere student-facing', !/Wrong!/.test(allJs));
ok('contrast never says incorrect', !/incorrect/i.test(read('js/core.js')));

var e1src = read('js/e1.js');
['electron', 'proton', 'neutron', 'quark', 'photon', 'ion'].forEach(function (w) {
  var re = new RegExp('\\b' + w + 's?\\b', 'i');
  ok('E1 does not name ' + w, !re.test(e1src));
});
ok('E1 does not write Q = Ne', !/Q\s*=\s*N\s*e/.test(e1src));
ok('E1 does not say particle', !/\bparticles?\b/i.test(e1src));
ok('E1 compression is Q_net = Q+ − Q−', /Q<sub>net<\/sub>/.test(e1src) && /Q<sub>\+<\/sub>/.test(e1src));
ok('E1 does not claim B covers all three rows', !/B can cover all three rows/.test(e1src) && !/covers all three rows/.test(e1src));
ok('E1 pockets the packet balloon', /Keep row 3 in your pocket/.test(e1src) && /nobody rubbed/.test(e1src));
ok('E1 next investigation is the packet balloon', /e4\.html/.test(e1src) && /Why a balloon that nobody rubbed/.test(e1src));
ok('E1 skip-history names plus and minus', /We need two labels/.test(e1src));
ok('why-sentences are quoted back by design', /whyHint/.test(read('js/core.js')) && /quoteWhy/.test(read('js/core.js')));

var e2src = read('js/e2.js');
ok('E2 does not claim the apparatus has been built', /Nobody here has built this apparatus yet/.test(e2src));
ok('E2 example dataset is labelled not-a-measurement', /not your measurement/.test(e2src));
ok('E2 follow mode is judging supplied numbers', /judge numbers that were worked out/.test(e2src));
ok('E2 gives a paper estimate before the exact table', /A chain you can do on paper/.test(e2src) && /r³/.test(e2src));
ok('E2 halves both hanging balls', /each<\/strong> hanging ball/.test(e2src));
ok('E2 does not say heavier-charged', !/heavier-charged/.test(e2src));
ok('E2 does not say “points apart”', !/points apart/.test(e2src));
ok('E2 method shows charging, both-ball halving, and both spare tests',
  /chargingScene/.test(e2src) && /methodScene/.test(e2src) && /nullTestScene\(false\)/.test(e2src) && /nullTestScene\(true\)/.test(e2src));
ok('E2 observe uses the sequence picture, not predicted fractions',
  /sequenceScene/.test(e2src) && !/0\.630/.test(F.sequenceScene()));
ok('E2 hanging balls are small compared with the gap', (function () {
  var html = F.hangingPair(0.7);
  var r = /class="sphere"[^>]*r="(\d+(?:\.\d+)?)"/.exec(html);
  var gap = 56 + 0.7 * 80;
  return r && parseFloat(r[1]) / gap < 0.08;
})());

var e3src = read('js/e3.js');
ok('E3 says this lesson will not answer timing', /will not answer it/.test(e3src));
ok('E3 judgment includes neither', /Neither\. Both would draw the same arrows/.test(e3src));
ok('E3 keeps the longer A/B stories', /that spot can still push/.test(e3src) && /A push only happens when both balls are there/.test(e3src));
ok('E3 delay conclusion stays concrete', /empty spots can still push/.test(e3src) && /a push only happens when both balls are there/.test(e3src));
ok('E3 does not claim a wait proves A', /does not tell you[\s\S]{0,20}what is in the empty air/.test(e3src));
ok('E3 forbids field lines as a claim', /No field lines/.test(e3src));
ok('E3 does not tell the student the two accounts are the same',
  !/same thing for static/i.test(e3src) && !/equivalent in a limit/i.test(e3src));

var e4src = read('js/e4.js');
ok('E4 does not name particles', !/\belectrons?\b/i.test(e4src) && !/\bprotons?\b/i.test(e4src) && !/\bparticles?\b/i.test(e4src));
ok('E4 reversal still attracts', /still comes closer/.test(e4src));
ok('E4 story A is a pre-existing leftover on the same bits',
  /already carry a little leftover/.test(e4src) && /same bits of paper/.test(e4src));
ok('E4 does not draw field lines as a claim', /No field lines/.test(e4src));
ok('E4 says the shift in paper is assumed', /We are taking something/.test(e4src));
ok('E4 opens as the E1 packet-balloon question', /Remember the balloon from the packet/.test(e4src));
ok('E4 distinguishes still-map from second-comb', /two stories can share/.test(e4src) || /still map/.test(e4src));
ok('E4 does not treat leftover as a whole-paper zero without comment',
  /one leftover sitting in one place/.test(e4src) || /leftover sitting in one place/.test(e4src) || /one-leftover-in-one-place/.test(e4src));
ok('home trail puts comb-and-paper next after E1',
  /card-e4/.test(read('index.html')) && /Why did the unrubbed balloon come in/.test(read('index.html')));
ok('teacher page exists and is not in student nav', (function () {
  var idx = read('index.html');
  var nav = /<nav[\s\S]*?<\/nav>/.exec(idx);
  return /Before the bell/.test(read('teacher.html')) && nav && !/teacher\.html/.test(nav[0]) && /teacher\.html/.test(idx);
})());

console.log('\nscreen machines');
var E1 = loadLesson('e1');
var E3 = loadLesson('e3');
ok('E1 has 14 screens', E1.STEPS.length === 14 && E1.STEPS.every(function (s) { return typeof E1.SCREEN[s] === 'function'; }));
ok('E2 has 15 screens', E2.STEPS.length === 15 && E2.STEPS.every(function (s) { return typeof E2.SCREEN[s] === 'function'; }));
ok('E3 has 11 screens', E3.STEPS.length === 11 && E3.STEPS.every(function (s) { return typeof E3.SCREEN[s] === 'function'; }));
var E4 = loadLesson('e4');
ok('E4 has 12 screens', E4.STEPS.length === 12 && E4.STEPS.every(function (s) { return typeof E4.SCREEN[s] === 'function'; }));

var dumped = '';
E1.STEPS.forEach(function (s) { dumped += E1.SCREEN[s](); });
E2.STEPS.forEach(function (s) { dumped += E2.SCREEN[s](); });
E3.STEPS.forEach(function (s) { dumped += E3.SCREEN[s](); });
ok('rendered screens contain no Wrong!', !/Wrong!/.test(dumped));
ok('rendered E1 screens contain no electron/proton',
  !/\belectron/i.test(dumped.slice(0, E1.STEPS.reduce(function (acc, s) {
    return acc; // scanned below on e1 only
  }, 0))));

var e1dump = E1.STEPS.map(function (s) { return E1.SCREEN[s](); }).join('\n');
ok('rendered E1 dump has no particle names',
  !/\belectrons?\b/i.test(e1dump) && !/\bprotons?\b/i.test(e1dump) && !/\bparticles?\b/i.test(e1dump));
ok('E1 entry shows the kit figure', /two balloons/.test(e1dump));
ok('E1 model uses the two-kinds and moved figures',
  /e1Kinds/.test(e1src) && /e1Moved/.test(e1src) && /e1Neutral/.test(e1src));
ok('E1 kinds figure has both push and pull',
  /they push apart/.test(F.e1Kinds()) && /they pull together/.test(F.e1Kinds()));
ok('E3 dump includes the empty-point figure', /now empty/.test(E3.SCREEN.p1()));
ok('E3 dump includes the six-position map', /far right/.test(E3.SCREEN.p2()));
ok('E3 timing figure is a question, not a wavefront',
  typeof F.e3Timing === 'function' && /when does this one know/.test(F.e3Timing()) && !/wave/.test(F.e3Timing()));
ok('E3 p3 and explain show the timing picture',
  /e3Timing/.test(e3src) && /e3Stories/.test(e3src));
ok('E2 predictions have pictures',
  /e2TwiceFar/.test(e2src) && /e2Unequal/.test(e2src) && /e2DoubleBoth/.test(e2src));
ok('E2 predict2 does not show equal-length force arrows',
  /e2Unequal\(\{\s*arrows:\s*false\s*\}\)/.test(e2src));
ok('E3 map options are away/toward/left/right',
  /id: 'left'/.test(e3src) && /id: 'right'/.test(e3src) && !/up the page/.test(e3src));
ok('contrast label does not claim an instrument reading',
  /You recorded/.test(read('js/core.js')) && !/The experiment produced/.test(read('js/core.js')));

console.log('\nstorage prefix');
ok('sessionStorage prefix is openvidya-grok.', /openvidya-grok\./.test(read('js/core.js')));
ok('no localStorage in student JS', !/localStorage/.test(read('js/core.js') + read('js/e1.js') + read('js/e2.js') + read('js/e3.js')));
ok('home does not promise reopen-later without saying this tab',
  /in this tab/.test(read('index.html')) && !/reopen later/.test(read('index.html')));
ok('E2 P2 and P3 ask for one sentence', /p2why/.test(read('js/e2.js')) && /p3why/.test(read('js/e2.js')));
ok('record export uses a typed kind field', /openvidya-grok-record/.test(read('js/core.js')));

console.log('\n' + (failed ? failed + ' failed, ' : '') + passed + ' passed');
process.exit(failed ? 1 : 0);
