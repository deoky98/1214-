/* 문제은행 — 좌표는 수학 좌표(y가 위로). build 함수가 정확한 조건으로 좌표를 계산한다.
   형식은 docs/2026-12-14-plan.md '문제 데이터 형식' 참고. */
window.PROBLEMS = [

  // ---------- SAS ----------
  { // 예시1
    id: 'S1-1', mode: 'SAS', type: 'S1', ask: 'length',
    build: function (b) {
      var B = [0, 0], C = [15, 0], A = b.apex(B, C, 12, 18);
      return { A: A, B: B, C: C, D: b.along(A, C, 8) };
    },
    lines: [['A', 'B'], ['B', 'C'], ['A', 'D', 'C'], ['B', 'D']],
    order: [['on', 'D', 'A', 'C']],
    lengths: [['A', 'B', [12, 1], 1], ['A', 'D', [8, 1], -1], ['A', 'C', [18, 1], 1, 0.62], ['B', 'C', [15, 1], 1]],
    pairs: [{ a: 'ABD', b: 'ACB', cond: 'SAS', target: true, anchor: 0,
      basis: [{ kind: 'ratio', sides: [['AB', 'AC'], ['AD', 'AB']] }, { kind: 'common', at: 0 }] }],
    target: { seg: 'BD' }, answer: [10, 1],
    hintTri: 'ABD', hintRatio: 'AB : AC = BD : □',
    reason: '주어진: AB=12, AC=18, AD=8, BC=15 → 알아냄: AB:AC = AD:AB = 2:3, ∠A 공통 → SAS → BD = 15 × 2/3',
    solution: 'AB : AC = BD : CB 이므로 12 : 18 = BD : 15, BD = 10'
  },

  { // 예시2
    id: 'S2-1', mode: 'SAS', type: 'S2', ask: 'length',
    build: function (b) {
      var B = [-6, 0], C = [0, 0], A = b.apex(B, C, 5, 3);
      return { A: A, B: B, C: C, D: b.extend(A, C, 4), E: b.extend(B, C, 8) };
    },
    lines: [['A', 'B'], ['A', 'C', 'D'], ['B', 'C', 'E'], ['D', 'E']],
    order: [['on', 'C', 'A', 'D'], ['on', 'C', 'B', 'E']],
    lengths: [['B', 'A', [5, 1], 1], ['A', 'C', [3, 1], -1], ['B', 'C', [6, 1], -1], ['C', 'E', [8, 1], 1], ['C', 'D', [4, 1], 1]],
    labelPos: { C: [30, 15] },
    pairs: [{ a: 'ACB', b: 'DCE', cond: 'SAS', target: true, anchor: 1,
      basis: [{ kind: 'ratio', sides: [['AC', 'DC'], ['CB', 'CE']] }, { kind: 'vertical', at: 1 }] }],
    target: { seg: 'DE' }, answer: [20, 3],
    hintTri: 'DCE', hintRatio: 'CA : CD = AB : □',
    reason: '주어진: CA=3, CB=6, CD=4, CE=8 → 알아냄: CA:CD = CB:CE = 3:4, ∠ACB=∠DCE (맞꼭지각) → SAS → DE = 5 × 4/3',
    solution: 'CA : CD = AB : DE 이므로 3 : 4 = 5 : DE, DE = 20/3'
  },

  // ---------- AA ----------
  { // 예시3
    id: 'A1-1', mode: 'AA', type: 'A1', ask: 'length',
    build: function (b) {
      var A = [0, 0], B = b.pointAt(A, 245, 8), C = b.pointAt(A, 310, 10);
      return { A: A, B: B, C: C, D: b.along(A, B, 5), E: b.along(A, C, 4) };
    },
    lines: [['A', 'D', 'B'], ['A', 'E', 'C'], ['B', 'C'], ['D', 'E']],
    order: [['on', 'D', 'A', 'B'], ['on', 'E', 'A', 'C']],
    lengths: [['A', 'D', [5, 1], -1], ['A', 'B', [8, 1], 1], ['A', 'E', [4, 1], 1]],
    equal: [[['A', 'D', 'E'], ['A', 'C', 'B']]],
    pairs: [{ a: 'ADE', b: 'ACB', cond: 'AA', target: true, anchor: 0,
      basis: [{ kind: 'common', at: 0 }, { kind: 'equalMark', i: 0, at: 1 }] }],
    target: { seg: 'AC' }, answer: [10, 1],
    hintTri: 'ACB', hintRatio: 'AE : AB = AD : □',
    reason: '주어진: ∠ADE=∠ACB, AD=5, AB=8, AE=4 → 알아냄: ∠A 공통 → AA → AC = 5 × 8/4',
    solution: 'AE : AB = AD : AC 이므로 4 : 8 = 5 : AC, AC = 10'
  },

  { // 예시4
    id: 'A2-1', mode: 'AA', type: 'A2', ask: 'length',
    build: function () {
      return { A: [0, 6], B: [-4, 0], C: [9, 0], D: [0, 0] };
    },
    lines: [['A', 'B'], ['A', 'C'], ['B', 'D', 'C'], ['A', 'D']],
    order: [['on', 'D', 'B', 'C']],
    lengths: [['A', 'D', [6, 1], -1, 0.6], ['B', 'D', [4, 1], 1]],
    right: [['B', 'A', 'C'], ['A', 'D', 'B']],
    labelPos: { D: [13, 16] },
    pairs: [
      { a: 'DBA', b: 'DAC', cond: 'AA', target: true, anchor: 0,
        basis: [{ kind: 'right', at: 0 }, { kind: 'complement', at: 1, via: 'BAD' }] },
      { a: 'ABC', b: 'DBA', cond: 'AA', target: false, anchor: 1,
        basis: [{ kind: 'right', at: 0 }, { kind: 'common', at: 1 }] },
      { a: 'ABC', b: 'DAC', cond: 'AA', target: false, anchor: 2,
        basis: [{ kind: 'right', at: 0 }, { kind: 'common', at: 2 }] }
    ],
    target: { seg: 'CD' }, answer: [9, 1],
    hintTri: 'DAC', hintRatio: 'DB : DA = DA : □',
    reason: '주어진: ∠A=90°, AD⊥BC, AD=6, BD=4 → 알아냄: ∠ADB=∠CDA=90°, ∠DBA=∠DAC (둘 다 90°−∠BAD) → AA → CD = 6 × 6/4',
    solution: 'DB : DA = DA : DC 이므로 4 : 6 = 6 : CD, CD = 9'
  },

  { // 예시5
    id: 'A3-1', mode: 'AA', type: 'A3', ask: 'length',
    build: function (b) {
      var B = [0, 0], C = b.pointAt(B, 72, 6), A = b.apex(B, C, 10, 7);
      return { A: A, B: B, C: C, D: b.extend(B, C, 2), E: b.along(B, A, 4.8) };
    },
    lines: [['B', 'E', 'A'], ['A', 'C'], ['B', 'C', 'D'], ['D', 'E']],
    order: [['on', 'E', 'B', 'A'], ['on', 'C', 'B', 'D']],
    lengths: [['B', 'A', [10, 1], 1], ['A', 'C', [7, 1], 1], ['B', 'C', [6, 1], -1], ['C', 'D', [2, 1], 1]],
    labelPos: { C: [16, 10] },
    equal: [[['B', 'A', 'C'], ['B', 'D', 'E']]],
    derived: [['BD', '+', 'BC', 'CD']],
    pairs: [{ a: 'BAC', b: 'BDE', cond: 'AA', target: true, anchor: 0,
      basis: [{ kind: 'common', at: 0 }, { kind: 'equalMark', i: 0, at: 1 }] }],
    target: { seg: 'DE' }, answer: [28, 5],
    hintTri: 'BDE', hintRatio: 'BA : BD = AC : □',
    reason: '주어진: ∠BAC=∠BDE, AB=10, AC=7, BC=6, CD=2 → 알아냄: ∠B 공통, BD=6+2=8 → AA → DE = 7 × 8/10',
    solution: 'BA : BD = AC : DE 이므로 10 : 8 = 7 : DE, DE = 28/5 (= 5.6)'
  },

  // ---------- SSS ----------
  {
    id: 'T1-1', mode: 'SSS', type: 'T1', ask: 'angle',
    build: function (b) {
      var A = [0, 0], C = [40, 0];
      return { A: A, B: b.apex(C, A, 35, 25), C: C, D: b.apex(A, C, 64, 56) };
    },
    lines: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']],
    lengths: [['A', 'B', [25, 1], 1], ['B', 'C', [35, 1], 1], ['A', 'C', [40, 1], -1], ['C', 'D', [56, 1], 1], ['A', 'D', [64, 1], 1]],
    angles: [['B', 'A', 'C', 60]],
    pairs: [{ a: 'ABC', b: 'ACD', cond: 'SSS', target: true, anchor: 0,
      basis: [{ kind: 'ratio', sides: [['AB', 'AC'], ['BC', 'CD'], ['AC', 'AD']] }] }],
    target: { angle: 'BAD', chain: [{ op: 'given', angle: 'BAC' }, { op: 'corr', angle: 'CAD', from: 'BAC' }, { op: 'sum', angle: 'BAD', parts: ['BAC', 'CAD'] }] },
    answer: [120, 1],
    hintTri: 'ACD', hintRatio: 'AB : AC = BC : CD = AC : AD',
    reason: '주어진: AB=25, BC=35, AC=40, CD=56, AD=64, ∠BAC=60° → 알아냄: 25:40 = 35:56 = 40:64 = 5:8 → SSS (A↔A, B↔C, C↔D) → ∠CAD=∠BAC=60° → ∠BAD = 60°+60°',
    solution: '25 : 40 = 35 : 56 = 40 : 64 = 5 : 8 이므로 △ABC ∽ △ACD, ∠CAD = ∠BAC = 60°, ∠BAD = 120°'
  },

  {
    id: 'T1-2', mode: 'SSS', type: 'T1', ask: 'ratio',
    build: function (b) {
      var A = [0, 0], C = [12, 0];
      return { A: A, B: b.apex(C, A, 10, 8), C: C, D: b.apex(A, C, 18, 15) };
    },
    lines: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']],
    lengths: [['A', 'B', [8, 1], 1], ['B', 'C', [10, 1], 1], ['A', 'C', [12, 1], -1], ['C', 'D', [15, 1], 1], ['A', 'D', [18, 1], 1]],
    pairs: [{ a: 'ABC', b: 'ACD', cond: 'SSS', target: true, anchor: 0,
      basis: [{ kind: 'ratio', sides: [['AB', 'AC'], ['BC', 'CD'], ['AC', 'AD']] }] }],
    target: { ratio: true }, answer: [2, 3],
    hintTri: 'ABC', hintRatio: 'AB : AC = BC : CD = AC : AD',
    reason: '주어진: AB=8, BC=10, AC=12, CD=15, AD=18 → 알아냄: 8:12 = 10:15 = 12:18 = 2:3 → SSS (A↔A, B↔C, C↔D) → 닮음비 2:3',
    solution: '8 : 12 = 10 : 15 = 12 : 18 = 2 : 3 이므로 △ABC ∽ △ACD, 닮음비 2 : 3'
  }
];
