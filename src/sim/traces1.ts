// 기초 시뮬레이터: binding, functions, branch, boolean, list, maxmin, counter, quantifier
import { Builder, V, code, parseIntIn, parseInts, pyv, type SimDef, type Viz } from './core';

const B = (v: boolean) => (v ? 'True' : 'False');

// ---------------------------------------------------------------- binding
export const binding: SimDef = {
  id: 'binding',
  title: 'Name → Object binding',
  note: '이름(name)이 어떤 객체(object)를 가리키는지만 보여 준다. 실제 Python 의 객체 수명·메모리 관리 전체를 재현하지는 않는다.',
  scenarios: [
    {
      id: 'rebind',
      title: '재바인딩 (int)',
      desc: '대입문은 오른쪽 표현식을 먼저 평가해 객체를 얻고, 왼쪽 이름을 그 객체에 binding 한다.',
      fields: [{ key: 'x', label: 'x 의 초기값', kind: 'int', def: '3' }],
      build(v) {
        const x = parseIntIn(v.x, 'x', -999, 999);
        const b = new Builder(code(`x = ${x}\ny = x\nx = x + 1\nprint(x, y)`));
        const o1 = { id: 1, type: 'int', value: String(x) };
        const o2 = { id: 2, type: 'int', value: String(x + 1) };
        b.s(1, `표현식 ${x} 를 평가해 int 객체를 얻고, 이름 x 를 그 객체에 binding 한다.`, {
          vars: V({ x }),
          viz: [{ kind: 'bindings', names: [['x', 1]], objects: [o1] }],
        });
        b.s(2, 'y = x: 새 객체를 만들지 않는다. y 는 x 가 가리키는 같은 객체에 binding 된다.', {
          vars: V({ x, y: x }),
          viz: [{ kind: 'bindings', names: [['x', 1], ['y', 1]], objects: [o1] }],
        });
        b.s(3, `x + 1 을 평가해 새 int 객체 ${x + 1} 을 얻고, x 를 그 객체에 재바인딩한다. y 의 binding 은 바뀌지 않는다.`, {
          vars: V({ x: x + 1, y: x }),
          viz: [{ kind: 'bindings', names: [['x', 2], ['y', 1]], objects: [o1, o2] }],
          predict: { q: '3번 줄 실행 후 y 의 값은?', a: String(x) },
        });
        b.s(4, 'print 는 두 이름이 가리키는 객체의 값을 출력한다.', {
          vars: V({ x: x + 1, y: x }),
          viz: [{ kind: 'bindings', names: [['x', 2], ['y', 1]], objects: [o1, o2] }],
          out: `${x + 1} ${x}`,
        });
        return b.done(`출력: ${x + 1} ${x}`);
      },
    },
    {
      id: 'alias',
      title: 'Alias 와 mutation (list)',
      desc: '두 이름이 같은 list 객체를 가리키면(alias), 한쪽으로 한 mutation 이 다른 쪽에서도 보인다.',
      fields: [{ key: 'n', label: 'b[0] 에 넣을 값', kind: 'int', def: '9' }],
      build(v) {
        const n = parseIntIn(v.n, '값', -999, 999);
        const b = new Builder(code(`a = [1, 2, 3]\nb = a\nb[0] = ${n}\nc = [${n}, 2, 3]\nprint(a == c, a is c)`));
        const l1 = (first: number) => ({ id: 1, type: 'list', value: pyv([first, 2, 3]) });
        const l2 = { id: 2, type: 'list', value: pyv([n, 2, 3]) };
        b.s(1, 'list 객체를 하나 만들고 a 를 binding 한다.', {
          viz: [{ kind: 'bindings', names: [['a', 1]], objects: [l1(1)] }],
        });
        b.s(2, 'b = a: 복사가 아니다. b 는 a 와 같은 list 객체를 가리키는 alias 다.', {
          viz: [{ kind: 'bindings', names: [['a', 1], ['b', 1]], objects: [l1(1)] }],
        });
        b.s(3, `b[0] = ${n}: 재바인딩이 아니라 객체 자체를 바꾸는 mutation. a 로 보아도 바뀌어 있다.`, {
          viz: [{ kind: 'bindings', names: [['a', 1], ['b', 1]], objects: [l1(n)] }],
          predict: { q: '3번 줄 실행 후 a[0] 의 값은?', a: String(n) },
        });
        b.s(4, 'c 는 값이 같은 별개의 list 객체에 binding 된다.', {
          viz: [{ kind: 'bindings', names: [['a', 1], ['b', 1], ['c', 2]], objects: [l1(n), l2] }],
        });
        b.s(5, '== 는 값의 동등성, is 는 같은 객체인지(identity)를 비교한다.', {
          viz: [{ kind: 'bindings', names: [['a', 1], ['b', 1], ['c', 2]], objects: [l1(n), l2] }],
          out: 'True False',
          predict: { q: 'a is c 의 값은? (True/False)', a: 'False' },
        });
        return b.done('출력: True False');
      },
    },
  ],
};

