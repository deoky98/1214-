/* 닮은 삼각형 찾기 — 계산·판정 로직(ST.*)과 화면 코드 */
(function () {
  'use strict';
  var ST = window.ST = {};

  // ===== 분수 [분자, 분모] =====
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  ST.frac = {
    make: function (n, d) {
      if (d < 0) { n = -n; d = -d; }
      var g = gcd(n, d);
      return [n / g, d / g];
    },
    eq: function (a, b) { return a[0] * b[1] === b[0] * a[1]; },
    add: function (a, b) { return ST.frac.make(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); },
    sub: function (a, b) { return ST.frac.make(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); },
    mul: function (a, b) { return ST.frac.make(a[0] * b[0], a[1] * b[1]); },
    div: function (a, b) { return ST.frac.make(a[0] * b[1], a[1] * b[0]); },
    isReduced: function (n, d) { return gcd(n, d) === 1; },
    value: function (a) { return a[0] / a[1]; }
  };

  // ===== 답 읽기와 채점 =====
  var MSG_INVALID = '답을 끝까지 써 줘요';
  ST.answer = {
    // '5.6', '28/5', '.5', '05' → 정확한 분수
    parse: function (text) {
      var s = String(text == null ? '' : text).replace(/\s+/g, '');
      var m;
      if ((m = s.match(/^(\d+)\/(\d+)$/))) {
        var n = parseInt(m[1], 10), d = parseInt(m[2], 10);
        if (d === 0) return { ok: false };
        return { ok: true, kind: 'frac', raw: [n, d], value: ST.frac.make(n, d) };
      }
      if ((m = s.match(/^(\d*)\.(\d+)$/)) || (m = s.match(/^(\d+)\.?$/))) {
        var whole = m[1] || '0', dec = m[2] || '';
        var den = Math.pow(10, dec.length);
        var num = parseInt(whole, 10) * den + (dec ? parseInt(dec, 10) : 0);
        return { ok: true, kind: dec ? 'dec' : 'int', raw: [num, den], value: ST.frac.make(num, den) };
      }
      return { ok: false };
    },
    grade: function (input, problem) {
      var ans = problem.answer;
      if (problem.ask === 'ratio') {
        var p = String(input && input[0] != null ? input[0] : '').trim();
        var q = String(input && input[1] != null ? input[1] : '').trim();
        if (!/^\d+$/.test(p) || !/^\d+$/.test(q) || +p === 0 || +q === 0) return { status: 'invalid', reason: MSG_INVALID };
        var pi = parseInt(p, 10), qi = parseInt(q, 10);
        if (pi * ans[1] === qi * ans[0]) {
          return gcd(pi, qi) === 1 ? { status: 'correct', reason: '' } : { status: 'reduce', reason: '가장 간단한 자연수의 비로 써 볼까요?' };
        }
        if (qi * ans[1] === pi * ans[0]) return { status: 'wrong', reason: '작은 삼각형부터 써요' };
        return { status: 'wrong', reason: '' };
      }
      var r = ST.answer.parse(input);
      if (!r.ok) return { status: 'invalid', reason: MSG_INVALID };
      if (ST.frac.eq(r.value, ans)) {
        if (r.kind === 'frac' && !ST.frac.isReduced(r.raw[0], r.raw[1])) return { status: 'reduce', reason: '약분해 볼까요?' };
        return { status: 'correct', reason: '' };
      }
      // 나누어떨어지지 않는 답을 소수로 어림한 경우
      var d = ans[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
      if (r.kind === 'dec' && d !== 1 && Math.abs(ST.frac.value(r.value) - ST.frac.value(ans)) < 0.05) {
        return { status: 'wrong', reason: '정확한 값이 아니에요. 분수로 써 볼까요?' };
      }
      return { status: 'wrong', reason: '' };
    }
  };

  // ===== 기하 도우미 (수학 좌표, y가 위로) =====
  var DEG = Math.PI / 180;
  ST.geom = {
    dist: function (p, q) { return Math.hypot(q[0] - p[0], q[1] - p[1]); },
    dirDeg: function (p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]) / DEG; },
    angleDeg: function (p, v, q) {
      var a = Math.abs(ST.geom.angleDiff(ST.geom.dirDeg(v, p), ST.geom.dirDeg(v, q)));
      return a;
    },
    area: function (p, q, r) { return ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2; },
    collinear: function (p, q, r, tol) {
      tol = tol === undefined ? 1e-9 : tol;
      var s = Math.max(ST.geom.dist(p, q), ST.geom.dist(q, r), ST.geom.dist(p, r), 1e-12);
      return Math.abs(2 * ST.geom.area(p, q, r)) / s <= tol * Math.max(1, s);
    },
    // b - a 를 -180..180 범위의 최단 차이로
    angleDiff: function (a, b) {
      var d = ((b - a) % 360 + 540) % 360 - 180;
      return d === -180 ? 180 : d;
    }
  };

  // ===== 작도 도우미 (문제 데이터의 build 함수가 씀) =====
  ST.build = {
    // B, C에서 각각 dB, dC 떨어진 점 (B→C 방향의 왼쪽 = 위쪽)
    apex: function (B, C, dB, dC) {
      var L = ST.geom.dist(B, C);
      var x = (dB * dB - dC * dC + L * L) / (2 * L);
      var h = Math.sqrt(Math.max(0, dB * dB - x * x));
      var ux = (C[0] - B[0]) / L, uy = (C[1] - B[1]) / L;
      return [B[0] + ux * x - uy * h, B[1] + uy * x + ux * h];
    },
    // P에서 Q 쪽으로 d만큼 간 점
    along: function (P, Q, d) {
      var L = ST.geom.dist(P, Q);
      return [P[0] + (Q[0] - P[0]) * d / L, P[1] + (Q[1] - P[1]) * d / L];
    },
    // P→Q 방향으로 Q를 지나 d만큼 더 간 점
    extend: function (P, Q, d) {
      var L = ST.geom.dist(P, Q);
      return [Q[0] + (Q[0] - P[0]) * d / L, Q[1] + (Q[1] - P[1]) * d / L];
    },
    rotate: function (p, c, deg) {
      var a = deg * DEG, x = p[0] - c[0], y = p[1] - c[1];
      return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
    },
    intersect: function (P1, P2, Q1, Q2) {
      var d1x = P2[0] - P1[0], d1y = P2[1] - P1[1], d2x = Q2[0] - Q1[0], d2y = Q2[1] - Q1[1];
      var den = d1x * d2y - d1y * d2x;
      var t = ((Q1[0] - P1[0]) * d2y - (Q1[1] - P1[1]) * d2x) / den;
      return [P1[0] + d1x * t, P1[1] + d1y * t];
    },
    // P에서 직선 Q1Q2에 내린 수선의 발
    foot: function (P, Q1, Q2) {
      var dx = Q2[0] - Q1[0], dy = Q2[1] - Q1[1];
      var t = ((P[0] - Q1[0]) * dx + (P[1] - Q1[1]) * dy) / (dx * dx + dy * dy);
      return [Q1[0] + dx * t, Q1[1] + dy * t];
    },
    // P에서 deg 방향으로 d만큼 간 점
    pointAt: function (P, deg, d) { return [P[0] + d * Math.cos(deg * DEG), P[1] + d * Math.sin(deg * DEG)]; }
  };

  ST.loadProblem = function (raw) {
    var p = {};
    for (var k in raw) p[k] = raw[k];
    p.pts = raw.build(ST.build);
    ['angles', 'equal', 'right', 'parallel', 'derived', 'order'].forEach(function (key) { if (!p[key]) p[key] = []; });
    if (!p.labelPos) p.labelPos = {};
    return p;
  };

  // ===== 삼각형 입력 검사 =====
  ST.input = {
    hasEdge: function (problem, P, Q) {
      return problem.lines.some(function (line) { return line.indexOf(P) >= 0 && line.indexOf(Q) >= 0; });
    },
    normalize: function (text) { return String(text == null ? '' : text).replace(/\s+/g, '').toUpperCase(); },
    checkTriangle: function (problem, text) {
      var t = ST.input.normalize(text);
      if (!/^[A-Z]{3}$/.test(t)) return { ok: false, message: '꼭짓점 문자 3개를 써요' };
      if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) return { ok: false, message: '삼각형이 아니에요' };
      var pts = problem.pts;
      for (var i = 0; i < 3; i++) if (!pts[t[i]]) return { ok: false, message: '그림에 없는 삼각형이에요' };
      if (ST.geom.collinear(pts[t[0]], pts[t[1]], pts[t[2]], 1e-7)) return { ok: false, message: '삼각형이 아니에요' };
      if (!ST.input.hasEdge(problem, t[0], t[1]) || !ST.input.hasEdge(problem, t[1], t[2]) || !ST.input.hasEdge(problem, t[0], t[2])) {
        return { ok: false, message: '그림에 없는 삼각형이에요' };
      }
      return { ok: true, tri: t };
    },
    checkPair: function (problem, t1, t2) {
      var a = ST.input.normalize(t1).split('').sort().join(''), b = ST.input.normalize(t2).split('').sort().join('');
      if (a === b) return { ok: false, message: '서로 다른 삼각형을 넣어 봐요' };
      return { ok: true };
    }
  };

  // ===== 자세: p' = M·p + t (M = [a, b, c, d] = [[a, b], [c, d]]) =====
  function mulM(A, B) {
    return [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  }
  function applyM(M, p) { return [M[0] * p[0] + M[1] * p[1], M[2] * p[0] + M[3] * p[1]]; }
  // 화면에서 center를 기준으로 선형변환 L을 덧붙임: M' = L·M, t' = L·(t − c) + c
  function around(pose, L, c) {
    var tt = applyM(L, [pose.t[0] - c[0], pose.t[1] - c[1]]);
    return { m: mulM(L, pose.m), t: [tt[0] + c[0], tt[1] + c[1]] };
  }
  ST.pose = {
    identity: function () { return { m: [1, 0, 0, 1], t: [0, 0] }; },
    apply: function (pose, pts) {
      return pts.map(function (p) { var q = applyM(pose.m, p); return [q[0] + pose.t[0], q[1] + pose.t[1]]; });
    },
    rotate: function (pose, deg, center) {
      var a = deg * DEG, c = Math.cos(a), s = Math.sin(a);
      return around(pose, [c, -s, s, c], center);
    },
    // 'h' = 화면의 세로 직선에 대해 좌우 뒤집기, 'v' = 가로 직선에 대해 상하 뒤집기
    flip: function (pose, dir, center) {
      return around(pose, dir === 'h' ? [-1, 0, 0, 1] : [1, 0, 0, -1], center);
    },
    translate: function (pose, dx, dy) { return { m: pose.m.slice(), t: [pose.t[0] + dx, pose.t[1] + dy] }; },
    // 방향 차이를 0으로 돌리고, moving의 anchor 꼭짓점을 fixed의 anchor 꼭짓점 위치로 옮긴다 (크기 그대로)
    snap: function (pose, fixedPts, movingBase, anchor) {
      var cur = ST.pose.apply(pose, movingBase);
      var d = ST.sim.isAligned(fixedPts, cur, 360).diff;
      var p = ST.pose.rotate(pose, -d, cur[anchor]);
      var now = ST.pose.apply(p, movingBase)[anchor];
      return ST.pose.translate(p, fixedPts[anchor][0] - now[0], fixedPts[anchor][1] - now[1]);
    }
  };

  // ===== 닮음 대응과 모양 일치 =====
  function sortedName(t) { return t.split('').sort().join(''); }
  ST.sim = {
    // problem.pairs에서 두 삼각형의 대응을 찾는다. fixed = 넓이가 큰 쪽 (같으면 두 번째 입력이 moving)
    correspond: function (problem, t1, t2) {
      var s1 = sortedName(t1), s2 = sortedName(t2);
      for (var i = 0; i < problem.pairs.length; i++) {
        var pr = problem.pairs[i], sa = sortedName(pr.a), sb = sortedName(pr.b);
        if (!((s1 === sa && s2 === sb) || (s1 === sb && s2 === sa))) continue;
        var first = s1 === sa ? pr.a : pr.b, second = s1 === sa ? pr.b : pr.a;
        var big = ST.sim.areaOf(problem, first) > ST.sim.areaOf(problem, second) + 1e-9 ? first : second;
        var small = big === first ? second : first;
        return { fixed: big, moving: small, pair: pr };
      }
      return null;
    },
    areaOf: function (problem, tri) {
      var P = problem.pts;
      return Math.abs(ST.geom.area(P[tri[0]], P[tri[1]], P[tri[2]]));
    },
    // 대응 순서로 놓인 두 삼각형이 같은 방향인가: 뒤집힘이 같고, 방향 있는 두 변의 방향 차이가 tol 이하
    isAligned: function (F, M, tol) {
      tol = tol === undefined ? 8 : tol;
      var sameSide = (ST.geom.area(F[0], F[1], F[2]) > 0) === (ST.geom.area(M[0], M[1], M[2]) > 0);
      var d1 = ST.geom.angleDiff(ST.geom.dirDeg(F[0], F[1]), ST.geom.dirDeg(M[0], M[1]));
      var d2 = ST.geom.angleDiff(ST.geom.dirDeg(F[0], F[2]), ST.geom.dirDeg(M[0], M[2]));
      var okDir = Math.abs(d1) <= tol + 1e-9 && Math.abs(d2) <= tol + 1e-9;
      return { ok: sameSide && okDir, diff: (d1 + d2) / 2 };
    }
  };

  // ===== 그림 그리기 (SVG, 화면 좌표는 y가 아래로) =====
  var NS = 'http://www.w3.org/2000/svg';
  var INK = '#3d4b5c';
  function el(parent, tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    parent.appendChild(e);
    return e;
  }
  function unit(a, b) { var L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; }
  function fmtNum(v) { return v[1] === 1 ? String(v[0]) : v[0] + '/' + v[1]; }
  function screenDeg(a, b) { return Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG; }
  function polar(c, deg, r) { return [c[0] + r * Math.cos(deg * DEG), c[1] + r * Math.sin(deg * DEG)]; }
  // 꼭짓점 V에서 A쪽과 B쪽 사이 작은 각의 호
  function arcInfo(V, A, B, r) {
    var a1 = screenDeg(V, A), diff = ST.geom.angleDiff(a1, screenDeg(V, B));
    var p1 = polar(V, a1, r), p2 = polar(V, a1 + diff, r);
    return {
      d: 'M' + p1[0] + ',' + p1[1] + ' A' + r + ',' + r + ' 0 0 ' + (diff > 0 ? 1 : 0) + ' ' + p2[0] + ',' + p2[1],
      mid: a1 + diff / 2
    };
  }
  function viewBoxOf(svg) {
    var vb = svg.getAttribute('viewBox');
    if (vb) { var v = vb.split(/[\s,]+/).map(Number); return { w: v[2], h: v[3] }; }
    return { w: +svg.getAttribute('width'), h: +svg.getAttribute('height') };
  }

  ST.draw = {
    figure: function (svg, problem, opt) {
      var W = opt.width, H = opt.height, pad = opt.pad || 48;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var pts = problem.pts, names = Object.keys(pts);
      var xs = names.map(function (n) { return pts[n][0]; }), ys = names.map(function (n) { return pts[n][1]; });
      var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
      var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
      var s = Math.min((W - 2 * pad) / ((maxX - minX) || 1), (H - 2 * pad) / ((maxY - minY) || 1));
      var ox = (W - (maxX - minX) * s) / 2, oy = (H - (maxY - minY) * s) / 2;
      var toScreen = function (p) { return [ox + (p[0] - minX) * s, H - oy - (p[1] - minY) * s]; };
      var P = {};
      names.forEach(function (n) { P[n] = toScreen(pts[n]); });
      var gx = 0, gy = 0;
      names.forEach(function (n) { gx += P[n][0] / names.length; gy += P[n][1] / names.length; });

      var gDim = el(svg, 'g', {}), gSeg = el(svg, 'g', {}), gMark = el(svg, 'g', {}), gLbl = el(svg, 'g', {});

      // 길이 설명선
      problem.lengths.forEach(function (d, i) {
        var a = P[d[0]], b = P[d[1]];
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        var nx = -dy / L, ny = dx / L;
        var away = (nx * (mx - gx) + ny * (my - gy)) >= 0 ? 1 : -1;
        nx *= away * d[3]; ny *= away * d[3];
        var h = Math.min(38, 0.2 * L + 12, 0.35 * L);
        var cx = mx + nx * h * 2, cy = my + ny * h * 2;
        el(gDim, 'path', { d: 'M' + a[0] + ',' + a[1] + ' Q' + cx + ',' + cy + ' ' + b[0] + ',' + b[1], fill: 'none', stroke: '#8aa4bf',
          'stroke-width': 1.2, 'stroke-dasharray': '4 4', 'class': 'geo dim-line', 'data-dim': i });
        var t = d[4] || 0.5;
        var tx = (1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * cx + t * t * b[0];
        var ty = (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * cy + t * t * b[1];
        var label = fmtNum(d[2]), w = label.length * 8.5 + 8;
        el(gLbl, 'rect', { x: tx - w / 2, y: ty - 10, width: w, height: 20, rx: 6, fill: '#fff', 'class': 'dim-bg', 'data-dim': i });
        el(gLbl, 'text', { x: tx, y: ty, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 16, fill: INK,
          'class': 'lbl dim-text', 'data-dim': i }, label);
      });

      // 선분
      problem.lines.forEach(function (line) {
        var a = P[line[0]], b = P[line[line.length - 1]];
        el(gSeg, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: INK, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'class': 'geo seg' });
      });

      // 같은 각
      problem.equal.forEach(function (group, gi) {
        group.forEach(function (ang) {
          var V = P[ang[1]], info = arcInfo(V, P[ang[0]], P[ang[2]], 20);
          el(gMark, 'path', { d: info.d, fill: 'none', stroke: INK, 'stroke-width': 1.4, 'class': 'geo mark-equal' });
          for (var k = 0; k <= gi; k++) {
            var off = (k - gi / 2) * 7;
            var c = polar(V, info.mid + off * 1.2, 13);
            el(gMark, 'circle', { cx: c[0], cy: c[1], r: 2.2, fill: INK, 'class': 'mark-dot' });
          }
        });
      });
      // 직각
      problem.right.forEach(function (ang) {
        var V = P[ang[1]], u = unit(V, P[ang[0]]), w = unit(V, P[ang[2]]), r = 11;
        var p1 = [V[0] + u[0] * r, V[1] + u[1] * r], p2 = [p1[0] + w[0] * r, p1[1] + w[1] * r], p3 = [V[0] + w[0] * r, V[1] + w[1] * r];
        el(gMark, 'path', { d: 'M' + p1 + ' L' + p2 + ' L' + p3, fill: 'none', stroke: INK, 'stroke-width': 1.4, 'class': 'geo mark-right' });
      });
      // 각의 크기
      problem.angles.forEach(function (ang) {
        var V = P[ang[1]], info = arcInfo(V, P[ang[0]], P[ang[2]], 22);
        el(gMark, 'path', { d: info.d, fill: 'none', stroke: INK, 'stroke-width': 1.4, 'class': 'geo mark-angle' });
        var c = polar(V, info.mid, 36);
        el(gLbl, 'text', { x: c[0], y: c[1], 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 16, fill: INK, 'class': 'lbl angle-text' }, ang[3] + '°');
      });
      // 평행 화살표
      problem.parallel.forEach(function (group, gi) {
        group.forEach(function (sg) {
          var a = P[sg[0]], b = P[sg[1]], u = unit(a, b), n = [-u[1], u[0]];
          var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          for (var k = 0; k <= gi; k++) {
            var c = [m[0] + u[0] * (k * 7 - gi * 3.5), m[1] + u[1] * (k * 7 - gi * 3.5)];
            var t1 = [c[0] - u[0] * 6 + n[0] * 5, c[1] - u[1] * 6 + n[1] * 5], t2 = [c[0] - u[0] * 6 - n[0] * 5, c[1] - u[1] * 6 - n[1] * 5];
            el(gMark, 'path', { d: 'M' + t1 + ' L' + c + ' L' + t2, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'class': 'geo mark-parallel' });
          }
        });
      });

      // 꼭짓점 문자: 붙은 선들 사이에서 가장 넓게 빈 쪽
      names.forEach(function (n) {
        var angs = [];
        problem.lines.forEach(function (line) {
          var i = line.indexOf(n);
          if (i < 0) return;
          if (i > 0) angs.push(screenDeg(P[n], P[line[i - 1]]));
          if (i < line.length - 1) angs.push(screenDeg(P[n], P[line[i + 1]]));
        });
        var pos;
        if (problem.labelPos[n]) {
          pos = [P[n][0] + problem.labelPos[n][0], P[n][1] + problem.labelPos[n][1]];
        } else {
          var best = -90;
          if (angs.length) {
            angs.sort(function (a, b) { return a - b; });
            var bestGap = -1;
            for (var i = 0; i < angs.length; i++) {
              var a1 = angs[i], a2 = i + 1 < angs.length ? angs[i + 1] : angs[0] + 360;
              if (a2 - a1 > bestGap) { bestGap = a2 - a1; best = (a1 + a2) / 2; }
            }
          }
          pos = polar(P[n], best, 16);
        }
        el(gLbl, 'text', { x: pos[0], y: pos[1], 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 20, fill: INK, 'class': 'lbl vtx', 'data-name': n }, n);
      });

      return { scale: s, toScreen: toScreen, P: P };
    },

    // 떼어 낸 삼각형. scale이 있으면 pts는 수학 좌표 → svg 가운데에 같은 축척으로, 없으면 화면 좌표 그대로
    triangle: function (svg, pts, names, color, scale) {
      var sp = pts;
      if (scale) {
        var vb = viewBoxOf(svg);
        sp = pts.map(function (p) { return [p[0] * scale, -p[1] * scale]; });
        var cx = (sp[0][0] + sp[1][0] + sp[2][0]) / 3, cy = (sp[0][1] + sp[1][1] + sp[2][1]) / 3;
        sp = sp.map(function (p) { return [p[0] - cx + vb.w / 2, p[1] - cy + vb.h / 2]; });
      }
      var g = el(svg, 'g', { 'class': 'tri-group' });
      el(g, 'polygon', { points: sp.map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: color, 'fill-opacity': 0.6,
        stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'class': 'tri' });
      var cx2 = (sp[0][0] + sp[1][0] + sp[2][0]) / 3, cy2 = (sp[0][1] + sp[1][1] + sp[2][1]) / 3;
      sp.forEach(function (p, i) {
        var u = unit([cx2, cy2], p), q = [p[0] + u[0] * 15, p[1] + u[1] * 15];
        el(g, 'text', { x: q[0], y: q[1], 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 18, fill: INK, 'class': 'tri-lbl' }, names[i]);
      });
      return { g: g, pts: sp };
    },

    // 글자 겹침 검사: 글자끼리, 글자와 도형 선, svg 밖으로 나간 글자
    collisions: function (svg) {
      var vb = viewBoxOf(svg), out = [];
      var labels = [].slice.call(svg.querySelectorAll('.lbl')).map(function (t) {
        var box;
        if (t.classList.contains('dim-text')) box = svg.querySelector('rect.dim-bg[data-dim="' + t.getAttribute('data-dim') + '"]').getBBox();
        else box = t.getBBox();
        return { name: t.textContent, dim: t.getAttribute('data-dim'), x: box.x + 1, y: box.y + 1, w: box.width - 2, h: box.height - 2 };
      });
      function inside(b, p) { return p[0] > b.x && p[0] < b.x + b.w && p[1] > b.y && p[1] < b.y + b.h; }
      for (var i = 0; i < labels.length; i++) {
        var A = labels[i];
        if (A.x < 0 || A.y < 0 || A.x + A.w > vb.w || A.y + A.h > vb.h) out.push({ a: A.name, b: '화면 밖' });
        for (var j = i + 1; j < labels.length; j++) {
          var B = labels[j];
          if (A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) out.push({ a: A.name, b: B.name });
        }
      }
      [].slice.call(svg.querySelectorAll('.geo')).forEach(function (g) {
        var samples = [];
        if (g.tagName === 'line') {
          var x1 = +g.getAttribute('x1'), y1 = +g.getAttribute('y1'), x2 = +g.getAttribute('x2'), y2 = +g.getAttribute('y2');
          var n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2);
          for (var k = 0; k <= n; k++) samples.push([x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n]);
        } else {
          var len = g.getTotalLength();
          for (var m = 0; m <= len; m += 2) { var pt = g.getPointAtLength(m); samples.push([pt.x, pt.y]); }
        }
        var dim = g.getAttribute('data-dim');
        labels.forEach(function (L) {
          if (dim !== null && L.dim === dim) return;
          if (samples.some(function (p) { return inside(L, p); })) out.push({ a: L.name, b: g.getAttribute('class') });
        });
      });
      return out;
    }
  };

  // ===== 탐구 공간 (떼어 내기 · 돌리기 · 뒤집기 · 맞추기) =====
  var WORK_W = 420, WORK_H = 300, FIG_W = 420, FIG_H = 340, FIG_PAD = 48;
  function figScale(problem) {
    var pts = problem.pts, names = Object.keys(pts);
    var xs = names.map(function (n) { return pts[n][0]; }), ys = names.map(function (n) { return pts[n][1]; });
    var dx = Math.max.apply(null, xs) - Math.min.apply(null, xs), dy = Math.max.apply(null, ys) - Math.min.apply(null, ys);
    return Math.min((FIG_W - 2 * FIG_PAD) / (dx || 1), (FIG_H - 2 * FIG_PAD) / (dy || 1));
  }
  function centroid(P) { return [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3]; }
  function bbox(P) {
    var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
    return { x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) };
  }
  // p/q 꼴의 간단한 비 (작은 분모로 근사)
  function simpleRatio(k) {
    for (var q = 1; q <= 40; q++) { var p = Math.round(k * q); if (p > 0 && Math.abs(p / q - k) < 1e-6) return [p, q]; }
    return null;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  var W = ST.work = {
    state: { pair: null, locked: false, pose: null, pivot: null, bySelf: false },
    _token: 0,
    _onMatch: null,
    ui: null,          // { svg, msg } — 화면에 붙어 있을 때만
    lastDemo: Promise.resolve(),

    attach: function (ui) { W.ui = ui; W.render(); },
    onMatch: function (fn) { W._onMatch = fn; },

    _blank: function () {
      W._anim = null;
      W.state = { pair: null, locked: false, pose: null, pivot: null, bySelf: false, problem: null };
    },
    clear: function () { W._token++; W._blank(); W.render(); },
    cancel: function () { W._token++; },

    setup: function (problem, t1, t2) { W._token++; return W._setup(problem, t1, t2, true); },
    _setup: function (problem, t1, t2, bySelf) {
      W._blank();
      var c1 = ST.input.checkTriangle(problem, t1);
      if (!c1.ok) { W.render(); return c1; }
      var c2 = ST.input.checkTriangle(problem, t2);
      if (!c2.ok) { W.render(); return c2; }
      var cp = ST.input.checkPair(problem, c1.tri, c2.tri);
      if (!cp.ok) { W.render(); return cp; }
      var st = W.state;
      st.problem = problem; st.t1 = c1.tri; st.t2 = c2.tri; st.bySelf = bySelf;
      st.corr = ST.sim.correspond(problem, c1.tri, c2.tri);
      var fixedName, movingName;
      if (st.corr) { fixedName = st.corr.fixed; movingName = st.corr.moving; }
      else {
        var big = ST.sim.areaOf(problem, c1.tri) > ST.sim.areaOf(problem, c2.tri) + 1e-9 ? c1.tri : c2.tri;
        fixedName = big; movingName = big === c1.tri ? c2.tri : c1.tri;
      }
      st.fixedName = fixedName; st.movingName = movingName;
      // 원본과 같은 축척 (둘 다 들어가지 않으면 둘을 같은 비율로 줄임)
      var s = figScale(problem);
      var toS = function (name) { return name.split('').map(function (n) { var p = problem.pts[n]; return [p[0] * s, -p[1] * s]; }); };
      var F = toS(fixedName), M = toS(movingName), bf = bbox(F), bm = bbox(M);
      var needW = (bf.x1 - bf.x0) + (bm.x1 - bm.x0) + 60, needH = Math.max(bf.y1 - bf.y0, bm.y1 - bm.y0) + 50;
      var shrink = Math.min(1, WORK_W / needW, WORK_H / needH);
      var place = function (P, b, left) {
        var cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
        return P.map(function (p) { return [(p[0] - cx) * shrink + left, (p[1] - cy) * shrink + WORK_H / 2]; });
      };
      var wf = (bf.x1 - bf.x0) * shrink, wm = (bm.x1 - bm.x0) * shrink, gap = (WORK_W - wf - wm) / 3;
      st.fixedPts = place(F, bf, gap + wf / 2);
      st.movingBase = place(M, bm, 2 * gap + wf + wm / 2);
      st.scale = s * shrink;
      st.pose = ST.pose.identity();
      st.pivot = null;
      W.render();
      return { ok: true };
    },

    movingPts: function () { return ST.pose.apply(W.state.pose, W.state.movingBase); },
    _center: function () {
      var M = W.movingPts();
      return W.state.pivot === null ? centroid(M) : M[W.state.pivot];
    },
    setPivot: function (i) { if (!W.state.pose) return; W.state.pivot = i; W.render(); },

    _op: function (fn) {
      var st = W.state;
      if (!st.pose || st.locked) return;
      st.pose = fn(st.pose, W._center());
      W._check();
      W.render();
    },
    rotate: function (deg) { W._op(function (pose, c) { return ST.pose.rotate(pose, deg, c); }); },
    flip: function (dir) { W._op(function (pose, c) { return ST.pose.flip(pose, dir, c); }); },
    reset: function () { if (!W.state.pose || W.state.locked) return; W.state.pose = ST.pose.identity(); W.state.pivot = null; W._check(); W.render(); },

    _check: function () {
      var st = W.state;
      if (!st.corr || st.locked) return;
      var M = W.movingPts();
      if (!ST.sim.isAligned(st.fixedPts, M).ok) return;
      var pr = st.corr.pair;
      var from = st.pose, fromFixed = st.fixedPts;
      // 방향만 정확히 맞추고(겹치지 않음) 두 삼각형을 나란히 놓는다
      st.pose = ST.pose.rotate(st.pose, -ST.sim.isAligned(st.fixedPts, M, 360).diff, centroid(M));
      W._sideBySide();
      if (W.ui) W._anim = { from: from, fromFixed: fromFixed, t0: Date.now() };
      st.pair = pr; st.locked = true;
      if (W.ui && W.ui.msg) W.ui.msg.textContent = W.matchText() + (pr.target ? "" : "\n닮은 쌍을 찾았어요! 이번에는 구하는 길이가 들어 있는 쌍도 찾아볼까요?");
      if (W._onMatch) W._onMatch(pr, !!pr.target, st.bySelf, W.matchText());
      if (ST.game) ST.game._workMatched(pr, !!pr.target, st.bySelf);
    },

    // "✨ 모양 일치! △ABD ∽ △ACB (SAS 닮음) · 닮음비 2 : 3" — 첫 칸 삼각형을 입력 순서대로, 둘째는 대응 순서로
    matchText: function () {
      var st = W.state;
      if (!st.pair) return '';
      var first = st.t1, firstIsFixed = ST.input.checkPair(st.problem, first, st.fixedName).ok === false;
      var F = firstIsFixed ? st.fixedName : st.movingName, S = firstIsFixed ? st.movingName : st.fixedName;
      var second = first.split('').map(function (ch) { return S[F.indexOf(ch)]; }).join('');
      var P = st.problem.pts;
      var k = ST.geom.dist(P[second[0]], P[second[1]]) / ST.geom.dist(P[first[0]], P[first[1]]);
      var r = simpleRatio(k), ratio = r ? ' · 닮음비 ' + r[1] + ' : ' + r[0] : '';   // 자연수의 비로 못 쓰면(무리수) 닮음비는 뺀다
      return '✨ 모양 일치! △' + first + ' ∽ △' + second + ' (' + st.pair.cond + ' 닮음)' + ratio;
    },

    // 시범: 의도한 쌍을 넣고 뒤집고 돌려 맞춘다
    demo: function (problem) {
      var token = ++W._token;
      var tp = problem.pairs.filter(function (x) { return x.target; })[0];
      W._setup(problem, tp.a, tp.b, false);
      if (W.ui && W.ui.setInputs) W.ui.setInputs(tp.a, tp.b);
      var run = async function () {
        await sleep(350);
        if (token !== W._token) return;
        var st = W.state;
        var M = W.movingPts();
        if ((ST.geom.area(st.fixedPts[0], st.fixedPts[1], st.fixedPts[2]) > 0) !== (ST.geom.area(M[0], M[1], M[2]) > 0)) {
          st.pose = ST.pose.flip(st.pose, 'h', W._center()); W.render();
          await sleep(450);
          if (token !== W._token) return;
        }
        var diff = ST.sim.isAligned(st.fixedPts, W.movingPts(), 360).diff, steps = 18;
        for (var i = 0; i < steps; i++) {
          st.pose = ST.pose.rotate(st.pose, -diff / steps, W._center()); W.render();
          await sleep(35);
          if (token !== W._token) return;
        }
        W._check();
        W.render();
      };
      W.lastDemo = run();
      return W.lastDemo;
    },

    // 맞춘 뒤: 큰 삼각형은 왼쪽, 작은 삼각형은 오른쪽에 나란히. 자리가 모자라면 둘을 같은 비율로 함께 줄인다(닮음비 그대로)
    _sideBySide: function () {
      // 양 끝 여백 28, 가운데 틈 56 이상 (꼭짓점 글자·길이 글자가 붙지 않게)
      var st = W.state, F = st.fixedPts, bf = bbox(F), bm = bbox(W.movingPts()), edge = 28, mid = 56;
      var fw = bf.x1 - bf.x0, mw = bm.x1 - bm.x0, hh = Math.max(bf.y1 - bf.y0, bm.y1 - bm.y0);
      var s = Math.min(1, (WORK_W - 2 * edge - mid) / (fw + mw), (WORK_H - 60) / hh);
      var fc = [(bf.x0 + bf.x1) / 2, (bf.y0 + bf.y1) / 2], mc = [(bm.x0 + bm.x1) / 2, (bm.y0 + bm.y1) / 2];
      var extra = (WORK_W - 2 * edge - mid - (fw + mw) * s) / 3;
      var left = edge + extra, gap = mid + extra;
      var fT = [left + fw * s / 2, WORK_H / 2], mT = [left + fw * s + gap + mw * s / 2, WORK_H / 2];
      st.fixedPts = F.map(function (q) { return [(q[0] - fc[0]) * s + fT[0], (q[1] - fc[1]) * s + fT[1]]; });
      var m = st.pose.m, t = st.pose.t;
      st.pose = { m: m.map(function (v) { return v * s; }), t: [(t[0] - mc[0]) * s + mT[0], (t[1] - mc[1]) * s + mT[1]] };
    },

    // 맞춤 순간 0.3초 동안 시작 자리에서 나란히 놓인 자리로 미끄러지게 그린다
    _display: function () {
      var st = W.state, a = W._anim;
      if (!a) return { F: st.fixedPts, M: W.movingPts() };
      var k = Math.min(1, (Date.now() - a.t0) / 300);
      if (k >= 1) { W._anim = null; return { F: st.fixedPts, M: W.movingPts() }; }
      var e = 1 - Math.pow(1 - k, 3);
      var mix = function (P0, P1) { return P0.map(function (p, i) { return [p[0] + (P1[i][0] - p[0]) * e, p[1] + (P1[i][1] - p[1]) * e]; }); };
      requestAnimationFrame(W.render);
      return { F: mix(a.fromFixed, st.fixedPts), M: mix(ST.pose.apply(a.from, st.movingBase), W.movingPts()) };
    },

    // 그림에서 알 수 있는 길이: 적힌 길이, 또는 derived(예: BD = BC + CD)로 바로 계산되는 길이
    _knownLength: function (p, seg, depth) {
      var key = function (s) { return s.split('').sort().join(''); }, k = key(seg), v = null;
      if ((depth || 0) > 5) return null;
      p.lengths.forEach(function (d) { if (key(d[0] + d[1]) === k) v = ST.frac.make(d[2][0], d[2][1]); });
      if (v) return v;
      (p.derived || []).forEach(function (e) {
        if (v || key(e[0]) !== k) return;
        var a = W._knownLength(p, e[2], (depth || 0) + 1), b = W._knownLength(p, e[3], (depth || 0) + 1);
        if (a && b) v = e[1] === '+' ? ST.frac.add(a, b) : ST.frac.sub(a, b);
      });
      return v;
    },

    // 변 바깥쪽에 길이: 그림에서 알 수 있는 길이, 구하는 선분은 빨간 '?'
    _lengths: function (svg, names, P) {
      var st = W.state, p = st.problem, key = function (s) { return s.split('').sort().join(''); };
      var c = centroid(P);
      [[0, 1], [1, 2], [0, 2]].forEach(function (ij) {
        var seg = key(names[ij[0]] + names[ij[1]]), text = null, v = W._knownLength(p, seg);
        if (v) text = v[1] === 1 ? '' + v[0] : v[0] + '/' + v[1];
        var isQ = !text && p.target && p.target.seg && key(p.target.seg) === seg;
        if (isQ) text = '?';
        if (!text) return;
        var A = P[ij[0]], B = P[ij[1]], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
        var nx = -(B[1] - A[1]), ny = B[0] - A[0], L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
        if (nx * (mx - c[0]) + ny * (my - c[1]) < 0) { nx = -nx; ny = -ny; }
        el(svg, 'text', { x: mx + nx * 16, y: my + ny * 16, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 17,
          fill: isQ ? '#c0563f' : INK, stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round', 'paint-order': 'stroke', 'class': 'work-len' }, text);
      });
    },

    // ----- 그리기 -----
    render: function () {
      var ui = W.ui;
      if (!ui || !ui.svg) return;
      var svg = ui.svg, st = W.state;
      svg.setAttribute('viewBox', '0 0 ' + WORK_W + ' ' + WORK_H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!st.pose) return;
      var D = W._display(), M = D.M, Fp = D.F;
      var gf = ST.draw.triangle(svg, Fp, st.fixedName.split(''), '#a9cff3');
      gf.g.classList.add('fixed');
      var gm = ST.draw.triangle(svg, M, st.movingName.split(''), '#ffe08a');
      gm.g.classList.add('moving');
      if (st.pair) {
        // 대응변 같은 색, 대응각 같은 개수의 호
        var cols = ['#e07a5f', '#3d8bd9', '#43a047'];
        [[0, 1], [1, 2], [0, 2]].forEach(function (ij, k) {
          [Fp, M].forEach(function (P) {
            el(svg, 'line', { x1: P[ij[0]][0], y1: P[ij[0]][1], x2: P[ij[1]][0], y2: P[ij[1]][1], stroke: cols[k], 'stroke-width': 4, 'stroke-linecap': 'round', 'class': 'corr-side' });
          });
        });
        [0, 1, 2].forEach(function (i) {
          [Fp, M].forEach(function (P) {
            for (var n = 0; n <= i; n++) {
              var info = arcInfo(P[i], P[(i + 1) % 3], P[(i + 2) % 3], 14 + n * 5);
              el(svg, 'path', { d: info.d, fill: 'none', stroke: INK, 'stroke-width': 1.3, 'class': 'corr-arc' });
            }
          });
        });
      } else {
        // 움직이는 삼각형의 꼭짓점 (누르면 회전 중심)
        M.forEach(function (p, i) {
          el(svg, 'circle', { cx: p[0], cy: p[1], r: W.state.pivot === i ? 9 : 7, fill: W.state.pivot === i ? '#e07a5f' : '#fff',
            stroke: INK, 'stroke-width': 2, 'class': 'vtx-handle', 'data-i': i });
        });
        if (W.state.pivot === null) { var c = centroid(M); el(svg, 'circle', { cx: c[0], cy: c[1], r: 4, fill: '#e07a5f', 'class': 'pivot-dot' }); }
      }
      W._lengths(svg, st.fixedName.split(''), Fp);
      W._lengths(svg, st.movingName.split(''), M);
    }
  };
  W._blank();

  // ===== 문제 풀이 흐름 (채점 · 오답 단계 · 힌트 · 시범) =====
  // phase: explore(탐구·제출) → demo(3번째 오답 시범) / showing(정답 뒤 시범) → solved / revealed
  function answerText(p) {
    var a = p.answer;
    if (p.ask === 'ratio') return a[0] + ' : ' + a[1];
    if (p.ask === 'angle') return a[0] + '°';
    return a[1] === 1 ? '' + a[0] : a[0] + '/' + a[1];
  }
  function questionText(p) {
    if (p.ask === 'ratio') return '그림에서 닮은 두 삼각형의 닮음비(작은 삼각형 : 큰 삼각형)는?';
    if (p.ask === 'angle') return '∠' + p.target.angle + '의 크기는?';
    return '선분 ' + p.target.seg + '의 길이는?';
  }
  var GM = ST.game = {
    problem: null, phase: 'explore', rec: null, _gen: 0,
    onChange: null,   // 시범이 끝나 단계가 바뀌면 화면을 다시 그린다
    onNext: null,     // [다음 문제]
    answerText: answerText, questionText: questionText,

    // unlocked: 의도한 쌍의 모양을 맞춰야 정답칸이 풀린다 (한 번 풀리면 그대로)
    unlocked: false, helps: 0,

    start: function (problem) {
      GM._gen++; W.cancel(); W.clear();
      GM.problem = problem; GM.phase = 'explore'; GM.unlocked = false; GM.helps = 0;
      GM.rec = { wrong: 0, selfMatched: false, demoSeen: false, correct: false, revealed: false };
    },
    stop: function () { GM._gen++; W.cancel(); },
    next: function () { if (GM.onNext) GM.onNext(); },

    // 풀린 뒤 두 번째 오답의 힌트: 비례식 빈칸 (SSS 각도는 대응각 찾기)
    _hint: function () {
      var p = GM.problem;
      if (p.ask === 'angle') return '∠' + p.target.chain[0].angle + '에 대응하는 각을 찾아봐요';
      return p.hintRatio;
    },
    // [도움 받기]: 1번째는 쌍 찾기 힌트, 2번째는 시범(끝나면 정답칸이 풀림)
    help: function () {
      if (GM.phase !== 'explore' || GM.unlocked) return { stage: 'none', message: '' };
      GM.helps++;
      if (GM.helps === 1) return { stage: 'hint', message: '힌트: △' + GM.problem.hintTri + '와 닮은 삼각형을 찾아봐요' };
      GM.phase = 'demo';
      GM._demo(function () { GM.phase = 'explore'; GM.rec.demoSeen = true; GM.unlocked = true; });
      return { stage: 'demo', message: '닮은 쌍을 맞추는 모습을 잘 봐요' };
    },
    _demo: function (after) {
      var gen = GM._gen;
      W.demo(GM.problem).then(function () {
        if (gen !== GM._gen) return;      // 문제가 바뀌었거나 [홈으로]를 누른 뒤면 무시
        after();
        if (GM.onChange) GM.onChange();
      });
    },
    // 학생이 직접 의도한 쌍을 맞췄는지 (Task 7의 일치 순간에 불림)
    _workMatched: function (pair, isTarget, bySelf) {
      if (!(GM.rec && GM.phase === 'explore' && isTarget && bySelf)) return;
      GM.rec.selfMatched = true;
      if (!GM.unlocked) { GM.unlocked = true; if (GM.onChange) GM.onChange(); }
    },

    submit: function (input) {
      var p = GM.problem, rec = GM.rec;
      function out(stage, message, g) { return { status: g ? g.status : '', reason: g ? g.reason : '', stage: stage, message: message }; }
      if (GM.phase !== 'explore') return out('blocked', '');
      if (!GM.unlocked) return out('locked', '두 삼각형의 모양을 맞추면 정답을 쓸 수 있어요');
      var g = ST.answer.grade(input, p);
      if (g.status === 'invalid' || g.status === 'reduce') return out(g.status, g.reason, g);
      if (g.status === 'correct') { rec.correct = true; GM.phase = 'solved'; return out('correct', '정답이에요! 🎉', g); }
      rec.wrong++;
      var why = g.reason ? ' · ' + g.reason : '';
      if (rec.wrong === 1) return out('retry', '다시 생각해 봐요' + why, g);
      if (rec.wrong === 2) return out('hint', '다시 생각해 봐요' + why + '\n힌트: ' + GM._hint(), g);
      GM.phase = 'revealed'; rec.revealed = true;
      return out('reveal', '정답은 ' + answerText(p) + '이에요', g);
    }
  };

  // ----- 세트와 결과 -----
  var MODES = ['SSS', 'SAS', 'AA'], SET_SIZE = 10;
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // 문제가 모자라면 있는 만큼. 랜덤은 세 모드 4·3·3(4인 모드는 무작위), SSS는 각도 5 + 닮음비 5
  GM.makeSet = function (mode, problems, rng) {
    rng = rng || Math.random;
    function pick(list, n) { return shuffle(list, rng).slice(0, n); }
    function of(m) { return problems.filter(function (p) { return p.mode === m; }); }
    var set;
    if (mode === 'RANDOM') {
      var big = MODES[Math.floor(rng() * 3)];
      set = [];
      MODES.forEach(function (m) { set = set.concat(pick(of(m), m === big ? 4 : 3)); });
    } else if (mode === 'SSS') {
      var sss = of('SSS');
      set = pick(sss.filter(function (p) { return p.ask === 'angle'; }), SET_SIZE / 2)
        .concat(pick(sss.filter(function (p) { return p.ask === 'ratio'; }), SET_SIZE / 2));
    } else {
      set = pick(of(mode), SET_SIZE);
    }
    return shuffle(set, rng);
  };
  GM.summary = function (records, set) {
    var s = { correct: 0, selfMatched: 0, demoSeen: 0, total: set.length, byMode: {} };
    MODES.forEach(function (m) { s.byMode[m] = { correct: 0, total: 0 }; });
    set.forEach(function (p, i) {
      var r = records[i] || {};
      if (r.correct) s.correct++;
      if (r.selfMatched) s.selfMatched++;
      if (r.demoSeen) s.demoSeen++;
      s.byMode[p.mode].total++;
      if (r.correct) s.byMode[p.mode].correct++;
    });
    return s;
  };

  // ===== 탐구 공간 화면 연결 =====
  function $(id) { return document.getElementById(id); }
  ST.ui = {
    problem: null,
    // 문제 하나를 화면에 올린다 (원본 그림 + 빈 탐구 공간)
    showProblem: function (problem) {
      ST.ui.problem = problem;
      GM.start(problem);
      ST.draw.figure($('figSvg'), problem, { width: FIG_W, height: FIG_H });
      $('tri1').value = ''; $('tri2').value = '';
      $('inputMsg').textContent = ''; $('matchMsg').textContent = '';
      $('question').textContent = questionText(problem);
      ST.ui._guide = problem.ask === 'ratio' ? '작은 삼각형부터, 가장 간단한 자연수의 비로 써요' : '정확한 값으로, 분수는 기약분수로 써요';
      $('feedback').textContent = ''; $('feedback').className = 'feedback';
      $('solution').textContent = ''; $('solution').hidden = true;
      ST.ui.answer.build(problem.ask);
      ST.ui.refresh();
    },

    // 단계에 맞춰 버튼·입력칸을 켜고 끈다
    refresh: function () {
      var ph = GM.phase, busy = ph === 'demo' || ph === 'showing', done = ph === 'solved' || ph === 'revealed';
      var canAnswer = ph === 'explore' && GM.unlocked;
      $('tri1').disabled = busy; $('tri2').disabled = busy;
      document.querySelectorAll('.tools button').forEach(function (b) { b.disabled = busy; });
      document.querySelectorAll('#answerInput input').forEach(function (i) { i.disabled = !canAnswer; });
      $('submitBtn').disabled = !canAnswer;
      $('fracBtn').disabled = !canAnswer;
      $('nextBtn').hidden = !done;
      $('helpBtn').hidden = GM.unlocked || done;
      $('helpBtn').disabled = busy;
      var locked = !GM.unlocked && !done;
      $('answerGuide').textContent = locked ? '🔒 두 삼각형의 모양을 맞추면 정답을 쓸 수 있어요' : ST.ui._guide;
      $('answerGuide').classList.toggle('locked', locked);
      if (ph === 'revealed' && GM.problem) { $('solution').textContent = '풀이: ' + GM.problem.solution; $('solution').hidden = false; }
    },

    initAnswer: function () {
      function submit() {
        if (GM.phase !== 'explore') return;
        var r = GM.submit(ST.ui.answer.value());
        var fb = $('feedback');
        fb.textContent = r.message;
        fb.className = 'feedback ' + (r.stage === 'correct' ? 'good' : (r.stage === 'invalid' || r.stage === 'reduce') ? 'note' : 'bad');
        ST.ui.refresh();
      }
      $('submitBtn').addEventListener('click', submit);
      $('answerInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      $('fracBtn').addEventListener('click', function () { ST.ui.answer.toFraction(); });
      $('nextBtn').addEventListener('click', function () { GM.next(); });
      $('helpBtn').addEventListener('click', function () {
        var r = GM.help();
        if (r.message) $('matchMsg').textContent = r.message;
        ST.ui.refresh();
      });
      GM.onChange = ST.ui.refresh;
    },

    // 정답 입력칸: 일반 / 세로 분수 / 닮음비 두 칸
    answer: {
      ask: 'length', mode: 'plain',
      _input: function (cls, mode) {
        var i = document.createElement('input');
        i.type = 'text'; i.className = cls; i.autocomplete = 'off';
        i.setAttribute('inputmode', mode || 'decimal');
        return i;
      },
      build: function (ask) {
        var A = ST.ui.answer, box = $('answerInput');
        A.ask = ask; box.innerHTML = '';
        $('fracBtn').hidden = ask !== 'length';
        if (ask === 'ratio') {
          var p = A._input('ans-cell', 'numeric'), q = A._input('ans-cell', 'numeric');
          [p, q].forEach(function (i) { i.addEventListener('input', function () { i.value = i.value.replace(/[^0-9]/g, ''); }); });
          var colon = document.createElement('span'); colon.className = 'ans-colon'; colon.textContent = ':';
          box.appendChild(p); box.appendChild(colon); box.appendChild(q);
          A.mode = 'ratio';
          return;
        }
        A.plain('');
        if (ask === 'angle') { var deg = document.createElement('span'); deg.className = 'ans-deg'; deg.textContent = '°'; box.appendChild(deg); }
      },
      plain: function (text) {
        var A = ST.ui.answer, box = $('answerInput');
        box.innerHTML = '';
        var i = A._input('ans-plain', A.ask === 'angle' ? 'numeric' : 'decimal');
        i.value = text;
        i.addEventListener('input', function () {
          var v = i.value.replace(A.ask === 'length' ? /[^0-9./]/g : /[^0-9]/g, '');
          var k = v.indexOf('/');
          if (k >= 0) { A.fraction(v.slice(0, k).replace(/\//g, ''), v.slice(k + 1).replace(/\//g, ''), true); return; }
          i.value = v;
        });
        box.appendChild(i);
        A.mode = 'plain';
        return i;
      },
      // 세로 분수: 분자 위, 분모 아래. 분모에서 빈 칸 Backspace → 분자로, 분자도 비면 일반 칸으로
      fraction: function (num, den, focusDen) {
        var A = ST.ui.answer, box = $('answerInput');
        box.innerHTML = '';
        var f = document.createElement('span'); f.className = 'ans-frac';
        var n = A._input('ans-num'), bar = document.createElement('span'), d = A._input('ans-den');
        bar.className = 'ans-bar';
        n.value = num; d.value = den;
        [n, d].forEach(function (i) { i.addEventListener('input', function () { i.value = i.value.replace(/[^0-9.]/g, ''); }); });
        d.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && d.value === '') { e.preventDefault(); var i = A.plain(n.value); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } });
        n.addEventListener('keydown', function (e) {
          if (e.key === 'Backspace' && n.value === '' && d.value === '') { e.preventDefault(); A.plain('').focus(); }
          if (e.key === '/' ) { e.preventDefault(); d.focus(); }
        });
        f.appendChild(n); f.appendChild(bar); f.appendChild(d);
        box.appendChild(f);
        A.mode = 'frac';
        (focusDen || num ? d : n).focus();
      },
      toFraction: function () {
        var A = ST.ui.answer;
        if (A.mode !== 'plain' || A.ask !== 'length') return;
        A.fraction($('answerInput').querySelector('.ans-plain').value, '', false);
      },
      value: function () {
        var A = ST.ui.answer, ins = $('answerInput').querySelectorAll('input');
        if (A.mode === 'ratio') return [ins[0].value, ins[1].value];
        if (A.mode === 'frac') return ins[0].value + '/' + ins[1].value;
        return ins[0].value;
      },
      clear: function () {
        var A = ST.ui.answer;
        if (A.mode === 'ratio') $('answerInput').querySelectorAll('input').forEach(function (i) { i.value = ''; });
        else A.build(A.ask);
      }
    },
    initWork: function () {
      var svg = $('workSvg'), t1 = $('tri1'), t2 = $('tri2'), inMsg = $('inputMsg'), msg = $('matchMsg');
      W.attach({ svg: svg, msg: msg, setInputs: function (a, b) { t1.value = a; t2.value = b; inMsg.textContent = ''; } });
      // 두 칸 모두 3글자가 되면 바로 꺼내고, 칸을 떠날 때는 덜 쓴 칸도 안내한다
      function onEdit(e) {
        if (!ST.ui.problem) return;
        var a = ST.input.normalize(t1.value), b = ST.input.normalize(t2.value);
        msg.textContent = '';
        if (!a || !b || ((a.length < 3 || b.length < 3) && e.type === 'input')) { W.clear(); inMsg.textContent = ''; return; }
        var r = W.setup(ST.ui.problem, a, b);
        inMsg.textContent = r.ok ? '' : r.message;
      }
      [t1, t2].forEach(function (t) { t.addEventListener('input', onEdit); t.addEventListener('change', onEdit); });
      document.querySelectorAll('.tools button').forEach(function (bt) {
        bt.addEventListener('click', function () {
          var act = bt.getAttribute('data-act');
          if (act === 'rotL') W.rotate(-15); else if (act === 'rotR') W.rotate(15);
          else if (act === 'flipH') W.flip('h'); else if (act === 'flipV') W.flip('v'); else W.reset();
        });
      });
      // 꼭짓점 누르기 = 회전 중심, 노란 삼각형 끌기 = 돌리기
      function svgPoint(e) {
        var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        var q = pt.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y];
      }
      var drag = null;
      svg.addEventListener('pointerdown', function (e) {
        if (W.state.locked || !W.state.pose) return;
        var h = e.target.closest ? e.target.closest('.vtx-handle') : null;
        if (h) { W.setPivot(+h.getAttribute('data-i')); e.preventDefault(); return; }
        if (!(e.target.closest && e.target.closest('.moving'))) return;
        var c = W._center(), p = svgPoint(e);
        drag = { id: e.pointerId, last: Math.atan2(p[1] - c[1], p[0] - c[0]) };
        try { svg.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
        e.preventDefault();
      });
      svg.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var c = W._center(), p = svgPoint(e), now = Math.atan2(p[1] - c[1], p[0] - c[0]);
        var d = (now - drag.last) * 180 / Math.PI;
        if (d > 180) d -= 360; if (d < -180) d += 360;
        drag.last = now;
        W.rotate(d);
        if (W.state.locked) drag = null;
      });
      function end(e) { if (drag && e.pointerId === drag.id) drag = null; }
      svg.addEventListener('pointerup', end);
      svg.addEventListener('pointercancel', end);
    }
  };

  // ===== 화면 전환 =====
  ST.showScreen = function (name) {
    ['home', 'play', 'result'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = (id !== name);
    });
  };

  // ===== 앱 시작 (첫 화면 → 세트 → 결과) =====
  var MODE_NAME = { SSS: 'SSS', SAS: 'SAS', AA: 'AA', RANDOM: '랜덤' };

  // ----- 구글 시트로 결과 보내기 -----
  // 선생님이 받은 웹 앱 주소(끝이 /exec)를 여기에 넣는다
  var SUBMIT_URL = '';
  var WHO_KEY = 'similar-triangles-who';

  function submitToSheet(data, status, retryBtn) {
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(SUBMIT_URL)) {
      status.textContent = '아직 시트 주소가 연결되지 않았습니다. 선생님께 알려 주세요.';
      return;
    }
    var body = new URLSearchParams();
    Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
    status.textContent = '선생님께 보내는 중…'; retryBtn.hidden = true;
    fetch(SUBMIT_URL, { method: 'POST', mode: 'no-cors', body: body })
      .then(function () { status.textContent = '선생님께 제출했습니다. (' + new Date().toLocaleTimeString('ko-KR') + ')'; })
      .catch(function () { status.textContent = '보내지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'; retryBtn.hidden = false; });
  }

  ST.app = {
    mode: null, set: [], records: [], idx: 0, who: null, lastPayload: null,

    // 반·번호: 1~2자리 자연수
    validWho: function (c, n) {
      var ok = function (v) { v = String(v == null ? '' : v).trim(); return /^\d{1,2}$/.test(v) && +v > 0; };
      return ok(c) && ok(n);
    },
    // 시트에 보낼 한 줄 (키는 Code.gs의 FIELDS와 같아야 한다)
    payload: function (mode, who, s) {
      return {
        class: String(who.class).trim(), number: String(who.number).trim(), mode: MODE_NAME[mode],
        correct: s.correct, total: s.total, selfMatched: s.selfMatched, demoSeen: s.demoSeen,
        byMode: mode === 'RANDOM' ? MODES.map(function (m) { return m + ' ' + s.byMode[m].correct + '/' + s.byMode[m].total; }).join(' · ') : ''
      };
    },

    startSet: function (mode) {
      var A = ST.app;
      var c = $('classNo').value, n = $('studentNo').value;
      if (!A.validWho(c, n)) { $('whoMsg').textContent = '반·번호를 먼저 적어요'; return; }
      $('whoMsg').textContent = '';
      A.who = { class: c.trim(), number: n.trim() };
      try { localStorage.setItem(WHO_KEY, JSON.stringify(A.who)); } catch (e) { /* 저장이 막혀도 진행 */ }
      A.mode = mode; A.set = GM.makeSet(mode, window.PROBLEMS || []); A.records = []; A.idx = 0;
      $('homeBtn').hidden = false;
      ST.showScreen('play');
      A.showCurrent();
    },
    showCurrent: function () {
      var A = ST.app;
      $('badge').textContent = MODE_NAME[A.mode] + ' 모드 · ' + (A.idx + 1) + ' / ' + A.set.length;
      ST.ui.showProblem(ST.loadProblem(A.set[A.idx]));
      window.scrollTo(0, 0);
    },
    next: function () {
      var A = ST.app;
      A.records[A.idx] = GM.rec;
      A.idx++;
      if (A.idx < A.set.length) A.showCurrent(); else A.showResult();
    },
    showResult: function () {
      var A = ST.app, s = GM.summary(A.records, A.set);
      GM.stop();
      $('homeBtn').hidden = true; $('badge').textContent = '';
      $('resultTitle').textContent = MODE_NAME[A.mode] + ' 모드 결과';
      var rows = [['맞힌 문제', s.correct + ' / ' + s.total], ['스스로 닮은 쌍을 맞춘 문제', s.selfMatched + ' / ' + s.total], ['시범을 본 문제', s.demoSeen + ' / ' + s.total]];
      if (A.mode === 'RANDOM') MODES.forEach(function (m) { rows.push([m + ' 맞힌 수 / 나온 수', s.byMode[m].correct + ' / ' + s.byMode[m].total]); });
      var body = $('resultBody'); body.innerHTML = '';
      rows.forEach(function (r, i) {
        var p = document.createElement('p'); p.className = 'result-row' + (i >= 3 ? ' sub' : '');
        var a = document.createElement('span'); a.textContent = r[0];
        var b = document.createElement('b'); b.textContent = r[1];
        p.appendChild(a); p.appendChild(b); body.appendChild(p);
      });
      ST.showScreen('result');
      A.lastPayload = A.payload(A.mode, A.who, s);
      submitToSheet(A.lastPayload, $('submitMsg'), $('resendBtn'));
    },
    goHome: function () {
      GM.stop();
      $('homeBtn').hidden = true; $('badge').textContent = '';
      ST.showScreen('home');
    },
    init: function () {
      if (!$('home')) return;   // 테스트 페이지에서는 시작하지 않음
      ST.ui.initWork(); ST.ui.initAnswer();
      GM.onNext = ST.app.next;
      document.querySelectorAll('.mode-card').forEach(function (c) {
        c.addEventListener('click', function () { ST.app.startSet(c.getAttribute('data-mode')); });
      });
      $('homeBtn').addEventListener('click', function () { if (window.confirm('그만할까요?')) ST.app.goHome(); });
      $('retryBtn').addEventListener('click', function () { ST.app.startSet(ST.app.mode); });
      $('resultHomeBtn').addEventListener('click', ST.app.goHome);
      $('resendBtn').addEventListener('click', function () { if (ST.app.lastPayload) submitToSheet(ST.app.lastPayload, $('submitMsg'), $('resendBtn')); });
      // 이 기기에서 전에 적은 반·번호를 채워 둔다
      try {
        var w = JSON.parse(localStorage.getItem(WHO_KEY) || 'null');
        if (w) { $('classNo').value = w.class || ''; $('studentNo').value = w.number || ''; }
      } catch (e) { /* 무시 */ }
      [$('classNo'), $('studentNo')].forEach(function (i) {
        i.addEventListener('input', function () { i.value = i.value.replace(/[^0-9]/g, ''); $('whoMsg').textContent = ''; });
      });
    }
  };
  window.addEventListener('DOMContentLoaded', ST.app.init);
})();
