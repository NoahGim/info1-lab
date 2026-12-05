// 반복·수학·디버깅·로봇 시뮬레이터: while, integer, math, debug, robot
import { Builder, STEP_GUARD, V, code, parseIntIn, parseInts, parseNum, pyf, pyv, type SimDef, type Trace, type Viz } from './core';
import { RobotError, describe, frontIsClear, makeWorld, move, onBeeper, pickBeeper, turnLeft, type World } from './robotWorld';

const B = (v: boolean) => (v ? 'True' : 'False');

// ---------------------------------------------------------------- while
const WHILE_GUARD = 12;

export const whileSim: SimDef = {
  id: 'while',
  title: 'while: 조건 → 몸체 → 상태 변화 → 재검사',
  scenarios: [
    {
      id: 'digits',
      title: '자릿수 세기',
      desc: '반복 횟수를 미리 알 수 없을 때 while 을 쓴다. 매 반복마다 n 이 줄어들어 언젠가 조건이 False 가 된다.',
      fields: [{ key: 'n', label: 'n', kind: 'int', def: '4096' }],
      build(v) {
        let n = parseIntIn(v.n, 'n', 0, 999999999);
        const b = new Builder(code(`def count_digits(n):\n    count = 0\n    while n > 0:\n        n = n // 10\n        count += 1\n    return count`));
        const rows: string[][] = [];
        const tbl = (): Viz[] => [{ kind: 'table', title: '상태표', head: ['검사 시점의 n', 'n > 0', '몸체 후 n', 'count'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 }];
        let count = 0;
        b.s(1, `count_digits(${n}) 호출.`, { vars: V({ n }) });
        b.s(2, 'count = 0.', { vars: V({ n, count }) });
        for (;;) {
          const c = n > 0;
          rows.push([String(n), B(c), c ? '' : '-', c ? '' : String(count)]);
          b.s(3, `조건 검사: ${n} > 0 → ${B(c)}.` + (c ? ' 몸체를 실행한다.' : ' 반복을 빠져나간다.'), {
            vars: V({ n, count }),
            viz: tbl(),
            predict: { q: `n = ${n} 일 때 몸체를 한 번 더 실행하는가? (True/False)`, a: B(c) },
          });
          if (!c) break;
          n = Math.floor(n / 10);
          rows[rows.length - 1][2] = String(n);
          b.s(4, `n = n // 10 → ${n}. 마지막 자릿수를 떼어 낸다 (상태 변화).`, { vars: V({ n, count }), viz: tbl() });
          count++;
          rows[rows.length - 1][3] = String(count);
          b.s(5, `count = ${count}. 다시 3번 줄로 돌아가 조건을 재검사한다.`, { vars: V({ n, count }), viz: tbl() });
        }
        b.s(6, 'return count.' + (count === 0 ? ' n = 0 이면 몸체가 한 번도 실행되지 않아 0 이 된다 — "0 은 한 자리 수" 로 정의하려면 별도 처리가 필요하다.' : ''), {
          vars: V({ n, count }),
          viz: tbl(),
        });
        return b.done(`count = ${count}`);
      },
    },
    {
      id: 'halve',
      title: '절반씩 줄이기',
      desc: 'n 을 2 로 나누는 일을 n 이 1 이 될 때까지 반복한 횟수 (⌊log₂ n⌋).',
      fields: [{ key: 'n', label: 'n', kind: 'int', def: '37' }],
      build(v) {
        let n = parseIntIn(v.n, 'n', 1, 1000000);
        const b = new Builder(code(`def halvings(n):\n    steps = 0\n    while n > 1:\n        n = n // 2\n        steps += 1\n    return steps`));
        const rows: string[][] = [];
        const tbl = (): Viz[] => [{ kind: 'table', title: '상태표', head: ['n', 'n > 1', 'steps'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 }];
        let steps = 0;
        b.s(1, `halvings(${n}) 호출.`, { vars: V({ n }) });
        b.s(2, 'steps = 0.', { vars: V({ n, steps }) });
        for (;;) {
          const c = n > 1;
          rows.push([String(n), B(c), String(steps)]);
          b.s(3, `조건 검사: ${n} > 1 → ${B(c)}.`, { vars: V({ n, steps }), viz: tbl() });
          if (!c) break;
          n = Math.floor(n / 2);
          b.s(4, `n = n // 2 → ${n}.`, { vars: V({ n, steps }), viz: tbl(), predict: { q: '4번 줄 실행 후 n 의 값은?', a: String(n) } });
          steps++;
          b.s(5, `steps = ${steps}.`, { vars: V({ n, steps }), viz: tbl() });
        }
        b.s(6, 'return steps. n 은 양의 정수이고 매번 줄어들므로 반드시 종료한다.', { vars: V({ n, steps }), viz: tbl() });
        return b.done(`steps = ${steps}`);
      },
    },
    {
      id: 'infinite',
      title: '무한 루프: 상태 변화 누락',
      desc: '몸체에서 조건에 쓰인 변수를 바꾸지 않으면 조건이 영원히 True 다. 시뮬레이터는 최대 스텝에서 강제로 멈춘다.',
      fields: [{ key: 'n', label: 'n', kind: 'int', def: '25' }],
      build(v) {
        const n = parseIntIn(v.n, 'n', 0, 999999);
        const b = new Builder(code(`def count_digits(n):\n    count = 0\n    while n > 0:\n        count += 1      # n = n // 10 이 빠졌다\n    return count`));
        let count = 0;
        b.s(1, `count_digits(${n}) 호출.`, { vars: V({ n }) });
        b.s(2, 'count = 0.', { vars: V({ n, count }) });
        if (n <= 0) {
          b.s(3, `${n} > 0 → False. 몸체를 실행하지 않는다.`, { vars: V({ n, count }) });
          b.s(5, 'return 0. 이 입력에서는 버그가 드러나지 않는다.', { vars: V({ n, count }) });
          return b.done('count = 0 (n = 0 에서는 버그가 숨는다)');
        }
        for (let k = 0; k < WHILE_GUARD; k++) {
          b.s(3, `조건 검사: ${n} > 0 → True. n 은 한 번도 바뀌지 않았다.`, { vars: V({ n, count }) });
          count++;
          b.s(4, `count = ${count}. n 은 그대로 ${n}.`, { vars: V({ n, count }) });
        }
        b.s(3, `조건은 여전히 True. 시뮬레이터가 ${WHILE_GUARD}회에서 강제 중단했다. 실제 Python 은 멈추지 않는다.`, {
          vars: V({ n, count }),
          warn: '무한 루프: 조건에 쓰인 n 이 몸체에서 변하지 않는다.',
        });
        return b.done('종료하지 않음', {
          title: '수정',
          body: '몸체에 조건의 변수를 종료 방향으로 바꾸는 문장이 있어야 한다. "매 반복마다 무엇이 줄어드는가?" 를 손코딩 직후 확인한다.',
          code: 'while n > 0:\n    n = n // 10\n    count += 1',
        });
      },
    },
  ],
};

// ---------------------------------------------------------------- integer
export const integer: SimDef = {
  id: 'integer',
  title: '정수 연산: // 와 %',
  scenarios: [
    {
      id: 'digits',
      title: '자릿수 분해',
      desc: 'n % 10 은 일의 자리, n // 10 은 일의 자리를 뗀 나머지 수. 문자열 변환 없이 자릿수를 얻는다.',
      fields: [{ key: 'n', label: 'n', kind: 'int', def: '5073' }],
      build(v) {
        let n = parseIntIn(v.n, 'n', 0, 999999999);
        const b = new Builder(code(`def digits(n):\n    while n > 0:\n        d = n % 10\n        n = n // 10\n        print(d)`));
        const rows: string[][] = [];
        const tbl = (): Viz[] => [{ kind: 'table', title: '상태표', head: ['n', 'd = n % 10', 'n // 10'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 }];
        const out: number[] = [];
        b.s(1, `digits(${n}) 호출.`, { vars: V({ n }) });
        while (n > 0) {
          b.s(2, `${n} > 0 → True.`, { vars: V({ n }), viz: tbl() });
          const d = n % 10;
          const q = Math.floor(n / 10);
          rows.push([String(n), String(d), String(q)]);
          b.s(3, `d = ${n} % 10 = ${d}.`, { vars: V({ n, d }), viz: tbl(), predict: { q: `${n} % 10 의 값은?`, a: String(d) } });
          b.s(4, `n = ${n} // 10 = ${q}.`, { vars: V({ n: q, d }), viz: tbl(), predict: { q: `${n} // 10 의 값은?`, a: String(q) } });
          n = q;
          out.push(d);
          b.s(5, `${d} 출력. 자릿수는 낮은 자리부터 나온다.`, { vars: V({ n, d }), viz: tbl(), out: out.join(' ') });
        }
        b.s(2, `${n} > 0 → False. 종료.`, { vars: V({ n }), viz: tbl() });
        return b.done(out.length ? `낮은 자리부터: ${out.join(', ')}` : '출력 없음 (n = 0)');
      },
    },
    {
      id: 'divisors',
      title: '약수 탐색',
      desc: 'd 가 n 의 약수 ⇔ n % d == 0. 후보 1..n 을 모두 검사한다.',
      fields: [{ key: 'n', label: 'n', kind: 'int', def: '12' }],
      build(v) {
        const n = parseIntIn(v.n, 'n', 1, 40);
        const b = new Builder(code(`def divisors(n):\n    found = []\n    for d in range(1, n + 1):\n        if n % d == 0:\n            found.append(d)\n    return found`));
        const found: number[] = [];
        const viz = (d?: number): Viz[] => [
          { kind: 'array', name: 'd 후보', values: Array.from({ length: n }, (_, i) => i + 1), pointers: d === undefined ? undefined : { d: d - 1 }, hl: found.map((x) => x - 1) },
        ];
        b.s(1, `divisors(${n}) 호출.`, { viz: viz() });
        b.s(2, 'found = [].', { vars: V({ found }), viz: viz() });
        for (let d = 1; d <= n; d++) {
          const r = n % d;
          b.s(3, `d = ${d}.`, { vars: V({ d, found: [...found] }), viz: viz(d) });
          b.s(4, `${n} % ${d} = ${r} → ${B(r === 0)}.`, {
            vars: V({ d, found: [...found] }),
            viz: viz(d),
            predict: d > 1 && d < n ? { q: `${n} % ${d} == 0 의 값은? (True/False)`, a: B(r === 0) } : undefined,
          });
          if (r === 0) {
            found.push(d);
            b.s(5, `${d} 는 약수. found 에 추가.`, { vars: V({ d, found: [...found] }), viz: viz(d) });
          }
        }
        b.s(6, `range(1, n + 1) 은 n 을 포함한다. 약수 ${found.length}개.`, { vars: V({ found: [...found] }), viz: viz() });
        return b.done(`${pyv(found)} (${found.length}개)`);
      },
    },
    {
      id: 'gcd',
      title: 'Euclid 호제법',
      desc: 'gcd(a, b) = gcd(b, a mod b), gcd(a, 0) = a. 두 번째 수가 매번 엄격히 줄어들어 반드시 종료한다.',
      fields: [
        { key: 'a', label: 'a', kind: 'int', def: '48' },
        { key: 'b', label: 'b', kind: 'int', def: '18' },
      ],
      build(v) {
        let a = parseIntIn(v.a, 'a', 1, 999999);
        let bb = parseIntIn(v.b, 'b', 1, 999999);
        const t = new Builder(code(`def gcd(a, b):\n    while b != 0:\n        r = a % b\n        a = b\n        b = r\n    return a`));
        const rows: string[][] = [];
        const tbl = (): Viz[] => [{ kind: 'table', title: '상태표', head: ['a', 'b', 'r = a % b'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 }];
        t.s(1, `gcd(${a}, ${bb}) 호출.`, { vars: V({ a, b: bb }) });
        for (;;) {
          rows.push([String(a), String(bb), bb !== 0 ? '' : '-']);
          t.s(2, `${bb} != 0 → ${B(bb !== 0)}.`, { vars: V({ a, b: bb }), viz: tbl() });
          if (bb === 0) break;
          const r = a % bb;
          rows[rows.length - 1][2] = String(r);
          t.s(3, `r = ${a} % ${bb} = ${r}.`, { vars: V({ a, b: bb, r }), viz: tbl(), predict: { q: `${a} % ${bb} 의 값은?`, a: String(r) } });
          a = bb;
          t.s(4, `a = ${a}.`, { vars: V({ a, b: bb, r }), viz: tbl() });
          bb = r;
          t.s(5, `b = ${bb}. gcd 는 변하지 않았고 b 는 줄었다.`, { vars: V({ a, b: bb, r }), viz: tbl() });
        }
        t.s(6, `b 가 0 이면 gcd(a, 0) = a.`, { vars: V({ a, b: bb }), viz: tbl() });
        return t.done(`gcd = ${a}`);
      },
    },
  ],
};

// ---------------------------------------------------------------- math model
export const mathSim: SimDef = {
  id: 'math',
  title: '수식 → 계산 절차',
  scenarios: [
    {
      id: 'exact',
      title: '등가속도 운동의 위치',
      desc: '가정: 가속도 a 가 일정하다. 이때 x(t) = x₀ + v₀t + ½at². 수식을 부분 계산으로 나누어 코드로 옮긴다.',
      fields: [
        { key: 'x', label: 'x₀ (m)', kind: 'num', def: '10' },
        { key: 'v', label: 'v₀ (m/s)', kind: 'num', def: '0' },
        { key: 'a', label: 'a (m/s²)', kind: 'num', def: '-10' },
        { key: 't', label: 't (s)', kind: 'num', def: '1' },
      ],
      build(val) {
        const x = parseNum(val.x, 'x₀', -1e4, 1e4);
        const v = parseNum(val.v, 'v₀', -1e4, 1e4);
        const a = parseNum(val.a, 'a', -1e3, 1e3);
        const t = parseNum(val.t, 't', 0, 1e3);
        const b = new Builder(code(`def exact_position_demo(x, v, a, t):\n    drift = v * t\n    accel = 0.5 * a * t * t\n    return x + drift + accel`));
        const drift = v * t;
        const accel = 0.5 * a * t * t;
        const res = x + drift + accel;
        const rows: string[][] = [];
        const tbl = (): Viz[] => [{ kind: 'table', title: '부분 계산', head: ['항', '식', '값'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 }];
        b.s(1, '입력과 단위를 확인한다. t >= 0.', { vars: V({ x, v, a, t }) });
        rows.push(['등속 이동분', `v·t = ${v} × ${t}`, String(drift)]);
        b.s(2, `drift = ${drift}.`, { vars: V({ x, v, a, t, drift }), viz: tbl() });
        rows.push(['가속 이동분', `½·a·t² = 0.5 × ${a} × ${t}²`, pyf(accel)]);
        b.s(3, `accel = ${pyf(accel)}. 0.5 가 float 이므로 결과도 float 다.`, {
          vars: V({ x, v, a, t, drift, accel: pyf(accel) }),
          viz: tbl(),
          predict: { q: '0.5 * a * t * t 의 값은?', a: pyf(accel) },
        });
        rows.push(['합', 'x + drift + accel', pyf(res)]);
        b.s(4, `반환값 ${pyf(res)}.`, { vars: V({ drift, accel: pyf(accel) }), viz: tbl() });
        return b.done(`x(${t}) = ${pyf(res)}`);
      },
    },
    {
      id: 'euler',
      title: '(선택 실험) Euler 근사와 정확한 식',
      desc: '작은 시간 간격 dt 마다 x += v·dt, v += a·dt 로 갱신하면 근사값을 얻는다. dt 가 작을수록 정확한 식에 가까워진다. 시험 필수 내용은 아니다.',
      fields: [
        { key: 'a', label: 'a (m/s²)', kind: 'num', def: '-10' },
        { key: 'dt', label: 'dt (s)', kind: 'select', def: '0.25', options: [['0.5', '0.5'], ['0.25', '0.25'], ['0.1', '0.1']] },
      ],
      build(val) {
        const a = parseNum(val.a, 'a', -100, 100);
        const dt = Number(val.dt) || 0.25;
        const n = Math.round(1 / dt);
        const b = new Builder(code(`x = 10.0\nv = 0.0\nfor k in range(${n}):      # dt = ${dt}, 총 1초\n    x = x + v * ${dt}\n    v = v + ${a} * ${dt}`));
        let x = 10;
        let v = 0;
        const rows: string[][] = [['0', pyf(x), pyf(10), '0.0']];
        const tbl = (): Viz[] => [{ kind: 'table', title: 'Euler vs 정확한 식 (x₀ = 10, v₀ = 0)', head: ['t', 'Euler x', '정확한 x', '오차'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 }];
        b.s(1, 'x = 10.0.', { vars: V({ x: pyf(x) }), viz: tbl() });
        b.s(2, 'v = 0.0.', { vars: V({ x: pyf(x), v: pyf(v) }), viz: tbl() });
        for (let k = 0; k < n; k++) {
          b.s(3, `k = ${k}.`, { vars: V({ k, x: pyf(x), v: pyf(v) }), viz: tbl() });
          x = x + v * dt;
          b.s(4, `x 를 현재 속도로 dt 만큼 전진시킨다 → ${pyf(x)}.`, { vars: V({ k, x: pyf(x), v: pyf(v) }), viz: tbl() });
          v = v + a * dt;
          const t = (k + 1) * dt;
          const exact = 10 + 0.5 * a * t * t;
          rows.push([pyf(t), pyf(x), pyf(exact), pyf(x - exact)]);
          b.s(5, `v 를 갱신한다 → ${pyf(v)}. 갱신 순서(x 먼저, v 나중)가 결과를 바꾼다.`, { vars: V({ k, x: pyf(x), v: pyf(v) }), viz: tbl() });
        }
        const exact = 10 + 0.5 * a;
        return b.done(`t = 1 에서 Euler ${pyf(x)}, 정확한 값 ${pyf(exact)}, 오차 ${pyf(x - exact)}`);
      },
    },
  ],
};

// ---------------------------------------------------------------- debug
function debugTrace(b: Builder, got: string, expected: string, bugLine: number, fixTitle: string, fixBody: string, fixCode: string, buggy: boolean): Trace {
  const last = b.steps[b.steps.length - 1];
  if (buggy) last.predict = { q: '원인이 되는 줄 번호는? (숫자)', a: String(bugLine) };
  return b.done(
    buggy ? `실제 ${got} / 기대 ${expected}` + (got === expected ? ' — 이 입력에서는 버그가 드러나지 않는다. 다른 입력을 시도하라.' : ' — 불일치') : `실제 ${got} / 기대 ${expected} — 일치`,
    buggy ? { title: fixTitle, body: fixBody, code: fixCode } : undefined,
  );
}
const versionField = { key: 'ver', label: '코드', kind: 'select' as const, def: 'bug', options: [['bug', '버그가 있는 코드'], ['fix', '수정한 코드']] as [string, string][] };

export const debug: SimDef = {
  id: 'debug',
  title: '코드 추적과 디버깅',
  note: '코드를 눈으로 실행(dry run)해 상태표를 만들고, 기대값과 달라지는 첫 지점을 찾는다.',
  scenarios: [
    {
      id: 'offbyone',
      title: 'Off-by-one',
      desc: '1 + 2 + … + n 을 구하려는 함수. range 의 끝값은 포함되지 않는다.',
      fields: [{ key: 'n', label: 'n', kind: 'int', def: '4' }, versionField],
      build(v) {
        const n = parseIntIn(v.n, 'n', 0, 12);
        const buggy = v.ver !== 'fix';
        const stop = buggy ? n : n + 1;
        const b = new Builder(code(`def sum_to(n):\n    total = 0\n    for i in range(1, ${buggy ? 'n' : 'n + 1'}):\n        total += i\n    return total`));
        const rows: string[][] = [];
        const tbl = (): Viz[] => [{ kind: 'table', title: 'trace', head: ['i', 'total'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 }];
        let total = 0;
        b.s(2, 'total = 0.', { vars: V({ n, total }) });
        for (let i = 1; i < stop; i++) {
          b.s(3, `i = ${i}.`, { vars: V({ n, i, total }), viz: tbl() });
          total += i;
          rows.push([String(i), String(total)]);
          b.s(4, `total = ${total}.`, { vars: V({ n, i, total }), viz: tbl() });
        }
        b.s(3, `range(1, ${stop}) 소진. 마지막으로 낸 값은 ${stop - 1 >= 1 ? stop - 1 : '없음'}.`, { vars: V({ n, total }), viz: tbl() });
        b.s(5, `return ${total}.`, { vars: V({ n, total }), viz: tbl() });
        return debugTrace(b, String(total), String((n * (n + 1)) / 2), 3, '수정', 'range(1, n) 은 1..n-1 만 낸다. n 을 포함하려면 끝값을 n + 1 로 둔다.', 'for i in range(1, n + 1):', buggy);
      },
    },
    {
      id: 'init',
      title: '잘못된 초기값',
      desc: '최댓값을 찾는 함수. 초기값 0 은 "모든 원소가 0 이상" 일 때만 옳다.',
      fields: [{ key: 'values', label: 'values', kind: 'ints', def: '-3, -5, -1' }, versionField],
      build(v) {
        const a = parseInts(v.values);
        if (a.length === 0) throw new Error('비어 있지 않은 리스트를 입력하세요.');
        const buggy = v.ver !== 'fix';
        const b = new Builder(code(`def maximum(values):\n    best = ${buggy ? '0' : 'values[0]'}\n    for i in range(len(values)):\n        if values[i] > best:\n            best = values[i]\n    return best`));
        let best = buggy ? 0 : a[0];
        const arr = (i?: number): Viz[] => [{ kind: 'array', name: 'values', values: a, pointers: i === undefined ? undefined : { i } }];
        b.s(2, `best = ${best}.` + (buggy ? ' 0 은 리스트에 없는 값일 수 있다.' : ''), { vars: V({ best }), viz: arr() });
        for (let i = 0; i < a.length; i++) {
          const c = a[i] > best;
          b.s(4, `i = ${i}: ${a[i]} > ${best} → ${B(c)}.`, { vars: V({ i, best }), viz: arr(i) });
          if (c) {
            best = a[i];
            b.s(5, `best = ${best}.`, { vars: V({ i, best }), viz: arr(i) });
          }
        }
        b.s(6, `return ${best}.`, { vars: V({ best }), viz: arr() });
        return debugTrace(b, String(best), String(Math.max(...a)), 2, '수정', '초기값은 "아직 본 원소가 없다" 가 아니라 "첫 원소까지 본 상태" 로 둔다: best = values[0].', 'best = values[0]', buggy);
      },
    },
    {
      id: 'return',
      title: 'return 의 위치',
      desc: '양수가 하나라도 있는지 판정하는 함수. 반복 안의 else: return False 는 첫 원소만 보고 결론을 낸다.',
      fields: [{ key: 'values', label: 'values', kind: 'ints', def: '-1, 3, 2' }, versionField],
      build(v) {
        const a = parseInts(v.values);
        const buggy = v.ver !== 'fix';
        const b = new Builder(
          code(
            buggy
              ? `def exists_positive(values):\n    for v in values:\n        if v > 0:\n            return True\n        else:\n            return False\n    return False`
              : `def exists_positive(values):\n    for v in values:\n        if v > 0:\n            return True\n    return False`,
          ),
        );
        const arr = (i?: number): Viz[] => [{ kind: 'array', name: 'values', values: a, pointers: i === undefined ? undefined : { v: i } }];
        const expected = B(a.some((x) => x > 0));
        let got = 'False';
        let done = false;
        for (let i = 0; i < a.length && !done; i++) {
          b.s(2, `v = ${a[i]}.`, { vars: V({ v: a[i] }), viz: arr(i) });
          b.s(3, `${a[i]} > 0 → ${B(a[i] > 0)}.`, { vars: V({ v: a[i] }), viz: arr(i) });
          if (a[i] > 0) {
            b.s(4, 'return True.', { viz: arr(i) });
            got = 'True';
            done = true;
          } else if (buggy) {
            b.s(6, `return False — 남은 원소 ${a.length - i - 1}개를 보지 않고 함수가 끝난다.`, { viz: arr(i) });
            done = true;
          }
        }
        if (!done) b.s(buggy ? 7 : 5, '반복이 끝났다. return False.', { viz: arr() });
        return debugTrace(b, got, expected, 5, '수정', '"없다" 는 결론은 모든 원소를 확인한 뒤에만 낼 수 있다. return False 는 반복문 밖에 둔다.', 'for v in values:\n    if v > 0:\n        return True\nreturn False', buggy);
      },
    },
    {
      id: 'reset',
      title: 'Counter 초기화 위치',
      desc: 'i < j 이고 values[i] + values[j] == s 인 쌍의 수. count = 0 이 바깥 반복 안에 있으면 매번 지워진다.',
      fields: [
        { key: 'values', label: 'values', kind: 'ints', def: '1, 2, 1, 2' },
        { key: 's', label: 's', kind: 'int', def: '3' },
        versionField,
      ],
      build(v) {
        const a = parseInts(v.values, 5);
        const s = parseIntIn(v.s, 's', -999, 999);
        const buggy = v.ver !== 'fix';
        const b = new Builder(
          code(
            buggy
              ? `def pair_count(values, s):\n    count = 0\n    for i in range(len(values)):\n        count = 0\n        for j in range(i + 1, len(values)):\n            if values[i] + values[j] == s:\n                count += 1\n    return count`
              : `def pair_count(values, s):\n    count = 0\n    for i in range(len(values)):\n        for j in range(i + 1, len(values)):\n            if values[i] + values[j] == s:\n                count += 1\n    return count`,
          ),
        );
        const L = buggy ? { outer: 3, reset: 4, inner: 5, cond: 6, inc: 7, ret: 8 } : { outer: 3, reset: 0, inner: 4, cond: 5, inc: 6, ret: 7 };
        const arr = (i?: number, j?: number): Viz[] => [
          { kind: 'array', name: 'values', values: a, pointers: { ...(i !== undefined ? { i } : {}), ...(j !== undefined ? { j } : {}) } },
        ];
        let count = 0;
        let expected = 0;
        b.s(2, 'count = 0.', { vars: V({ s, count }), viz: arr() });
        for (let i = 0; i < a.length; i++) {
          b.s(L.outer, `i = ${i}.`, { vars: V({ s, i, count }), viz: arr(i) });
          if (buggy) {
            const lost = count;
            count = 0;
            b.s(L.reset, `count = 0.` + (lost > 0 ? ` 지금까지 센 ${lost}개가 사라졌다.` : ''), { vars: V({ s, i, count }), viz: arr(i), warn: lost > 0 ? `누적값 ${lost} 이 지워짐` : undefined });
          }
          for (let j = i + 1; j < a.length; j++) {
            const c = a[i] + a[j] === s;
            b.s(L.cond, `j = ${j}: ${a[i]} + ${a[j]} == ${s} → ${B(c)}.`, { vars: V({ s, i, j, count }), viz: arr(i, j) });
            if (c) {
              count++;
              expected++;
              b.s(L.inc, `count = ${count}.`, { vars: V({ s, i, j, count }), viz: arr(i, j) });
            }
          }
        }
        b.s(L.ret, `return ${count}.`, { vars: V({ s, count }), viz: arr() });
        return debugTrace(b, String(count), String(expected), 4, '수정', '누적 변수는 누적이 시작되기 전에 한 번만 초기화한다. 초기화 문장의 들여쓰기가 "언제 다시 실행되는가" 를 결정한다.', 'count = 0\nfor i in range(len(values)):\n    for j in range(i + 1, len(values)):', buggy);
      },
    },
  ],
};

// ---------------------------------------------------------------- robot
type RobotProgram = (ctx: {
  w: World;
  at: (line: number, note: string, extra?: { warn?: string; predict?: { q: string; a: string } }) => void;
  act: (line: number, call: string, fn: (w: World) => World) => void;
}) => void;

function robotTrace(src: string, init: World, program: RobotProgram): Trace {
  const b = new Builder(code(src));
  const ctx = {
    w: init,
    at(line: number, note: string, extra: { warn?: string; predict?: { q: string; a: string } } = {}) {
      if (b.steps.length > STEP_GUARD) throw new Halt();
      b.s(line, note, { viz: [{ kind: 'robot', world: ctx.w }], ...extra });
    },
    act(line: number, call: string, fn: (w: World) => World) {
      try {
        ctx.w = fn(ctx.w);
      } catch (e) {
        if (e instanceof RobotError) {
          b.s(line, `${call} 실행 불가. 프로그램이 오류로 멈춘다.`, { viz: [{ kind: 'robot', world: ctx.w }], warn: e.message });
          throw new Halt(e.message);
        }
        throw e;
      }
      ctx.at(line, `${call} → ${describe(ctx.w)}.`);
    },
  };
  b.s(0, `시작 상태: ${describe(init)}.`, { viz: [{ kind: 'robot', world: init }] });
  try {
    program(ctx);
  } catch (e) {
    if (e instanceof Halt) return b.done(e.message ? `오류로 중단 — ${e.message}` : '스텝 한도 초과로 중단');
    throw e;
  }
  return b.done(`종료 상태: ${describe(ctx.w)}`);
}
class Halt extends Error {}

const clearNote = (w: World) => `front_is_clear() → ${B(frontIsClear(w))}.`;

export const robot: SimDef = {
  id: 'robot',
  title: 'Toy Robot (5×5 격자)',
  note: '학교 수업의 로봇 API 는 확인되지 않았다. move / turn_left / front_is_clear / on_beeper / pick_beeper 는 같은 개념을 연습하기 위한 예시 API 다. 좌표는 x 가 오른쪽, y 가 위쪽으로 증가한다.',
  scenarios: [
    {
      id: 'square',
      title: '기본 이동: for 로 사각형 돌기',
      desc: '같은 동작의 반복을 for 로 묶는다. turn_left() 를 4번 하면 원래 방향.',
      fields: [{ key: 'side', label: '한 변의 이동 칸 수', kind: 'int', def: '3' }],
      build(v) {
        const side = parseIntIn(v.side, '칸 수', 1, 6);
        return robotTrace(`for i in range(4):\n    for j in range(${side}):\n        move()\n    turn_left()`, makeWorld(), ({ at, act }) => {
          for (let i = 0; i < 4; i++) {
            at(1, `i = ${i}: ${i + 1}번째 변.`);
            for (let j = 0; j < side; j++) act(3, 'move()', move);
            act(4, 'turn_left()', turnLeft);
          }
        });
      },
    },
    {
      id: 'wall',
      title: 'while: 벽까지 직진',
      desc: '몇 칸 가야 할지 모를 때는 센서 값으로 종료 조건을 만든다.',
      fields: [{ key: 'wall', label: '벽의 x 좌표 (5 = 벽 없음)', kind: 'int', def: '3' }],
      build(v) {
        const wx = parseIntIn(v.wall, '벽의 x 좌표', 1, 5);
        const world = makeWorld({ y: 2, walls: wx < 5 ? [`${wx},2`] : [] });
        return robotTrace(`while front_is_clear():\n    move()\nturn_left()`, world, (c) => {
          for (;;) {
            const ok = frontIsClear(c.w);
            c.at(1, clearNote(c.w) + (ok ? ' 몸체 실행.' : ' 반복 종료.'), { predict: { q: 'front_is_clear() 의 값은? (True/False)', a: B(ok) } });
            if (!ok) break;
            c.act(2, 'move()', move);
          }
          c.act(3, 'turn_left()', turnLeft);
        });
      },
    },
    {
      id: 'beeper',
      title: 'for + if: beeper 줍기',
      desc: '칸마다 beeper 가 있을 때만 줍는다. 마지막 칸을 빠뜨리지 않으려면 이동 횟수와 검사 횟수를 따로 센다 (칸 5개, 이동 4번).',
      fields: [{ key: 'cells', label: 'beeper 가 있는 x 좌표들 (0~4)', kind: 'ints', def: '1, 2, 4' }],
      build(v) {
        const xs = parseInts(v.cells, 5).filter((x) => x >= 0 && x <= 4);
        const beepers: Record<string, number> = {};
        xs.forEach((x) => (beepers[`${x},0`] = (beepers[`${x},0`] ?? 0) + 1));
        return robotTrace(`for i in range(4):\n    if on_beeper():\n        pick_beeper()\n    move()\nif on_beeper():\n    pick_beeper()`, makeWorld({ beepers }), (c) => {
          for (let i = 0; i < 4; i++) {
            c.at(1, `i = ${i}.`);
            const ob = onBeeper(c.w);
            c.at(2, `on_beeper() → ${B(ob)}.`, { predict: { q: 'on_beeper() 의 값은? (True/False)', a: B(ob) } });
            if (ob) c.act(3, 'pick_beeper()', pickBeeper);
            c.act(4, 'move()', move);
          }
          const ob = onBeeper(c.w);
          c.at(5, `반복 뒤 마지막 칸 검사: on_beeper() → ${B(ob)}. 이 줄이 없으면 x = 4 칸을 빠뜨린다 (fencepost).`);
          if (ob) c.act(6, 'pick_beeper()', pickBeeper);
        });
      },
    },
    {
      id: 'auto',
      title: '자율 이동: 센서에 따라 결정',
      desc: '매 스텝마다 센서를 읽고 행동을 고른다. 스텝 수 상한을 두어 반드시 종료하게 한다.',
      fields: [{ key: 'steps', label: '스텝 수 상한', kind: 'int', def: '14' }],
      build(v) {
        const limit = parseIntIn(v.steps, '스텝 수', 1, 30);
        const world = makeWorld({ walls: ['3,0', '4,2', '1,3'], beepers: { '2,0': 1, '2,3': 2, '0,4': 1 } });
        return robotTrace(
          `steps = 0\nwhile steps < ${limit}:\n    if on_beeper():\n        pick_beeper()\n    if front_is_clear():\n        move()\n    else:\n        turn_left()\n    steps += 1`,
          world,
          (c) => {
            let steps = 0;
            c.at(1, 'steps = 0.');
            for (;;) {
              c.at(2, `steps < ${limit}: ${steps} < ${limit} → ${B(steps < limit)}.`);
              if (steps >= limit) break;
              if (onBeeper(c.w)) {
                c.at(3, 'on_beeper() → True.');
                c.act(4, 'pick_beeper()', pickBeeper);
              }
              const ok = frontIsClear(c.w);
              c.at(5, clearNote(c.w), { predict: { q: '이번 스텝에서 로봇은 move 하는가? (True/False)', a: B(ok) } });
              if (ok) c.act(6, 'move()', move);
              else c.act(8, 'turn_left()', turnLeft);
              steps++;
              c.at(9, `steps = ${steps}.`);
            }
          },
        );
      },
    },
    {
      id: 'illegal',
      title: '불법 동작: 검사 없이 move',
      desc: '센서로 확인하지 않고 움직이면 벽 앞에서 오류로 멈춘다.',
      fields: [{ key: 'n', label: 'move 횟수', kind: 'int', def: '6' }],
      build(v) {
        const n = parseIntIn(v.n, 'move 횟수', 1, 8);
        return robotTrace(`for i in range(${n}):\n    move()`, makeWorld({ y: 1 }), ({ at, act }) => {
          for (let i = 0; i < n; i++) {
            at(1, `i = ${i}.`);
            act(2, 'move()', move);
          }
        });
      },
    },
  ],
};
