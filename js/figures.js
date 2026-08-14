/* Checkable SVG figures.
   Sign convention for hanging pairs (same trig the checker recomputes):
     SVG rotate(t) on a downward lever (0,+L) shifts horizontally by dx = -L sin(t).
     LEFT balloon must move left when they REPEL  => t = +angle
     RIGHT balloon must move right when they REPEL => t = -angle
   Therefore angle > 0 means repulsion (gap widens). */
(function (g) {
  'use strict';
  var esc = g.OV.esc;

  /* Pivots far enough that an attract lean still leaves an air gap.
     Each large balloon is 60 px wide (rx 30). Centers must stay > 60 + gap. */
  var PAIR = { left: 112, right: 228, lever: 110, viewW: 340, rx: 30 };
  var MINI = { left: 48, right: 128, lever: 68, pivot: 10, rx: 14 };

  function pairGap(angleDeg) {
    var t = angleDeg * Math.PI / 180;
    var left = PAIR.left + (-PAIR.lever * Math.sin(+t));
    var right = PAIR.right + (-PAIR.lever * Math.sin(-t));
    return right - left;
  }

  function miniGap(angleDeg) {
    var t = angleDeg * Math.PI / 180;
    return (MINI.right - MINI.lever * Math.sin(-t)) - (MINI.left - MINI.lever * Math.sin(t));
  }

  function balloonLimb(sign, angle, label, faded) {
    var rot = sign * angle;
    return '<g class="swing" style="transform:rotate(' + rot + 'deg)">' +
      '<line class="thread" x1="0" y1="14" x2="0" y2="86"/>' +
      '<path class="knot" d="M0 84 l5 9 h-10 z"/>' +
      '<path class="' + (faded ? 'balloon-plain faded' : 'balloon-plain') + '" ' +
        'd="M0 92 C 24 92, 30 112, 30 124 C 30 142, 16 154, 0 154 C -16 154, -30 142, -30 124 C -30 112, -24 92, 0 92 Z"/>' +
      '</g>' +
      (label ? '<text x="0" y="182" text-anchor="middle" class="scene-label-txt">' + esc(label) + '</text>' : '');
  }

  function pairScene(opts) {
    var o = opts || {};
    var a = o.angle == null ? 0 : o.angle;
    var alt = a > 0 ? 'Two balloons hanging on threads, swung apart from each other'
            : a < 0 ? 'Two balloons hanging on threads, leaning in towards each other'
                    : 'Two balloons hanging straight down on threads, side by side';
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + alt + '">' +
      '<line x1="50" y1="14" x2="290" y2="14" stroke="#c8d3d7" stroke-width="3" stroke-linecap="round"/>' +
      '<g transform="translate(' + PAIR.left + ',0)">' + balloonLimb(+1, a, o.leftLabel, false) + '</g>' +
      '<g transform="translate(' + PAIR.right + ',0)">' + balloonLimb(-1, a, o.rightLabel, !!o.rightFaded) + '</g>' +
      '</svg></div>';
  }

  function hairCap(cx, cy, r) {
    return '<path class="hair-mass" d="M' + (cx - r - 1) + ' ' + cy +
      ' C ' + (cx - r - 1) + ' ' + (cy - r * 1.25) + ', ' + (cx + r + 1) + ' ' + (cy - r * 1.25) +
      ', ' + (cx + r + 1) + ' ' + cy +
      ' C ' + (cx + r * 0.55) + ' ' + (cy - r * 0.62) + ', ' + (cx - r * 0.55) + ' ' + (cy - r * 0.62) +
      ', ' + (cx - r - 1) + ' ' + cy + ' Z"/>';
  }

  function hairScene(opts) {
    var o = opts || {};
    var lift = o.lift == null ? 0 : o.lift;
    var cx = 118, cy = 150, r = 40;
    var bx = 232, by = 74;
    var strands = '';
    var N = 9;
    for (var i = 0; i < N; i++) {
      var deg = -168 + (i * (138 / (N - 1)));
      var a = deg * Math.PI / 180;
      var bxp = cx + r * Math.cos(a);
      var byp = cy + r * Math.sin(a);
      var len = 30 + (i % 2) * 5;
      var natX = bxp + len * Math.cos(a) * 0.55;
      var natY = byp + len * Math.sin(a) * 0.55 + 16;
      var dx = bx - bxp, dy = by - byp;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      var pullX = bxp + (dx / d) * len;
      var pullY = byp + (dy / d) * len;
      var tipX = natX + (pullX - natX) * lift;
      var tipY = natY + (pullY - natY) * lift;
      var ctrlX = bxp + (tipX - bxp) * 0.45 + (lift * 5);
      var ctrlY = byp + (tipY - byp) * 0.45 + (1 - lift) * 7;
      strands += '<path class="hair" d="M' + bxp.toFixed(1) + ' ' + byp.toFixed(1) +
        ' Q' + ctrlX.toFixed(1) + ' ' + ctrlY.toFixed(1) +
        ' ' + tipX.toFixed(1) + ' ' + tipY.toFixed(1) + '"/>';
    }
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A balloon held above a head, hair rising toward it when lifted">' +
      '<g transform="translate(' + bx + ',' + (by - 46) + ')">' +
        '<line class="thread" x1="0" y1="-16" x2="0" y2="-2"/>' +
        '<path class="knot" d="M0 -4 l5 9 h-10 z"/>' +
        '<path class="balloon-plain" d="M0 4 C 22 4, 28 22, 28 34 C 28 50, 15 61, 0 61 C -15 61, -28 50, -28 34 C -28 22, -22 4, 0 4 Z"/>' +
      '</g>' +
      '<path class="skin" d="M78 200 C 78 172, 96 162, 118 162 C 140 162, 158 172, 158 200 Z"/>' +
      '<circle class="skin" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>' +
      '<circle class="eye" cx="134" cy="146" r="2.6"/>' +
      '<g class="hairset">' + strands + '</g>' +
      '<text x="118" y="196" text-anchor="middle" class="scene-label-txt">' + esc(o.headLabel || 'your hair') + '</text>' +
      '<text x="232" y="20" text-anchor="middle" class="scene-label-txt">' + esc(o.balloonLabel || 'rubbed balloon') + '</text>' +
      '</svg></div>';
  }

  function miniLimb(sign, angle) {
    return '<g class="swing" style="transform:rotate(' + (sign * angle) + 'deg)">' +
      '<line class="thread" x1="0" y1="' + MINI.pivot + '" x2="0" y2="60"/>' +
      '<ellipse class="balloon-plain" cx="0" cy="78" rx="14" ry="17"/>' +
      '</g>';
  }

  function miniHead() {
    var hx = 130, hy = 76, hr = 20;
    var strands = '';
    for (var i = 0; i < 7; i++) {
      var a = (-176 + i * 17) * Math.PI / 180;
      var rx = hx + hr * Math.cos(a), ry = hy + hr * Math.sin(a);
      var tx = rx - 20 - i * 0.8, ty = ry - 3 - i;
      strands += '<path class="hair" style="stroke-width:1.4" d="M' + rx.toFixed(1) + ' ' + ry.toFixed(1) +
        ' Q' + ((rx + tx) / 2 - 1).toFixed(1) + ' ' + (((ry + ty) / 2) - 5).toFixed(1) +
        ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + '"/>';
    }
    return '<g><path class="skin" d="M104 120 C 104 102, 116 96, 130 96 C 144 96, 156 102, 156 120 Z"/>' +
      '<circle class="skin" cx="' + hx + '" cy="' + hy + '" r="' + hr + '"/>' +
      hairCap(hx, hy, hr) +
      '<circle class="eye" cx="119" cy="74" r="1.7"/></g><g class="hairset">' + strands + '</g>';
  }

  function miniScene(kind) {
    var a = (kind === 'pair') ? 21 : -8;
    var right = (kind === 'hair')
      ? miniHead()
      : '<g transform="translate(' + MINI.right + ',0)">' + miniLimb(-1, a) + '</g>';
    var alt = (kind === 'pair') ? 'Two balloons swung apart'
            : (kind === 'hair') ? 'Hair rising toward a balloon'
                                : 'Two balloons leaning together';
    return '<svg class="mini" viewBox="0 0 176 125" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + alt + '">' +
      '<line x1="20" y1="10" x2="150" y2="10" stroke="#c8d3d7" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g transform="translate(' + MINI.left + ',0)">' + miniLimb(+1, a) + '</g>' + right +
      '</svg>';
  }

  function cancellationScene() {
    var cells = '';
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 5; c++) {
        var x = 52 + c * 58, y = 48 + r * 42;
        cells += '<g>' +
          '<line x1="' + (x - 12) + '" y1="' + y + '" x2="' + (x + 12) + '" y2="' + y + '" stroke="#dfe6e8" stroke-width="1.4"/>' +
          '<circle cx="' + (x - 12) + '" cy="' + y + '" r="11" fill="#2c6aa0"/>' +
          '<text x="' + (x - 12) + '" y="' + (y + 5) + '" text-anchor="middle" class="glyph">+</text>' +
          '<circle cx="' + (x + 12) + '" cy="' + y + '" r="11" fill="#c24a38"/>' +
          '<text x="' + (x + 12) + '" y="' + (y + 5) + '" text-anchor="middle" class="glyph">−</text>' +
          '</g>';
      }
    }
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="An object holding equal amounts of both kinds of charge, paired and cancelling">' +
      '<rect x="16" y="18" width="308" height="104" rx="14" fill="#fff" stroke="#dfe6e8" stroke-width="2"/>' +
      '<text x="170" y="136" text-anchor="middle" class="scene-label-txt">one object · nothing has been taken out</text>' +
      cells + '</svg></div>';
  }

  function apparatusScene() {
    function bal(x) {
      return '<g transform="translate(' + x + ',0)">' +
        '<line class="thread" x1="0" y1="14" x2="0" y2="40"/>' +
        '<ellipse class="balloon-plain" cx="0" cy="58" rx="15" ry="18"/></g>';
    }
    return '<div class="stage"><svg class="scene" style="max-width:330px" viewBox="0 0 320 118" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two balloons, a reel of thread, and hair">' +
      '<line x1="34" y1="14" x2="126" y2="14" stroke="#c8d3d7" stroke-width="2.4" stroke-linecap="round"/>' +
      bal(58) + bal(102) +
      '<g transform="translate(176,0)">' +
        '<rect x="-20" y="34" width="40" height="10" rx="3" fill="#c8d3d7"/>' +
        '<rect x="-20" y="72" width="40" height="10" rx="3" fill="#c8d3d7"/>' +
        '<rect x="-14" y="42" width="28" height="32" fill="#e8eef0"/>' +
        '<line class="thread" x1="14" y1="52" x2="30" y2="66"/>' +
      '</g>' +
      '<path class="skin" d="M226 100 C 226 86, 236 80, 250 80 C 264 80, 274 86, 274 100 Z"/>' +
      '<circle class="skin" cx="250" cy="62" r="19"/>' + hairCap(250, 62, 19) +
      '<text x="80" y="113" text-anchor="middle" class="scene-label-txt">two balloons</text>' +
      '<text x="176" y="113" text-anchor="middle" class="scene-label-txt">thread</text>' +
      '<text x="250" y="113" text-anchor="middle" class="scene-label-txt">dry hair</text>' +
      '</svg></div>';
  }

  function franklinPortrait() {
    var wisp = '';
    for (var i = 0; i < 3; i++) {
      var y = 116 + i * 20;
      wisp += '<path class="fr-strand" d="M62 ' + y + ' C 52 ' + (y + 8) + ', 48 ' + (y + 16) + ', 50 ' + (y + 26) + '"/>' +
              '<path class="fr-strand" d="M138 ' + y + ' C 148 ' + (y + 8) + ', 152 ' + (y + 16) + ', 150 ' + (y + 26) + '"/>';
    }
    return '<svg class="portrait" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration, not a likeness: high forehead, side hair, oval spectacles">' +
      '<path class="fr-coat" d="M26 240 C 30 202, 58 184, 100 184 C 142 184, 170 202, 174 240 Z"/>' +
      '<path class="fr-fur" d="M44 200 C 56 190, 62 206, 74 196 C 84 188, 88 202, 100 202 C 112 202, 116 188, 126 196 C 138 206, 144 190, 156 200 C 142 186, 122 178, 100 178 C 78 178, 58 186, 44 200 Z"/>' +
      '<path class="skin" d="M87 150 h26 v24 c0 5 -26 5 -26 0 Z"/>' +
      '<path class="fr-hair" d="M63 96 C 46 106, 40 140, 44 174 C 54 182, 70 180, 74 170 C 66 146, 64 118, 72 100 Z"/>' +
      '<path class="fr-hair" d="M137 96 C 154 106, 160 140, 156 174 C 146 182, 130 180, 126 170 C 134 146, 136 118, 128 100 Z"/>' +
      '<g>' + wisp + '</g>' +
      '<path class="skin" d="M100 40 C 128 40, 141 62, 141 92 C 141 114, 138 130, 130 142 C 122 154, 112 160, 100 160 C 88 160, 78 154, 70 142 C 62 130, 59 114, 59 92 C 59 62, 72 40, 100 40 Z"/>' +
      '<path class="fr-line" d="M70 92 C 76 88, 86 88, 92 91"/>' +
      '<path class="fr-line" d="M108 91 C 114 88, 124 88, 130 92"/>' +
      '<g class="fr-spec"><ellipse cx="81" cy="104" rx="11" ry="8.5"/><ellipse cx="119" cy="104" rx="11" ry="8.5"/><line x1="92" y1="104" x2="108" y2="104"/><line x1="70" y1="101" x2="61" y2="98"/><line x1="130" y1="101" x2="139" y2="98"/></g>' +
      '<path class="fr-line" d="M100 108 C 103 118, 106 126, 98 129"/>' +
      '<path class="fr-line" d="M88 140 C 94 144, 106 144, 112 140"/>' +
      '</svg>';
  }

  function franklinExperiment() {
    function person(x, drop, name, sign, note) {
      var hy = 66 + drop, feet = 182 + drop;
      var pillY = feet + 24, w = sign ? 84 : 46;
      var cls = sign === '+' ? 'plus' : (sign === '-' ? 'minus' : 'none');
      var txt = sign ? name + '   ' + (sign === '+' ? '+ plus' : '− minus') : name;
      return '<g>' +
        '<circle class="skin" cx="' + x + '" cy="' + hy + '" r="13"/>' +
        '<path class="fr-coat" d="M' + (x - 13) + ' ' + (hy + 13) + ' h26 v52 h-26 Z"/>' +
        '<line class="limb" x1="' + (x - 11) + '" y1="' + (feet - 43) + '" x2="' + (x - 10) + '" y2="' + feet + '"/>' +
        '<line class="limb" x1="' + (x + 11) + '" y1="' + (feet - 43) + '" x2="' + (x + 10) + '" y2="' + feet + '"/>' +
        '<rect class="pill ' + cls + '" x="' + (x - w / 2) + '" y="' + pillY + '" width="' + w + '" height="21" rx="10.5"/>' +
        '<text x="' + x + '" y="' + (pillY + 15) + '" text-anchor="middle" class="pill-txt">' + txt + '</text>' +
        (note ? '<text x="' + x + '" y="' + (pillY + 36) + '" text-anchor="middle" class="scene-label-txt">' + esc(note) + '</text>' : '') +
        '</g>';
    }
    function wax(x) {
      return '<g><rect x="' + (x - 26) + '" y="182" width="52" height="14" rx="3" class="wax"/>' +
        '<text x="' + x + '" y="192" text-anchor="middle" class="wax-txt">wax</text></g>';
    }
    function spark(x1, y1, x2, y2) {
      var mx = (x1 + x2) / 2;
      return '<path class="spark" d="M' + x1 + ' ' + y1 + ' L' + (mx - 2) + ' ' + (y1 - 9) +
        ' L' + (mx + 2) + ' ' + (y2 + 3) + ' L' + x2 + ' ' + (y2 - 7) + '"/>';
    }
    return '<div class="stage"><svg class="scene" style="max-width:540px" viewBox="0 0 400 276" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three people: A minus rubbing a glass tube on wax, B plus drawing a spark, C on the floor">' +
      '<line x1="8" y1="196" x2="392" y2="196" stroke="#dfe6e8" stroke-width="2"/>' +
      wax(200) + wax(320) +
      person(70, 14, 'C', '', 'on the floor') +
      person(200, 0, 'A', '-', 'rubs the tube') +
      person(320, 0, 'B', '+', 'draws the spark') +
      '<rect x="218" y="100" width="76" height="13" rx="6.5" class="tube"/>' +
      '<text x="256" y="92" text-anchor="middle" class="scene-label-txt">glass tube</text>' +
      '<line class="limb" x1="211" y1="82" x2="224" y2="104"/>' +
      '<line class="limb" x1="312" y1="82" x2="303" y2="105"/>' +
      spark(294, 108, 304, 108) +
      '<path class="flow" d="M334 44 Q 205 2 74 42"/>' +
      '<text x="205" y="16" text-anchor="middle" class="flow-txt">B gives a spark to C</text>' +
      '<path class="flow" d="M82 60 Q 132 40 182 56"/>' +
      '<text x="132" y="78" text-anchor="middle" class="flow-txt">C gives one to A</text>' +
      '</svg></div>';
  }

  /* E2. Balls drawn small vs the gap (about 1/20), so the picture does not
     flatter the point-charge idea the lesson later depends on. */
  function e2Arrow(x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= L; dy /= L;
    var px = -dy, py = dx;
    return '<line class="force" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>' +
      '<path class="arrowhead" d="M' + x2 + ' ' + y2 +
      ' L' + (x2 - dx * 7 + px * 3.4).toFixed(1) + ' ' + (y2 - dy * 7 + py * 3.4).toFixed(1) +
      ' L' + (x2 - dx * 7 - px * 3.4).toFixed(1) + ' ' + (y2 - dy * 7 - py * 3.4).toFixed(1) + ' Z"/>';
  }

  function hangingPair(gapFrac) {
    var gfrac = gapFrac == null ? 0.7 : gapFrac;
    var mid = 200, susY = 20, by = 168, R = 6;
    var gap = 56 + gfrac * 80;
    var lx = mid - gap / 2, rx = mid + gap / 2;
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two small metal balls hanging from one point, held apart. The gap is what you read with a ruler.">' +
      '<line class="stand-bar" x1="120" y1="' + susY + '" x2="280" y2="' + susY + '"/>' +
      '<circle class="pivot" cx="' + mid + '" cy="' + susY + '" r="3.5"/>' +
      '<line class="thread" x1="' + mid + '" y1="' + susY + '" x2="' + lx + '" y2="' + by + '"/>' +
      '<line class="thread" x1="' + mid + '" y1="' + susY + '" x2="' + rx + '" y2="' + by + '"/>' +
      '<circle class="sphere" cx="' + lx + '" cy="' + by + '" r="' + R + '"/>' +
      '<circle class="sphere" cx="' + rx + '" cy="' + by + '" r="' + R + '"/>' +
      '<line class="dim" x1="' + lx + '" y1="' + (by + R + 10) + '" x2="' + rx + '" y2="' + (by + R + 10) + '"/>' +
      '<line class="dim" x1="' + lx + '" y1="' + (by + R + 6) + '" x2="' + lx + '" y2="' + (by + R + 14) + '"/>' +
      '<line class="dim" x1="' + rx + '" y1="' + (by + R + 6) + '" x2="' + rx + '" y2="' + (by + R + 14) + '"/>' +
      '<text x="' + mid + '" y="' + (by + R + 26) + '" text-anchor="middle" class="scene-label-txt">the gap you read</text>' +
      '<text x="' + mid + '" y="224" text-anchor="middle" class="scene-label-txt">they look the same — you cannot see the charge</text>' +
      '</svg></div>';
  }

  function balanceScene() {
    var sx = 130, sy = 22, th = 20 * Math.PI / 180, L = 148;
    var bx = sx + L * Math.sin(th), by = sy + L * Math.cos(th);
    return '<div class="stage"><svg class="scene" viewBox="0 0 380 248" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="One hanging ball with three arrows: the electric push sideways, the weight straight down, and the thread pulling back along the thread">' +
      '<line class="stand-bar" x1="70" y1="' + sy + '" x2="190" y2="' + sy + '"/>' +
      '<circle class="pivot" cx="' + sx + '" cy="' + sy + '" r="3.5"/>' +
      '<line class="axis" x1="' + sx + '" y1="' + sy + '" x2="' + sx + '" y2="' + (by + 20) + '"/>' +
      '<line class="thread" x1="' + sx + '" y1="' + sy + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '"/>' +
      '<circle class="sphere" cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="7"/>' +
      e2Arrow(bx + 10, by, bx + 68, by) +
      '<text x="' + (bx + 40).toFixed(1) + '" y="' + (by - 10) + '" text-anchor="middle" class="scene-label-txt">the push</text>' +
      e2Arrow(bx, by + 10, bx, by + 52) +
      '<text x="' + (bx + 8) + '" y="' + (by + 44) + '" class="scene-label-txt">weight</text>' +
      e2Arrow(bx - 6, by - 8, bx - 36, by - 44) +
      '<text x="' + (bx - 58).toFixed(1) + '" y="' + (by - 46) + '" text-anchor="middle" class="scene-label-txt">thread</text>' +
      '<line class="dim" x1="' + sx + '" y1="' + (by + 64) + '" x2="' + bx.toFixed(1) + '" y2="' + (by + 64) + '"/>' +
      '<text x="' + ((sx + bx) / 2).toFixed(1) + '" y="' + (by + 78) + '" text-anchor="middle" class="scene-label-txt">how far out it hangs</text>' +
      '</svg></div>';
  }

  function conductionScene() {
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 186" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Left: touching a charged metal pair makes the balls fall together. Right: touching one patch of a rubbed balloon leaves the rest still working.">' +
      '<text x="96" y="18" text-anchor="middle" class="fig-head">metal balls</text>' +
      '<circle class="pivot" cx="96" cy="32" r="2.6"/>' +
      '<line class="thread" x1="96" y1="32" x2="90" y2="108"/>' +
      '<line class="thread" x1="96" y1="32" x2="102" y2="108"/>' +
      '<circle class="sphere" cx="89.5" cy="108" r="5.5"/>' +
      '<circle class="sphere" cx="102.5" cy="108" r="5.5"/>' +
      e2Arrow(44, 126, 80, 114) +
      '<text x="42" y="124" text-anchor="end" class="scene-label-txt">finger</text>' +
      '<text x="96" y="148" text-anchor="middle" class="scene-label-txt">touch once —</text>' +
      '<text x="96" y="164" text-anchor="middle" class="scene-label-txt">the pair falls together</text>' +
      '<line class="divider" x1="200" y1="14" x2="200" y2="174"/>' +
      '<text x="300" y="18" text-anchor="middle" class="fig-head">rubbed balloon</text>' +
      '<line class="thread" x1="300" y1="28" x2="300" y2="58"/>' +
      '<path class="knot" d="M300 56 l4 7 h-8 z"/>' +
      '<g transform="translate(300,-8) scale(0.7)">' +
        '<path class="balloon-plain" d="M0 92 C 24 92, 30 112, 30 124 C 30 142, 16 154, 0 154 C -16 154, -30 142, -30 124 C -30 112, -24 92, 0 92 Z"/>' +
      '</g>' +
      e2Arrow(242, 116, 274, 104) +
      '<text x="240" y="112" text-anchor="end" class="scene-label-txt">finger</text>' +
      '<text x="300" y="148" text-anchor="middle" class="scene-label-txt">touch one patch —</text>' +
      '<text x="300" y="164" text-anchor="middle" class="scene-label-txt">the rest still works</text>' +
      '</svg></div>';
  }

  function chargingScene() {
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 206" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Left: uncharged, the two balls hang together and a rubbed rod is stroked across them. Right: charged, they have swung apart.">' +
      '<text x="100" y="18" text-anchor="middle" class="fig-head">uncharged — they touch</text>' +
      '<line class="stand-bar" x1="52" y1="32" x2="148" y2="32"/>' +
      '<circle class="pivot" cx="100" cy="32" r="3"/>' +
      '<line class="thread" x1="100" y1="32" x2="94" y2="136"/>' +
      '<line class="thread" x1="100" y1="32" x2="106" y2="136"/>' +
      '<circle class="sphere" cx="94" cy="136" r="6"/>' +
      '<circle class="sphere" cx="106" cy="136" r="6"/>' +
      '<rect class="rod" x="24" y="146" width="64" height="9" rx="4.5" transform="rotate(-18 55 150)"/>' +
      '<text x="50" y="178" text-anchor="middle" class="scene-label-txt">rubbed rod</text>' +
      '<text x="100" y="196" text-anchor="middle" class="scene-label-txt">stroke it across both</text>' +
      e2Arrow(168, 96, 228, 96) +
      '<text x="300" y="18" text-anchor="middle" class="fig-head">charged — they swing apart</text>' +
      '<line class="stand-bar" x1="252" y1="32" x2="348" y2="32"/>' +
      '<circle class="pivot" cx="300" cy="32" r="3"/>' +
      '<line class="thread" x1="300" y1="32" x2="265" y2="132"/>' +
      '<line class="thread" x1="300" y1="32" x2="335" y2="132"/>' +
      '<circle class="sphere" cx="265" cy="132" r="6"/>' +
      '<circle class="sphere" cx="335" cy="132" r="6"/>' +
      '<text x="300" y="196" text-anchor="middle" class="scene-label-txt">they share, then the share stays</text>' +
      '</svg></div>';
  }

  function methodScene() {
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 188" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two hanging balls, each touched from the outside by its own clean spare">' +
      '<line class="stand-bar" x1="130" y1="18" x2="270" y2="18"/>' +
      '<circle class="pivot" cx="200" cy="18" r="3.5"/>' +
      '<line class="thread" x1="200" y1="18" x2="156" y2="128"/>' +
      '<line class="thread" x1="200" y1="18" x2="244" y2="128"/>' +
      '<circle class="sphere" cx="156" cy="134" r="6"/>' +
      '<circle class="sphere" cx="244" cy="134" r="6"/>' +
      '<circle class="sphere open" cx="96" cy="134" r="6"/>' +
      '<circle class="sphere open" cx="304" cy="134" r="6"/>' +
      '<line class="handle" x1="52" y1="150" x2="90" y2="136" stroke="#8a9692" stroke-width="2"/>' +
      '<line class="handle" x1="348" y1="150" x2="310" y2="136" stroke="#8a9692" stroke-width="2"/>' +
      e2Arrow(112, 134, 142, 134) +
      e2Arrow(288, 134, 258, 134) +
      '<text x="96" y="168" text-anchor="middle" class="scene-label-txt">clean spare</text>' +
      '<text x="200" y="168" text-anchor="middle" class="scene-label-txt">both hanging balls</text>' +
      '<text x="304" y="168" text-anchor="middle" class="scene-label-txt">clean spare</text>' +
      '<text x="200" y="184" text-anchor="middle" class="scene-label-txt">one round = both balls, each with its own spare</text>' +
      '</svg></div>';
  }

  function nullTestScene(wrong) {
    var mid = 200, susY = 18, by = 128, gap = 88, R = 6;
    var lx = mid - gap / 2, rx = mid + gap / 2;
    var sx = wrong ? mid : lx - 52;
    var sy = wrong ? by + 40 : by;
    var alt = wrong
      ? 'A spare held below the pair, off the line joining them — the wrong place'
      : 'A spare held on the line joining the two balls, outside the pair — the right place';
    return '<div class="stage"><svg class="scene" viewBox="0 0 400 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + alt + '">' +
      '<line class="stand-bar" x1="120" y1="' + susY + '" x2="280" y2="' + susY + '"/>' +
      '<circle class="pivot" cx="' + mid + '" cy="' + susY + '" r="3.5"/>' +
      '<line class="thread" x1="' + mid + '" y1="' + susY + '" x2="' + lx + '" y2="' + by + '"/>' +
      '<line class="thread" x1="' + mid + '" y1="' + susY + '" x2="' + rx + '" y2="' + by + '"/>' +
      (wrong ? '' : '<line class="axis" x1="' + (lx - 70) + '" y1="' + by + '" x2="' + (rx + 16) + '" y2="' + by + '"/>') +
      '<circle class="sphere" cx="' + lx + '" cy="' + by + '" r="' + R + '"/>' +
      '<circle class="sphere" cx="' + rx + '" cy="' + by + '" r="' + R + '"/>' +
      '<circle class="sphere ' + (wrong ? 'bad' : 'ok') + '" cx="' + sx + '" cy="' + sy + '" r="' + R + '"/>' +
      (wrong
        ? '<text x="' + sx + '" y="' + (sy + 22) + '" text-anchor="middle" class="bad-txt">off the line</text>' +
          '<text x="' + sx + '" y="' + (sy + 36) + '" text-anchor="middle" class="bad-txt">every spare looks clean</text>'
        : '<text x="' + sx + '" y="' + (sy + 24) + '" text-anchor="middle" class="ok-txt">on the line,</text>' +
          '<text x="' + sx + '" y="' + (sy + 38) + '" text-anchor="middle" class="ok-txt">about 5 cm outside</text>') +
      '</svg></div>';
  }

  function sequenceScene() {
    /* Qualitative only — they get closer. No predicted fractions. */
    var gaps = [70, 50, 36, 24];
    var labs = ['start', '1 halving', '2 halvings', '3 halvings'];
    var cells = '';
    for (var k = 0; k < 4; k++) {
      var cx = 50 + k * 98, w = gaps[k];
      cells += '<g transform="translate(' + cx + ',0)">' +
        '<circle class="pivot" cx="0" cy="14" r="2.5"/>' +
        '<line class="thread" x1="0" y1="14" x2="' + (-w / 2) + '" y2="96"/>' +
        '<line class="thread" x1="0" y1="14" x2="' + (w / 2) + '" y2="96"/>' +
        '<circle class="sphere" cx="' + (-w / 2) + '" cy="96" r="4"/>' +
        '<circle class="sphere" cx="' + (w / 2) + '" cy="96" r="4"/>' +
        '<text x="0" y="120" text-anchor="middle" class="scene-label-txt">' + labs[k] + '</text>' +
        '</g>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 136" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Four pictures of the hanging pair, each closer together than the last as the charge is halved">' +
      cells + '</svg></div>';
  }

  function productScene() {
    function mini(x, lab) {
      var w = 70;
      return '<g transform="translate(' + x + ',0)">' +
        '<circle class="pivot" cx="0" cy="14" r="2.5"/>' +
        '<line class="thread" x1="0" y1="14" x2="' + (-w / 2) + '" y2="96"/>' +
        '<line class="thread" x1="0" y1="14" x2="' + (w / 2) + '" y2="96"/>' +
        '<circle class="sphere" cx="' + (-w / 2) + '" cy="96" r="5"/>' +
        '<circle class="sphere" cx="' + (w / 2) + '" cy="96" r="5"/>' +
        '<text x="0" y="120" text-anchor="middle" class="scene-label-txt">' + lab + '</text></g>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two arrangements: half and half, and all and a quarter, hanging at the same gap">' +
      mini(96, 'half and half') +
      mini(264, 'all and a quarter') +
      '<line class="dim" x1="150" y1="96" x2="210" y2="96"/>' +
      '<text x="180" y="88" text-anchor="middle" class="scene-label-txt">same gap</text>' +
      '</svg></div>';
  }

  function shareScene() {
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two identical metal balls touch, then they are moved apart. They look the same.">' +
      '<text x="88" y="20" text-anchor="middle" class="fig-head">they touch</text>' +
      '<circle class="sphere" cx="70" cy="78" r="16"/>' +
      '<circle class="sphere" cx="102" cy="78" r="16"/>' +
      e2Arrow(150, 78, 198, 78) +
      '<text x="300" y="20" text-anchor="middle" class="fig-head">then they separate</text>' +
      '<circle class="sphere" cx="268" cy="78" r="16"/>' +
      '<circle class="sphere" cx="332" cy="78" r="16"/>' +
      '<text x="200" y="136" text-anchor="middle" class="scene-label-txt">same size, same metal — they still look the same</text>' +
      '</svg></div>';
  }

  function lawChart(preds, measured) {
    var X0 = 50, X1 = 350, Y = 58;
    var vs = preds.map(function (p) { return p.v; });
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
    var pad = (hi - lo) * 0.28;
    var a = lo - pad, b = hi + pad;
    function px(v) { return X0 + ((v - a) / (b - a)) * (X1 - X0); }
    var ticks = '';
    for (var i = 0; i < preds.length; i++) {
      var x = px(preds[i].v);
      ticks += '<line class="dim" x1="' + x.toFixed(1) + '" y1="' + (Y - 16) + '" x2="' + x.toFixed(1) + '" y2="' + (Y + 16) + '"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + (Y - 22) + '" text-anchor="middle" class="scene-label-txt">' + preds[i].name + '</text>' +
        '<text x="' + x.toFixed(1) + '" y="' + (Y + 30) + '" text-anchor="middle" class="scene-label-txt">' + preds[i].v.toFixed(3) + '</text>';
    }
    var you = '';
    if (measured != null && isFinite(measured)) {
      var xm = Math.max(X0 - 8, Math.min(X1 + 8, px(measured)));
      you = '<path class="arrowhead" d="M' + xm.toFixed(1) + ' ' + (Y + 40) +
        ' L' + (xm - 6).toFixed(1) + ' ' + (Y + 52) +
        ' L' + (xm + 6).toFixed(1) + ' ' + (Y + 52) + ' Z"/>' +
        '<text x="' + xm.toFixed(1) + '" y="' + (Y + 66) + '" text-anchor="middle" class="scene-label-txt">yours ' + measured.toFixed(3) + '</text>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 136" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A number line showing what each candidate rule predicts for the gap ratio, with your number marked">' +
      '<line class="stand-bar" x1="' + X0 + '" y1="' + Y + '" x2="' + X1 + '" y2="' + Y + '"/>' +
      ticks + you + '</svg></div>';
  }

  function e3Gap() {
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two charged balls with empty space between them">' +
      '<circle cx="90" cy="70" r="22" fill="#b8c4c8" stroke="#5c6b66" stroke-width="2"/>' +
      '<circle cx="250" cy="70" r="22" fill="#b8c4c8" stroke="#5c6b66" stroke-width="2"/>' +
      '<line x1="122" y1="70" x2="218" y2="70" stroke="#c08a3e" stroke-dasharray="5 5" stroke-width="1.6"/>' +
      '<text x="170" y="58" text-anchor="middle" class="scene-label-txt">nothing touching</text>' +
      '<text x="170" y="122" text-anchor="middle" class="scene-label-txt">and still a push</text>' +
      '</svg></div>';
  }

  function e3EmptyPoint() {
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="One charged ball and an empty marked point a short way to its right">' +
      '<circle cx="110" cy="70" r="20" fill="#b8c4c8" stroke="#5c6b66" stroke-width="2"/>' +
      '<circle cx="230" cy="70" r="18" fill="none" stroke="#a86b2d" stroke-width="1.8" stroke-dasharray="4 3"/>' +
      '<text x="110" y="112" text-anchor="middle" class="scene-label-txt">still there</text>' +
      '<text x="230" y="112" text-anchor="middle" class="scene-label-txt">the point — now empty</text>' +
      '<text x="170" y="140" text-anchor="middle" class="scene-label-txt">the second ball has left the room</text>' +
      '</svg></div>';
  }

  function e3Arrow(x, y, dir, cx, cy) {
    var dx, dy;
    if (dir === 'out') { dx = x - cx; dy = y - cy; }
    else if (dir === 'in') { dx = cx - x; dy = cy - y; }
    else if (dir === 'up' || dir === 'left') { dx = dir === 'up' ? 0 : -1; dy = dir === 'up' ? -1 : 0; }
    else if (dir === 'right') { dx = 1; dy = 0; }
    else if (dir === 'down') { dx = 0; dy = 1; }
    else { dx = -(y - cy); dy = x - cx; }
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= len; dy /= len;
    var L = 16;
    var x2 = x + dx * L, y2 = y + dy * L;
    var px = -dy, py = dx;
    return '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#0e4d4a" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
      ' L' + (x2 - dx * 6 + px * 3.5).toFixed(1) + ' ' + (y2 - dy * 6 + py * 3.5).toFixed(1) +
      ' L' + (x2 - dx * 6 - px * 3.5).toFixed(1) + ' ' + (y2 - dy * 6 - py * 3.5).toFixed(1) +
      ' Z" fill="#0e4d4a"/>';
  }

  var E3POS = {
    N:  { x: 170, y: 36,  lab: 'above' },
    E:  { x: 248, y: 100, lab: 'right' },
    S:  { x: 170, y: 164, lab: 'below' },
    W:  { x: 92,  y: 100, lab: 'left' },
    Ef: { x: 300, y: 100, lab: 'far right' },
    Wf: { x: 40,  y: 100, lab: 'far left' }
  };

  function e3Map(map) {
    map = map || {};
    var cx = 170, cy = 100;
    var marks = '';
    for (var id in E3POS) {
      if (!Object.prototype.hasOwnProperty.call(E3POS, id)) continue;
      var p = E3POS[id];
      marks += '<circle cx="' + p.x + '" cy="' + p.y + '" r="7" fill="#fffcf7" stroke="#0e4d4a" stroke-width="1.6"/>';
      marks += '<text x="' + p.x + '" y="' + (p.y - 12) + '" text-anchor="middle" class="scene-label-txt">' + p.lab + '</text>';
      if (map[id]) marks += e3Arrow(p.x, p.y, map[id], cx, cy);
    }
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A charged ball with six marked positions around it">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="18" fill="#b8c4c8" stroke="#5c6b66" stroke-width="2"/>' +
      '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" class="scene-label-txt" style="fill:#1a2321">fixed</text>' +
      marks +
      '</svg></div>';
  }

  function e4Comb(x, y, label) {
    var teeth = '';
    for (var i = 0; i < 5; i++) {
      teeth += '<rect x="' + (x + 6 + i * 8) + '" y="' + (y + 36) + '" width="4" height="14" rx="1" fill="#3d4a46"/>';
    }
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="46" height="38" rx="4" fill="#5c6b66"/>' +
      teeth +
      (label ? '<text x="' + (x + 23) + '" y="' + (y - 8) + '" text-anchor="middle" class="scene-label-txt">' + esc(label) + '</text>' : '') +
      '</g>';
  }

  function e4Scrap(x, y, lift) {
    var rot = lift ? -18 : 8;
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + rot + ')">' +
      '<rect x="-11" y="-7" width="22" height="14" rx="2" fill="#f4efe6" stroke="#a86b2d" stroke-width="1.2"/>' +
      '</g>';
  }

  function e4Kit() {
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A comb and small bits of paper">' +
      e4Comb(70, 46, '') +
      e4Scrap(210, 88, false) +
      e4Scrap(242, 96, false) +
      e4Scrap(274, 86, false) +
      '<text x="93" y="128" text-anchor="middle" class="scene-label-txt">a dry comb</text>' +
      '<text x="242" y="128" text-anchor="middle" class="scene-label-txt">bits of dry paper</text>' +
      '</svg></div>';
  }

  function e4CombPaper(lift) {
    var scraps = lift
      ? e4Scrap(188, 78, true) + e4Scrap(214, 92, true) + e4Scrap(242, 84, true)
      : e4Scrap(200, 108, false) + e4Scrap(232, 116, false) + e4Scrap(264, 110, false);
    var alt = lift
      ? 'Bits of paper lifted toward a comb, not touching it'
      : 'A comb held near bits of paper lying still';
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + alt + '">' +
      e4Comb(48, 40, lift ? 'rubbed comb' : 'comb') +
      scraps +
      '<text x="170" y="140" text-anchor="middle" class="scene-label-txt">' +
        (lift ? 'they jump toward it. they need not touch' : 'the paper has not been rubbed') +
      '</text></svg></div>';
  }

  function e4Reverse() {
    function panel(x, lab) {
      return '<g transform="translate(' + x + ',0)">' +
        e4Comb(18, 36, lab) +
        e4Scrap(92, 70, true) +
        e4Scrap(118, 82, true) +
        '<text x="80" y="132" text-anchor="middle" class="scene-label-txt">paper still comes closer</text></g>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two panels: first comb and second comb. In both, paper moves toward the comb.">' +
      panel(10, 'first comb') +
      '<line class="divider" x1="200" y1="16" x2="200" y2="136"/>' +
      panel(210, 'second comb') +
      '</svg></div>';
  }

  function e4Dot(x, y, plus) {
    /* Same two shapes as E1 (circle / square). Plus and minus sit inside once those names exist. */
    if (plus) {
      return '<circle cx="' + x + '" cy="' + y + '" r="8" fill="#2c6aa0"/>' +
        '<text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" class="glyph">+</text>';
    }
    return '<rect x="' + (x - 7.5) + '" y="' + (y - 7.5) + '" width="15" height="15" fill="#c24a38"/>' +
      '<text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" class="glyph">−</text>';
  }

  /* mode: balanced | towardComb | first | second
     Charge never leaves the paper. Four minus and four plus always.
     Polarised pictures split each pair: one kind nearer the comb, one farther. */
  function e4Inside(mode) {
    var sep = 7;
    var nearIsPlus = false;
    var showComb = true;
    var combLab = 'comb';
    var cap = 'all the marks stay inside the paper';
    if (mode === 'towardComb' || mode === 'first') {
      sep = 18;
      nearIsPlus = false;
      combLab = 'first comb';
      cap = 'near side is pulled toward the comb. far side is pushed away';
    } else if (mode === 'towardRight' || mode === 'second') {
      sep = 18;
      nearIsPlus = true;
      combLab = 'second comb';
      cap = 'the two sides have swapped. near side is still pulled toward this comb';
    }
    var marks = '';
    var spots = [[208, 72], [268, 72], [208, 112], [268, 112]];
    for (var i = 0; i < spots.length; i++) {
      var nx = spots[i][0] - sep, fx = spots[i][0] + sep, y = spots[i][1];
      if (nearIsPlus) {
        marks += e4Dot(nx, y, true) + e4Dot(fx, y, false);
      } else {
        marks += e4Dot(nx, y, false) + e4Dot(fx, y, true);
      }
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A comb beside a paper. Charge marks stay inside the paper.">' +
      (showComb ? e4Comb(28, 58, combLab) : '') +
      '<rect x="140" y="40" width="236" height="96" rx="10" fill="#fffcf7" stroke="#a86b2d" stroke-width="1.6"/>' +
      '<text x="180" y="32" text-anchor="middle" class="scene-label-txt">near</text>' +
      '<text x="336" y="32" text-anchor="middle" class="scene-label-txt">far</text>' +
      marks +
      '<text x="200" y="164" text-anchor="middle" class="scene-label-txt">' + cap + '</text>' +
      '</svg></div>';
  }

  function e4Forces() {
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 168" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Near pull toward the comb is a long arrow. Far push is a short arrow. A net arrow points to the comb.">' +
      e4Comb(28, 48, 'comb') +
      '<rect x="140" y="36" width="236" height="72" rx="10" fill="#fffcf7" stroke="#a86b2d" stroke-width="1.6"/>' +
      e4Dot(176, 72, false) +
      e4Dot(340, 72, true) +
      e2Arrow(168, 72, 118, 72) +
      '<text x="142" y="60" text-anchor="middle" class="ok-txt">near pull</text>' +
      e2Arrow(348, 72, 378, 72) +
      '<text x="368" y="60" text-anchor="middle" class="scene-label-txt">far</text>' +
      e2Arrow(300, 132, 160, 132) +
      '<text x="230" y="154" text-anchor="middle" class="fig-head">this way wins — the paper moves to the comb</text>' +
      '</svg></div>';
  }

  function kindDot(x, y, a) {
    if (a) {
      return '<circle cx="' + x + '" cy="' + y + '" r="7" fill="#2c6aa0"/>';
    }
    return '<rect x="' + (x - 6.5) + '" y="' + (y - 6.5) + '" width="13" height="13" fill="#c24a38"/>';
  }

  function e1Kinds() {
    function obj(cx, leftoverA) {
      return '<rect x="' + (cx - 28) + '" y="48" width="56" height="56" rx="10" fill="#fffcf7" stroke="#5c6b66" stroke-width="1.6"/>' +
        kindDot(cx - 10, 68, leftoverA) + kindDot(cx + 10, 68, leftoverA) + kindDot(cx, 88, leftoverA);
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Left: two objects with the same kind push apart. Right: two objects with different kinds pull together.">' +
      '<text x="100" y="20" text-anchor="middle" class="fig-head">same kind</text>' +
      obj(48, true) + obj(152, true) +
      e2Arrow(20, 76, 4, 76) +
      e2Arrow(180, 76, 196, 76) +
      '<text x="100" y="132" text-anchor="middle" class="scene-label-txt">they push apart</text>' +
      '<line class="divider" x1="200" y1="16" x2="200" y2="136"/>' +
      '<text x="300" y="20" text-anchor="middle" class="fig-head">different kinds</text>' +
      obj(248, true) + obj(352, false) +
      e2Arrow(276, 76, 310, 76) +
      e2Arrow(324, 76, 290, 76) +
      '<text x="300" y="132" text-anchor="middle" class="scene-label-txt">they pull together</text>' +
      '</svg>' +
      '<p class="fig-cap">Circles are one kind. Squares are the other. Same shape pushes apart. Different shapes pull together.</p></div>';
  }

  function e1Moved() {
    function box(x, title, extraA) {
      var marks = extraA == null
        ? kindDot(x + 22, 78, true) + kindDot(x + 46, 78, false) + kindDot(x + 22, 102, false) + kindDot(x + 46, 102, true)
        : extraA
          ? kindDot(x + 18, 78, true) + kindDot(x + 38, 78, true) + kindDot(x + 50, 102, true) + kindDot(x + 28, 102, false)
          : kindDot(x + 18, 78, false) + kindDot(x + 38, 78, false) + kindDot(x + 50, 102, false) + kindDot(x + 28, 102, true);
      return '<g>' +
        '<text x="' + (x + 34) + '" y="40" text-anchor="middle" class="scene-label-txt">' + title + '</text>' +
        '<rect x="' + x + '" y="50" width="68" height="72" rx="10" fill="#fffcf7" stroke="#5c6b66" stroke-width="1.6"/>' +
        marks + '</g>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 168" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Before rubbing both objects look balanced. After rubbing, what one gained the other lost.">' +
      '<text x="100" y="18" text-anchor="middle" class="fig-head">before rubbing</text>' +
      box(18, 'hair', null) + box(108, 'balloon', null) +
      e2Arrow(188, 86, 228, 86) +
      '<text x="300" y="18" text-anchor="middle" class="fig-head">after rubbing</text>' +
      box(236, 'hair', false) + box(326, 'balloon', true) +
      '</svg>' +
      '<p class="fig-cap">What one gained, the other lost. We do not know which kind moved.</p></div>';
  }

  function e1Neutral() {
    var cells = '';
    for (var i = 0; i < 4; i++) {
      var x = 86 + i * 58;
      cells += kindDot(x - 10, 72, true) + kindDot(x + 10, 72, false);
    }
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="One object holding both kinds, paired so they cancel. Nothing has been taken out.">' +
      '<rect x="28" y="28" width="284" height="64" rx="12" fill="#fffcf7" stroke="#5c6b66" stroke-width="1.6"/>' +
      cells +
      '</svg>' +
      '<p class="fig-cap">Looks empty. Both kinds are still inside.</p></div>';
  }

  function e2ChargeMarks(cx, cy, n) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var a = (-70 + i * (140 / Math.max(1, n - 1))) * Math.PI / 180;
      s += '<circle cx="' + (cx + Math.cos(a) * 14).toFixed(1) + '" cy="' + (cy + Math.sin(a) * 14).toFixed(1) + '" r="3.2" fill="#2c6aa0"/>';
    }
    return s;
  }

  function e2Unequal(opts) {
    var arrows = !opts || opts.arrows !== false;
    var arrowsSvg = arrows
      ? e2Arrow(140, 68, 258, 68) + e2Arrow(260, 90, 142, 90)
      : '';
    var cap = arrows
      ? 'same size balls. the two pushes are drawn the same length'
      : 'same size balls. you cannot see how hard each one pushes';
    var alt = arrows
      ? 'Two same-size balls. One has more charge marks. The two push arrows are the same length.'
      : 'Two same-size balls. One has more charge marks. No force arrows.';
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + alt + '">' +
      '<circle class="sphere" cx="110" cy="68" r="22"/>' +
      e2ChargeMarks(110, 68, 7) +
      '<circle class="sphere" cx="290" cy="68" r="22"/>' +
      e2ChargeMarks(290, 68, 2) +
      arrowsSvg +
      '<text x="110" y="112" text-anchor="middle" class="scene-label-txt">more charge</text>' +
      '<text x="290" y="112" text-anchor="middle" class="scene-label-txt">less charge</text>' +
      '<text x="200" y="138" text-anchor="middle" class="scene-label-txt">' + cap + '</text>' +
      '</svg></div>';
  }

  function e2TwiceFar() {
    function pair(x, gap, lab) {
      return '<g transform="translate(' + x + ',0)">' +
        '<circle class="pivot" cx="0" cy="16" r="2.6"/>' +
        '<line class="thread" x1="0" y1="16" x2="' + (-gap / 2) + '" y2="96"/>' +
        '<line class="thread" x1="0" y1="16" x2="' + (gap / 2) + '" y2="96"/>' +
        '<circle class="sphere" cx="' + (-gap / 2) + '" cy="96" r="5"/>' +
        '<circle class="sphere" cx="' + (gap / 2) + '" cy="96" r="5"/>' +
        '<text x="0" y="124" text-anchor="middle" class="scene-label-txt">' + lab + '</text></g>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 142" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two hanging pairs. The second gap is about twice the first. Same size balls.">' +
      pair(90, 44, 'this far') +
      pair(290, 88, 'about twice as far') +
      '<text x="200" y="140" text-anchor="middle" class="scene-label-txt">same charges. you will not hold them here</text>' +
      '</svg></div>';
  }

  function e2DoubleBoth() {
    function pair(x, n, lab) {
      return '<g transform="translate(' + x + ',0)">' +
        '<text x="0" y="16" text-anchor="middle" class="fig-head">' + lab + '</text>' +
        '<circle class="sphere" cx="-36" cy="72" r="18"/>' +
        e2ChargeMarks(-36, 72, n) +
        '<circle class="sphere" cx="36" cy="72" r="18"/>' +
        e2ChargeMarks(36, 72, n) +
        '</g>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Left: two balls with some charge. Right: both have more charge. The gap is drawn the same.">' +
      pair(96, 2, 'now') +
      pair(304, 5, 'both doubled') +
      '<line class="dim" x1="170" y1="72" x2="230" y2="72"/>' +
      '<text x="200" y="64" text-anchor="middle" class="scene-label-txt">same gap</text>' +
      '<text x="200" y="128" text-anchor="middle" class="scene-label-txt">imagined only. if you change the charge, they move</text>' +
      '</svg></div>';
  }

  function e3Timing() {
    return '<div class="stage"><svg class="scene" viewBox="0 0 340 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="One charged ball being shaken, the other still, with a question mark over the space between them">' +
      '<circle class="sphere" cx="64" cy="62" r="16"/>' +
      '<path class="shake" d="M40 40 q8 -10 16 0 q8 10 16 0"/>' +
      '<text x="64" y="104" text-anchor="middle" class="scene-label-txt">you shake this one</text>' +
      '<circle class="sphere" cx="276" cy="62" r="16"/>' +
      '<text x="276" y="104" text-anchor="middle" class="scene-label-txt">when does this one know?</text>' +
      '<text x="170" y="70" text-anchor="middle" class="bigq">?</text>' +
      '</svg></div>';
  }

  function e3Stories() {
    function panel(x, title, ready) {
      return '<g transform="translate(' + x + ',0)">' +
        '<text x="90" y="18" text-anchor="middle" class="fig-head">' + title + '</text>' +
        '<circle class="sphere" cx="48" cy="70" r="16"/>' +
        '<circle cx="132" cy="70" r="16" fill="none" stroke="#a86b2d" stroke-width="1.8" stroke-dasharray="4 3"/>' +
        (ready
          ? '<text x="132" y="74" text-anchor="middle" class="scene-label-txt" style="fill:#a86b2d">ready</text>'
          : '') +
        '<text x="48" y="108" text-anchor="middle" class="scene-label-txt">still there</text>' +
        '<text x="132" y="108" text-anchor="middle" class="scene-label-txt">' +
          (ready ? 'this spot can still push' : 'this spot cannot push') +
        '</text></g>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two pictures of the same empty spot. A says it can still push. B says it cannot.">' +
      panel(8, 'Student A', true) +
      '<line class="divider" x1="200" y1="14" x2="200" y2="118"/>' +
      panel(208, 'Student B', false) +
      '</svg></div>';
  }

  function e4CloserWins() {
    function paper(x, title, nearLen, farLen) {
      return '<g transform="translate(' + x + ',0)">' +
        '<text x="86" y="16" text-anchor="middle" class="fig-head">' + title + '</text>' +
        '<rect x="22" y="48" width="128" height="48" rx="6" fill="#fffcf7" stroke="#a86b2d"/>' +
        e4Dot(48, 72, false) +
        e4Dot(124, 72, true) +
        '<line class="force" x1="40" y1="72" x2="' + (40 - nearLen) + '" y2="72"/>' +
        '<line class="force" x1="132" y1="72" x2="' + (132 + farLen) + '" y2="72"/>' +
        '<text x="86" y="120" text-anchor="middle" class="scene-label-txt">' +
          (nearLen === farLen ? 'same size — they cancel' : 'near pull is bigger') +
        '</text></g>';
    }
    return '<div class="stage"><svg class="scene wide" viewBox="0 0 400 136" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Left: equal pulls cancel. Right: the near pull is longer.">' +
      paper(4, 'if both pulls are equal', 26, 26) +
      paper(204, 'if the near pull is bigger', 38, 14) +
      '</svg></div>';
  }

  g.OV.figures = {
    pairGap: pairGap,
    miniGap: miniGap,
    pairScene: pairScene,
    hairScene: hairScene,
    miniScene: miniScene,
    cancellationScene: cancellationScene,
    apparatusScene: apparatusScene,
    franklinPortrait: franklinPortrait,
    franklinExperiment: franklinExperiment,
    e1Kinds: e1Kinds,
    e1Moved: e1Moved,
    e1Neutral: e1Neutral,
    hangingPair: hangingPair,
    balanceScene: balanceScene,
    conductionScene: conductionScene,
    chargingScene: chargingScene,
    methodScene: methodScene,
    nullTestScene: nullTestScene,
    sequenceScene: sequenceScene,
    productScene: productScene,
    lawChart: lawChart,
    shareScene: shareScene,
    e2Unequal: e2Unequal,
    e2TwiceFar: e2TwiceFar,
    e2DoubleBoth: e2DoubleBoth,
    e3Gap: e3Gap,
    e3EmptyPoint: e3EmptyPoint,
    e3Map: e3Map,
    e3Timing: e3Timing,
    e3Stories: e3Stories,
    e4Kit: e4Kit,
    e4CombPaper: e4CombPaper,
    e4Reverse: e4Reverse,
    e4Inside: e4Inside,
    e4Forces: e4Forces,
    e4CloserWins: e4CloserWins,
    E3POS: E3POS,
    PAIR: PAIR,
    MINI: MINI
  };
})(window);