// ---------------------------------------------------------------- functions
export const functions: SimDef = {
  id: 'functions',
  title: '함수 호출과 frame',
  scenarios: [
    {
      id: 'nested',
      title: '중첩 호출',
      desc: '호출할 때마다 frame 이 스택에 push 되고, return 하면 pop 된다. argument 값이 parameter 에 binding 된다.',
      fields: [{ key: 'x', label: 'f 의 argument', kind: 'int', def: '3' }],
      build(v) {
        const x = parseIntIn(v.x, 'argument', -99, 99);
        const b = new Builder(
          code(`def g(t):\n    u = t * 2\n    return u + 1\n\ndef f(x):\n    y = g(x)\n    return g(y)\n\nresult = f(${x})`),
        );
        const g = (t: number) => t * 2 + 1;
        const y = g(x);
        const r = g(y);
        const fr = (...frames: { name: string; locals: [string, string][] }[]): Viz[] => [
          { kind: 'frames', frames: [{ name: 'global', locals: [] }, ...frames] },
        ];
        b.s(9, `f(${x}) 를 호출한다. 호출 표현식의 값이 정해져야 result 에 binding 할 수 있다.`, { viz: fr() });
        b.s(5, `f 의 frame 을 push. argument ${x} → parameter x.`, { viz: fr({ name: 'f', locals: V({ x }) }) });
        b.s(6, `g(x) 를 호출한다. f 는 반환값을 기다리며 멈춘다.`, { viz: fr({ name: 'f', locals: V({ x }) }) });
        b.s(1, `g 의 frame 을 push. argument ${x} → parameter t.`, {
          viz: fr({ name: 'f', locals: V({ x }) }, { name: 'g', locals: V({ t: x }) }),
        });
        b.s(2, `u = t * 2 = ${x * 2}. u 는 g 의 local namespace 에만 있다.`, {
          viz: fr({ name: 'f', locals: V({ x }) }, { name: 'g', locals: V({ t: x, u: x * 2 }) }),
        });
        b.s(3, `return u + 1 → ${y}. g 의 frame 을 pop 하고 값이 호출 지점으로 돌아간다.`, {
          viz: fr({ name: 'f', locals: V({ x }) }, { name: 'g', locals: V({ t: x, u: x * 2, 'return': y }) }),
          predict: { q: `g(${x}) 의 반환값은?`, a: String(y) },
        });
        b.s(6, `y = ${y}. g 의 local 이었던 t, u 는 더 이상 존재하지 않는다.`, {
          viz: fr({ name: 'f', locals: V({ x, y }) }),
        });
        b.s(7, `return g(y): 먼저 g(${y}) 를 호출해야 한다.`, { viz: fr({ name: 'f', locals: V({ x, y }) }) });
        b.s(1, `새 g frame 을 push. 이전 호출과 독립된 namespace 다. t = ${y}.`, {
          viz: fr({ name: 'f', locals: V({ x, y }) }, { name: 'g', locals: V({ t: y }) }),
        });
        b.s(2, `u = ${y * 2}.`, {
          viz: fr({ name: 'f', locals: V({ x, y }) }, { name: 'g', locals: V({ t: y, u: y * 2 }) }),
        });
        b.s(3, `return ${r}. g frame pop.`, {
          viz: fr({ name: 'f', locals: V({ x, y }) }, { name: 'g', locals: V({ t: y, u: y * 2, 'return': r }) }),
          predict: { q: `g(${y}) 의 반환값은?`, a: String(r) },
        });
        b.s(7, `f 가 ${r} 을 반환한다. f frame pop.`, { viz: fr({ name: 'f', locals: V({ x, y, 'return': r }) }) });
        b.s(9, `global 이름 result 가 ${r} 에 binding 된다.`, {
          viz: [{ kind: 'frames', frames: [{ name: 'global', locals: V({ result: r }) }] }],
        });
        return b.done(`result = ${r}`);
      },
    },
    {
      id: 'none',
      title: 'return 이 없는 함수 → None',
      desc: 'print 는 화면 출력(부수 효과)이고 return 은 값의 반환이다. return 문 없이 끝난 함수의 반환값은 None.',
      fields: [{ key: 'x', label: 'argument', kind: 'int', def: '4' }],
      build(v) {
        const x = parseIntIn(v.x, 'argument', -99, 99);
        const b = new Builder(code(`def show(x):\n    print(x * 2)\n\nr = show(${x})\nprint(r)`));
        const fr = (...frames: { name: string; locals: [string, string][] }[]): Viz[] => [
          { kind: 'frames', frames },
        ];
        b.s(4, `show(${x}) 호출.`, { viz: fr({ name: 'global', locals: [] }) });
        b.s(1, `frame push. x = ${x}.`, { viz: fr({ name: 'global', locals: [] }, { name: 'show', locals: V({ x }) }) });
        b.s(2, `${x * 2} 를 출력한다. 출력은 반환값이 아니다.`, {
          viz: fr({ name: 'global', locals: [] }, { name: 'show', locals: V({ x }) }),
          out: String(x * 2),
        });
        b.s(2, '함수 몸체의 끝에 도달했다. return 문이 없으므로 None 을 반환하고 frame 을 pop 한다.', {
          viz: fr({ name: 'global', locals: [] }, { name: 'show', locals: V({ x, 'return': null }) }),
          predict: { q: `show(${x}) 의 반환값은?`, a: 'None' },
        });
        b.s(4, 'r 은 None 에 binding 된다.', { viz: fr({ name: 'global', locals: V({ r: null }) }) });
        b.s(5, 'None 이 출력된다. "계산은 했는데 값이 None" 이면 return 누락을 의심한다.', {
          viz: fr({ name: 'global', locals: V({ r: null }) }),
          out: 'None',
        });
        return b.done(`출력: ${x * 2}, None`);
      },
    },
  ],
};

// ---------------------------------------------------------------- branch
export const branch: SimDef = {
  id: 'branch',
  title: '분기 경로',
  scenarios: [
    {
      id: 'region',
      title: 'if / elif / else 와 중첩 조건',
      desc: '점 (x, y) 가 좌표축 위면 0, 아니면 사분면 번호를 반환한다. 위에서부터 처음 참인 분기 하나만 실행된다.',
      fields: [
        { key: 'x', label: 'x', kind: 'int', def: '-2' },
        { key: 'y', label: 'y', kind: 'int', def: '5' },
      ],
      build(v) {
        const x = parseIntIn(v.x, 'x', -99, 99);
        const y = parseIntIn(v.y, 'y', -99, 99);
        const b = new Builder(
          code(
            `def region(x, y):\n    if x == 0 or y == 0:\n        return 0\n    elif x > 0:\n        if y > 0:\n            return 1\n        else:\n            return 4\n    else:\n        if y > 0:\n            return 2\n        else:\n            return 3`,
          ),
        );
        const vars = V({ x, y });
        b.s(1, `region(${x}, ${y}) 호출.`, { vars });
        const c1 = x === 0;
        const axis = c1 || y === 0;
        b.s(
          2,
          c1
            ? `x == 0 → True. or 의 왼쪽이 True 이므로 오른쪽 y == 0 은 평가하지 않는다(단락 평가). 조건 전체 True.`
            : `x == 0 → False 이므로 오른쪽을 평가한다. y == 0 → ${B(y === 0)}. 조건 전체 ${B(axis)}.`,
          {
            vars,
            viz: [
              {
                kind: 'table',
                head: ['피연산자', '값'],
                rows: [
                  ['x == 0', B(c1)],
                  ['y == 0', c1 ? '평가 안 함' : B(y === 0)],
                  ['x == 0 or y == 0', B(axis)],
                ],
              },
            ],
            predict: { q: 'x == 0 or y == 0 의 값은? (True/False)', a: B(axis) },
          },
        );
        let result: number;
        if (axis) {
          b.s(3, '좌표축 위의 점. 0 을 반환하며 함수가 끝난다. 아래 분기는 검사하지 않는다.', { vars });
          result = 0;
        } else {
          b.s(4, `elif x > 0 → ${B(x > 0)}.`, { vars, predict: { q: 'x > 0 의 값은? (True/False)', a: B(x > 0) } });
          if (x > 0) {
            b.s(5, `중첩 if: y > 0 → ${B(y > 0)}.`, { vars });
            result = y > 0 ? 1 : 4;
            if (y > 0) b.s(6, '제1사분면.', { vars });
            else {
              b.s(7, 'else 분기로 간다.', { vars });
              b.s(8, '제4사분면.', { vars });
            }
          } else {
            b.s(9, '앞의 조건이 모두 False 였으므로 else 분기. 여기서는 x < 0 임이 보장된다.', { vars });
            b.s(10, `중첩 if: y > 0 → ${B(y > 0)}.`, { vars });
            result = y > 0 ? 2 : 3;
            if (y > 0) b.s(11, '제2사분면.', { vars });
            else {
              b.s(12, 'else 분기로 간다.', { vars });
              b.s(13, '제3사분면.', { vars });
            }
          }
        }
        return b.done(`region(${x}, ${y}) = ${result}`);
      },
    },
    {
      id: 'short',
      title: '단락 평가와 조건의 순서',
      desc: 'and 는 왼쪽이 False 면 오른쪽을 평가하지 않는다. 이 성질로 0 으로 나누는 오류를 막는다.',
      fields: [
        { key: 'n', label: 'n', kind: 'int', def: '12' },
        { key: 'd', label: 'd', kind: 'int', def: '0' },
        {
          key: 'order',
          label: '조건 순서',
          kind: 'select',
          def: 'safe',
          options: [
            ['safe', 'd != 0 and n % d == 0'],
            ['unsafe', 'n % d == 0 and d != 0'],
          ],
        },
      ],
      build(v) {
        const n = parseIntIn(v.n, 'n', -999, 999);
        const d = parseIntIn(v.d, 'd', -99, 99);
        const safe = v.order !== 'unsafe';
        const cond = safe ? 'd != 0 and n % d == 0' : 'n % d == 0 and d != 0';
        const b = new Builder(code(`def divides(d, n):\n    if ${cond}:\n        return True\n    return False`));
        const vars = V({ d, n });
        const pmod = (a: number, m: number) => ((a % m) + m) % m; // Python 의 % 는 제수의 부호를 따른다
        b.s(1, `divides(${d}, ${n}) 호출.`, { vars });
        if (safe) {
          if (d === 0) {
            b.s(2, 'd != 0 → False. and 의 왼쪽이 False 이므로 n % d == 0 은 평가하지 않는다. 나눗셈이 일어나지 않아 안전하다.', {
              vars,
              viz: [{ kind: 'table', head: ['피연산자', '값'], rows: [['d != 0', 'False'], ['n % d == 0', '평가 안 함'], [cond, 'False']] }],
              predict: { q: '오른쪽 피연산자 n % d == 0 은 평가되는가? (True/False)', a: 'False' },
            });
            b.s(4, 'if 몸체를 건너뛰고 False 반환.', { vars });
            return b.done('False');
          }
          const r = pmod(n, Math.abs(d)) === 0;
          b.s(2, `d != 0 → True 이므로 오른쪽을 평가한다. n % d == 0 → ${B(r)}.`, {
            vars,
            viz: [{ kind: 'table', head: ['피연산자', '값'], rows: [['d != 0', 'True'], ['n % d == 0', B(r)], [cond, B(r)]] }],
            predict: { q: `${cond} 의 값은? (True/False)`, a: B(r) },
          });
          b.s(r ? 3 : 4, `${B(r)} 반환.`, { vars });
          return b.done(B(r));
        }
        if (d === 0) {
          b.s(2, 'n % d 를 먼저 평가한다. d 가 0 이므로 ZeroDivisionError. 뒤의 d != 0 검사는 도달하지 못한다.', {
            vars,
            warn: 'ZeroDivisionError: integer modulo by zero',
            viz: [{ kind: 'table', head: ['피연산자', '값'], rows: [['n % d == 0', 'ZeroDivisionError'], ['d != 0', '도달 못함']] }],
          });
          return b.done('ZeroDivisionError — 안전 검사는 위험한 연산보다 앞에 둔다.');
        }
        const r = pmod(n, Math.abs(d)) === 0;
        b.s(2, `n % d == 0 → ${B(r)}.` + (r ? ' 이어서 d != 0 → True.' : ' 왼쪽이 False 이므로 d != 0 은 평가하지 않는다.'), {
          vars,
          viz: [{ kind: 'table', head: ['피연산자', '값'], rows: [['n % d == 0', B(r)], ['d != 0', r ? 'True' : '평가 안 함'], [cond, B(r)]] }],
        });
        b.s(r ? 3 : 4, `${B(r)} 반환. d 가 0 이 아닐 때는 우연히 동작하지만 d = 0 에서 깨진다.`, { vars });
        return b.done(B(r));
      },
    },
  ],
};

// ---------------------------------------------------------------- boolean
const EXPRS: Record<string, { text: string; f: (a: boolean, b: boolean) => boolean }> = {
  and: { text: 'a and b', f: (a, b) => a && b },
  or: { text: 'a or b', f: (a, b) => a || b },
  xor: { text: 'a != b', f: (a, b) => a !== b },
  andnot: { text: 'a and not b', f: (a, b) => a && !b },
  demorgan: { text: 'not (a or b)', f: (a, b) => !(a || b) },
};

export const boolean: SimDef = {
  id: 'boolean',
  title: 'Boolean 식과 predicate',
  scenarios: [
    {
      id: 'table',
      title: 'Truth table',
      desc: 'Boolean 식은 가능한 모든 입력 조합(2ⁿ 행)에 대한 값으로 완전히 결정된다.',
      fields: [
        {
          key: 'expr',
          label: '식',
          kind: 'select',
          def: 'andnot',
          options: Object.entries(EXPRS).map(([k, e]) => [k, e.text] as [string, string]),
        },
      ],
      build(v) {
        const e = EXPRS[v.expr] ?? EXPRS.and;
        const b = new Builder(code(`def p(a, b):\n    return ${e.text}`));
        const combos: [boolean, boolean][] = [
          [false, false],
          [false, true],
          [true, false],
          [true, true],
        ];
        const rows: string[][] = [];
        combos.forEach(([x, y], i) => {
          const r = e.f(x, y);
          rows.push([B(x), B(y), B(r)]);
          b.s(2, `a = ${B(x)}, b = ${B(y)} 일 때 ${e.text} → ${B(r)}.`, {
            vars: V({ a: x, b: y }),
            viz: [{ kind: 'table', head: ['a', 'b', e.text], rows: rows.map((q) => [...q]), hlRow: i }],
            predict: { q: `a = ${B(x)}, b = ${B(y)} 일 때 ${e.text} 의 값은? (True/False)`, a: B(r) },
          });
        });
        const trues = rows.filter((r) => r[2] === 'True').length;
        return b.done(`4행 중 ${trues}행에서 True`);
      },
    },
    {
      id: 'leap',
      title: 'Predicate 분해: 윤년',
      desc: '복합 조건을 부분 조건으로 나누어 하나씩 평가한다. 윤년: 4의 배수이면서 100의 배수가 아니거나, 400의 배수.',
      fields: [{ key: 'y', label: '연도 y', kind: 'int', def: '1900' }],
      build(v) {
        const y = parseIntIn(v.y, 'y', 1, 9999);
        const b = new Builder(code(`def is_leap(y):\n    return (y % 4 == 0 and y % 100 != 0) or y % 400 == 0`));
        const p4 = y % 4 === 0;
        const p100 = y % 100 !== 0;
        const p400 = y % 400 === 0;
        const left = p4 && p100;
        const res = left || p400;
        const rows: string[][] = [];
        const tbl = (): Viz[] => [{ kind: 'table', head: ['부분식', '값'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 }];
        const vars = V({ y });
        b.s(1, `is_leap(${y}) 호출.`, { vars });
        rows.push(['y % 4 == 0', `${y % 4} == 0 → ${B(p4)}`]);
        b.s(2, `y % 4 = ${y % 4}.`, { vars, viz: tbl() });
        if (p4) {
          rows.push(['y % 100 != 0', `${y % 100} != 0 → ${B(p100)}`]);
          b.s(2, `왼쪽이 True 이므로 and 의 오른쪽을 평가한다. y % 100 = ${y % 100}.`, { vars, viz: tbl() });
        } else {
          rows.push(['y % 100 != 0', '평가 안 함 (and 단락)']);
          b.s(2, 'and 의 왼쪽이 False 이므로 오른쪽은 평가하지 않는다.', { vars, viz: tbl() });
        }
        rows.push(['(… and …)', B(left)]);
        b.s(2, `괄호 안의 값은 ${B(left)}.`, { vars, viz: tbl() });
        if (left) {
          rows.push(['y % 400 == 0', '평가 안 함 (or 단락)']);
          b.s(2, 'or 의 왼쪽이 True 이므로 오른쪽은 평가하지 않는다.', { vars, viz: tbl() });
        } else {
          rows.push(['y % 400 == 0', `${y % 400} == 0 → ${B(p400)}`]);
          b.s(2, `or 의 왼쪽이 False 이므로 오른쪽을 평가한다. y % 400 = ${y % 400}.`, { vars, viz: tbl() });
        }
        rows.push(['전체', B(res)]);
        b.s(2, `반환값 ${B(res)}. 비교식의 값이 이미 bool 이므로 if 없이 그대로 return 한다.`, {
          vars,
          viz: tbl(),
          predict: { q: `is_leap(${y}) 의 값은? (True/False)`, a: B(res) },
        });
        return b.done(`is_leap(${y}) = ${B(res)}`);
      },
    },
    {
      id: 'bound',
      title: '경계값: 닫힌 구간과 열린 구간',
      desc: '구간 판정은 경계에서 틀리기 쉽다. 경계값 lo, hi 와 그 바로 바깥 값으로 확인한다.',
      fields: [
        { key: 'x', label: 'x', kind: 'int', def: '5' },
        { key: 'lo', label: 'lo', kind: 'int', def: '2' },
        { key: 'hi', label: 'hi', kind: 'int', def: '5' },
      ],
      build(v) {
        const x = parseIntIn(v.x, 'x', -999, 999);
        const lo = parseIntIn(v.lo, 'lo', -999, 999);
        const hi = parseIntIn(v.hi, 'hi', -999, 999);
        const b = new Builder(
          code(`def in_closed(x, lo, hi):\n    return lo <= x and x <= hi\n\ndef in_open(x, lo, hi):\n    return lo < x and x < hi`),
        );
        const vars = V({ x, lo, hi });
        const c = lo <= x && x <= hi;
        const o = lo < x && x < hi;
        b.s(2, `닫힌 구간 [lo, hi]: ${lo} <= ${x} → ${B(lo <= x)}` + (lo <= x ? `, ${x} <= ${hi} → ${B(x <= hi)}` : ' (오른쪽 평가 안 함)') + `. 결과 ${B(c)}.`, {
          vars,
          predict: { q: `in_closed(${x}, ${lo}, ${hi}) 의 값은? (True/False)`, a: B(c) },
        });
        b.s(5, `열린 구간 (lo, hi): ${lo} < ${x} → ${B(lo < x)}` + (lo < x ? `, ${x} < ${hi} → ${B(x < hi)}` : ' (오른쪽 평가 안 함)') + `. 결과 ${B(o)}.`, {
          vars,
          predict: { q: `in_open(${x}, ${lo}, ${hi}) 의 값은? (True/False)`, a: B(o) },
          viz: [
            {
              kind: 'table',
              title: '경계 근처의 값',
              head: ['x', 'lo <= x <= hi', 'lo < x < hi'],
              rows: [lo - 1, lo, hi, hi + 1].map((t) => [String(t), B(lo <= t && t <= hi), B(lo < t && t < hi)]),
            },
          ],
        });
        return b.done(`닫힌 구간 ${B(c)}, 열린 구간 ${B(o)}` + (c !== o ? ' — x 가 경계 위에 있어 두 정의가 갈린다.' : ''));
      },
    },
  ],
};

// ---------------------------------------------------------------- list
export const list: SimDef = {
  id: 'list',
  title: '리스트: 길이와 인덱스',
  scenarios: [
    {
      id: 'index',
      title: '읽기 · 갱신 · 범위',
      desc: '길이 n 인 리스트의 유효한 인덱스는 0 이상 n-1 이하다. (Python 은 -n 이상 -1 이하의 음수 인덱스도 허용한다.)',
      fields: [
        { key: 'values', label: 'values', kind: 'ints', def: '5, 8, 1, 6' },
        { key: 'i', label: '인덱스 i', kind: 'int', def: '2' },
      ],
      build(v) {
        const a = parseInts(v.values);
        const i = parseIntIn(v.i, 'i', -20, 20);
        const b = new Builder(code(`values = ${pyv(a)}\ni = ${i}\nn = len(values)\nx = values[i]\nvalues[i] = x * 2\nlast = values[n - 1]`));
        const n = a.length;
        const arr = (vals: number[], p?: Record<string, number>): Viz[] => [{ kind: 'array', name: 'values', values: vals, pointers: p }];
        b.s(1, `원소 ${n}개인 list 객체를 만든다.` + (n === 0 ? ' 빈 리스트다.' : ` 인덱스는 0 부터 ${n - 1} 까지.`), { viz: arr(a) });
        b.s(2, `i = ${i}.`, { vars: V({ i }), viz: arr(a) });
        b.s(3, `len(values) = ${n}.`, { vars: V({ i, n }), viz: arr(a), predict: { q: 'len(values) 의 값은?', a: String(n) } });
        if (i >= n || i < -n) {
          b.s(4, `values[${i}] 를 읽으려 하지만 유효 범위는 ` + (n === 0 ? '없다(빈 리스트).' : `${-n} ~ ${n - 1} 이다.`), {
            vars: V({ i, n }),
            viz: arr(a),
            warn: 'IndexError: list index out of range',
          });
          return b.done('IndexError — 인덱스가 범위를 벗어났다. 여기서 실행이 멈춘다.');
        }
        const k = i < 0 ? n + i : i;
        const x = a[k];
        b.s(4, `x = values[${i}] = ${x}.` + (i < 0 ? ` 음수 인덱스 ${i} 는 뒤에서부터 센다 (인덱스 ${k} 와 같은 칸).` : ''), {
          vars: V({ i, n, x }),
          viz: arr(a, { i: k }),
          predict: { q: `values[${i}] 의 값은?`, a: String(x) },
        });
        const a2 = [...a];
        a2[k] = x * 2;
        b.s(5, `values[${i}] 칸의 내용을 ${x * 2} 로 바꾼다 (mutation). 길이는 그대로다.`, { vars: V({ i, n, x }), viz: arr(a2, { i: k }) });
        b.s(6, `마지막 원소의 인덱스는 n - 1 = ${n - 1}. values[n] 은 범위 밖이다.`, {
          vars: V({ i, n, x, last: a2[n - 1] }),
          viz: arr(a2, { 'n-1': n - 1 }),
          predict: { q: 'last 의 값은?', a: String(a2[n - 1]) },
        });
        return b.done(`values = ${pyv(a2)}, last = ${a2[n - 1]}`);
      },
    },
    {
      id: 'traverse',
      title: 'range(len(values)) 순회',
      desc: 'range(len(values)) 는 0, 1, …, len(values)-1 을 차례로 낸다. 빈 리스트면 몸체가 한 번도 실행되지 않는다.',
      fields: [{ key: 'values', label: 'values', kind: 'ints', def: '3, -1, 4, 1' }],
      build(v) {
        const a = parseInts(v.values);
        const b = new Builder(code(`def total(values):\n    s = 0\n    for i in range(len(values)):\n        s += values[i]\n    return s`));
        const arr = (i?: number): Viz[] => [{ kind: 'array', name: 'values', values: a, pointers: i === undefined ? undefined : { i } }];
        let s = 0;
        b.s(1, `total(${pyv(a)}) 호출.`, { viz: arr() });
        b.s(2, 's = 0. 아직 아무 원소도 더하지 않은 상태의 합.', { vars: V({ s }), viz: arr() });
        if (a.length === 0) b.s(3, 'range(0) 은 값을 하나도 내지 않는다. 몸체를 실행하지 않고 반복이 끝난다.', { vars: V({ s }), viz: arr() });
        for (let i = 0; i < a.length; i++) {
          b.s(3, `i = ${i}.`, { vars: V({ i, s }), viz: arr(i) });
          const ns = s + a[i];
          b.s(4, `s = ${s} + (${a[i]}) = ${ns}. 이제 s 는 values[0..${i}] 의 합.`, {
            vars: V({ i, s: ns }),
            viz: arr(i),
            predict: { q: `4번 줄 실행 후 s 의 값은?`, a: String(ns) },
          });
          s = ns;
        }
        if (a.length > 0) b.s(3, `range 가 소진되었다 (i 는 ${a.length} 가 되지 않는다). 반복 종료.`, { vars: V({ s }), viz: arr() });
        b.s(5, `return s.`, { vars: V({ s }), viz: arr() });
        return b.done(`total = ${s}`);
      },
    },
  ],
};

// ---------------------------------------------------------------- maxmin
export const maxmin: SimDef = {
  id: 'maxmin',
  title: 'Max / Min 탐색',
  scenarios: [
    {
      id: 'max',
      title: 'maximum / minimum',
      desc: '음수도 입력해 보자. 빈 리스트는 이 함수의 계약(비어 있지 않은 리스트) 밖이며 IndexError 가 난다.',
      fields: [
        { key: 'values', label: 'values', kind: 'ints', def: '4, 7, 2, 9, 3, 12, 5' },
        { key: 'mode', label: '찾는 값', kind: 'select', def: 'max', options: [['max', '최댓값'], ['min', '최솟값']] },
      ],
      build(v) {
        const a = parseInts(v.values);
        const isMax = v.mode !== 'min';
        const op = isMax ? '>' : '<';
        const fn = isMax ? 'maximum' : 'minimum';
        const word = isMax ? '최댓값' : '최솟값';
        const b = new Builder(
          code(`def ${fn}(values):\n    best = values[0]\n    for i in range(1, len(values)):\n        if values[i] ${op} best:\n            best = values[i]\n    return best`),
        );
        const arr = (i?: number, bi?: number): Viz[] => [
          { kind: 'array', name: 'values', values: a, pointers: { ...(i !== undefined ? { i } : {}), ...(bi !== undefined ? { best: bi } : {}) } },
        ];
        b.s(1, `${fn}(${pyv(a)}) 호출.`, { viz: arr() });
        if (a.length === 0) {
          b.s(2, 'values[0] 을 읽으려 하지만 원소가 없다. 빈 리스트의 최댓값은 정의되지 않으므로, 문제의 계약에서 제외하거나 별도 반환값(예: None)을 정해야 한다.', {
            viz: arr(),
            warn: 'IndexError: list index out of range',
          });
          return b.done('IndexError (빈 리스트는 계약 밖)');
        }
        let best = a[0];
        let bi = 0;
        b.s(2, `best 를 첫 원소 ${best} 로 초기화한다. invariant: best 는 values[0..0] 의 ${word}.`, { vars: V({ best }), viz: arr(undefined, 0) });
        for (let i = 1; i < a.length; i++) {
          b.s(3, `i = ${i}. 아직 보지 않은 원소 values[${i}] = ${a[i]} 를 볼 차례.`, { vars: V({ i, best }), viz: arr(i, bi) });
          const c = isMax ? a[i] > best : a[i] < best;
          b.s(4, `values[${i}] ${op} best: ${a[i]} ${op} ${best} → ${B(c)}. ` + (c ? '다음 단계에서 best 를 갱신한다.' : 'best 는 그대로다.'), {
            vars: V({ i, 'values[i]': a[i], best }),
            viz: arr(i, bi),
            predict: { q: `values[${i}] ${op} best (${a[i]} ${op} ${best}) 의 값은? (True/False)`, a: B(c) },
          });
          if (c) {
            best = a[i];
            bi = i;
            b.s(5, `best = ${best}. invariant 회복: best 는 values[0..${i}] 의 ${word}.`, { vars: V({ i, best }), viz: arr(i, bi) });
          }
        }
        b.s(3, 'range(1, len(values)) 가 소진되었다. 반복 종료.', { vars: V({ best }), viz: arr(undefined, bi) });
        b.s(6, `모든 원소를 보았으므로 best 는 전체의 ${word}.`, { vars: V({ best }), viz: arr(undefined, bi) });
        return b.done(`${fn} = ${best}`);
      },
    },
  ],
};

// ---------------------------------------------------------------- counter
const PREDS: Record<string, { text: string; f: (x: number) => boolean }> = {
  even: { text: 'v % 2 == 0', f: (x) => x % 2 === 0 },
  neg: { text: 'v < 0', f: (x) => x < 0 },
  pos: { text: 'v > 0', f: (x) => x > 0 },
  mul3: { text: 'v % 3 == 0', f: (x) => x % 3 === 0 },
};
const predOptions = Object.entries(PREDS).map(([k, p]) => [k, p.text] as [string, string]);

export const counter: SimDef = {
  id: 'counter',
  title: 'Counter 패턴',
  scenarios: [
    {
      id: 'count',
      title: '조건을 만족하는 원소 수',
      desc: '초기값 0 → 조건을 만족할 때만 1 증가 → 반복이 끝난 뒤 반환.',
      fields: [
        { key: 'values', label: 'values', kind: 'ints', def: '6, 3, 8, -4, 5, 0' },
        { key: 'pred', label: '조건 P(v)', kind: 'select', def: 'even', options: predOptions },
      ],
      build(v) {
        const a = parseInts(v.values);
        const p = PREDS[v.pred] ?? PREDS.even;
        const cond = p.text.replace(/\bv\b/g, 'values[i]');
        const b = new Builder(
          code(`def count_if(values):\n    count = 0\n    for i in range(len(values)):\n        if ${cond}:\n            count += 1\n    return count`),
        );
        const rows: string[][] = [];
        const viz = (i?: number): Viz[] => [
          { kind: 'array', name: 'values', values: a, pointers: i === undefined ? undefined : { i } },
          { kind: 'table', title: '누적표', head: ['i', 'values[i]', '조건', 'count'], rows: rows.map((r) => [...r]), hlRow: rows.length - 1 },
        ];
        let count = 0;
        b.s(1, `count_if(${pyv(a)}) 호출.`, { viz: viz() });
        b.s(2, 'count = 0. 아직 아무것도 세지 않았다.', { vars: V({ count }), viz: viz() });
        for (let i = 0; i < a.length; i++) {
          b.s(3, `i = ${i}.`, { vars: V({ i, count }), viz: viz(i) });
          const c = p.f(a[i]);
          rows.push([String(i), String(a[i]), B(c), String(count + (c ? 1 : 0))]);
          b.s(4, `values[${i}] = ${a[i]} 에 대해 조건 → ${B(c)}.`, {
            vars: V({ i, count }),
            viz: viz(i).map((z, k) => (k === 1 && z.kind === 'table' ? { ...z, rows: z.rows.map((r, j) => (j === rows.length - 1 ? [r[0], r[1], r[2], String(count)] : r)) } : z)),
            predict: { q: `이 원소를 처리한 뒤 count 의 값은?`, a: String(count + (c ? 1 : 0)) },
          });
          if (c) {
            count++;
            b.s(5, `count 가 ${count} 이 된다.`, { vars: V({ i, count }), viz: viz(i) });
          }
        }
        b.s(3, a.length === 0 ? '빈 리스트: 몸체를 한 번도 실행하지 않는다.' : 'range 소진. 반복 종료.', { vars: V({ count }), viz: viz() });
        b.s(6, 'return 은 반복문 밖(들여쓰기 한 단계 바깥)에 있다.', { vars: V({ count }), viz: viz() });
        return b.done(`count = ${count}`);
      },
    },
  ],
};

// ---------------------------------------------------------------- quantifier
export const quantifier: SimDef = {
  id: 'quantifier',
  title: 'Quantifier: exists / forall',
  scenarios: [
    {
      id: 'q',
      title: '∃ 와 ∀ 의 조기 반환',
      desc: '∃: 조건을 만족하는 원소(증거)를 찾는 순간 True. ∀: 반례를 찾는 순간 False. 빈 리스트에서 ∃ 는 False, ∀ 는 True.',
      fields: [
        { key: 'kind', label: '한정사', kind: 'select', def: 'exists', options: [['exists', '∃ exists'], ['forall', '∀ forall']] },
        { key: 'pred', label: '조건 P(v)', kind: 'select', def: 'neg', options: predOptions },
        { key: 'values', label: 'values', kind: 'ints', def: '3, 8, -2, 7' },
      ],
      build(v) {
        const a = parseInts(v.values);
        const p = PREDS[v.pred] ?? PREDS.neg;
        const ex = v.kind !== 'forall';
        const b = new Builder(
          code(
            ex
              ? `def exists(values):\n    for v in values:\n        if ${p.text}:\n            return True\n    return False`
              : `def forall(values):\n    for v in values:\n        if not (${p.text}):\n            return False\n    return True`,
          ),
        );
        const fn = ex ? 'exists' : 'forall';
        const arr = (i?: number, hl?: number[]): Viz[] => [
          { kind: 'array', name: 'values', values: a, pointers: i === undefined ? undefined : { v: i }, hl },
        ];
        b.s(1, `${fn}(${pyv(a)}) 호출. ` + (ex ? `수학적 정의: ∃v ∈ values, ${p.text}.` : `수학적 정의: ∀v ∈ values, ${p.text}.`), { viz: arr() });
        for (let i = 0; i < a.length; i++) {
          b.s(2, `v = ${a[i]} (인덱스 ${i}).`, { vars: V({ v: a[i] }), viz: arr(i) });
          const c = p.f(a[i]);
          const stop = ex ? c : !c;
          b.s(
            3,
            ex
              ? `${p.text} → ${B(c)}.` + (c ? ' 증거를 찾았다.' : ' 증거가 아니다. 계속 찾는다.')
              : `P(v) = ${B(c)} 이므로 not (${p.text}) → ${B(!c)}.` + (!c ? ' 반례를 찾았다.' : ' 반례가 아니다. 계속 확인한다.'),
            {
              vars: V({ v: a[i] }),
              viz: arr(i),
              predict: { q: `v = ${a[i]} 에서 함수가 바로 return 하는가? (True/False)`, a: B(stop) },
            },
          );
          if (stop) {
            b.s(4, `${ex ? 'True' : 'False'} 를 즉시 반환한다. 남은 원소 ${a.length - i - 1}개는 보지 않는다 (조기 반환).`, {
              vars: V({ v: a[i] }),
              viz: arr(i, [i]),
            });
            return b.done(`${fn} = ${ex ? 'True' : 'False'} (인덱스 ${i} 에서 종료)`);
          }
        }
        b.s(2, a.length === 0 ? '빈 리스트: 몸체를 한 번도 실행하지 않는다.' : '모든 원소를 확인했다. 반복 종료.', { viz: arr() });
        b.s(
          5,
          ex
            ? '끝까지 증거가 없었다 → False.' + (a.length === 0 ? ' 빈 리스트에는 증거가 있을 수 없으므로 ∃ 는 False.' : '')
            : '끝까지 반례가 없었다 → True.' + (a.length === 0 ? ' 빈 리스트에는 반례가 있을 수 없으므로 ∀ 는 True (vacuous truth).' : ''),
          { viz: arr() },
        );
        return b.done(`${fn} = ${ex ? 'False' : 'True'}`);
      },
    },
  ],
};
