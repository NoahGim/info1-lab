// 10~15장 그림.
import { useState } from 'react';
import { Arrow, Box, Code, Ctrl, Note, Stepper, Svg, Wrap, yesNo } from './figures';
import { Cells, TraceFig, st, type TraceCfg, type TStep } from './figures2';

const upTo = (k: number) => Array.from({ length: k }, (_, i) => i);

// ───────── 10장 Toy Robot ─────────
// 학교 로봇의 실제 함수 이름은 확인되지 않았다. 여기서는 예시 이름을 쓴다.
type Robot = { x: number; y: number; d: number; beepers: string[]; bag: number; err?: string };
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
const DIR = ['동쪽 →', '북쪽 ↑', '서쪽 ←', '남쪽 ↓'];
const key = (x: number, y: number) => `${x},${y}`;
const frontClear = (r: Robot, W: number, H: number) => {
  const nx = r.x + DX[r.d];
  const ny = r.y + DY[r.d];
  return nx >= 0 && nx < W && ny >= 0 && ny < H;
};
const onBeeper = (r: Robot) => r.beepers.includes(key(r.x, r.y));
const doMove = (r: Robot, W: number, H: number): Robot =>
  frontClear(r, W, H) ? { ...r, x: r.x + DX[r.d], y: r.y + DY[r.d] } : { ...r, err: '오류: 앞이 벽이라 move() 를 할 수 없다. 프로그램이 멈춘다.' };
const doTurn = (r: Robot): Robot => ({ ...r, d: (r.d + 1) % 4 });
const doPick = (r: Robot): Robot =>
  onBeeper(r) ? { ...r, beepers: r.beepers.filter((b) => b !== key(r.x, r.y)), bag: r.bag + 1 } : { ...r, err: '오류: 이 칸에는 beeper 가 없어서 pick_beeper() 를 할 수 없다.' };

const RC = 46;
/** 격자와 로봇. 아래 왼쪽이 (0, 0). */
const Grid = ({ x, y, W, H, r }: { x: number; y: number; W: number; H: number; r: Robot }) => {
  const cy = (row: number) => y + (H - 1 - row) * RC;
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={W * RC + 6} height={H * RC + 6} rx={6} className="fig-wall" />
      {upTo(W * H).map((i) => {
        const cx = i % W;
        const row = Math.floor(i / W);
        return <rect key={i} x={x + cx * RC} y={cy(row)} width={RC} height={RC} className="fig-cell" />;
      })}
      {r.beepers.map((b) => {
        const [bx, by] = b.split(',').map(Number);
        const mx = x + bx * RC + RC - 9;
        const my = cy(by) + 9;
        return <rect key={b} x={mx - 5} y={my - 5} width={10} height={10} rx={2} transform={`rotate(45 ${mx} ${my})`} className="fig-dot hot" />;
      })}
      <g className="fig-slide" style={{ transform: `translate(${r.x * RC}px, ${-r.y * RC}px)` }}>
        <g className="fig-turn" style={{ transform: `rotate(${-r.d * 90}deg)`, transformOrigin: `${x + RC / 2}px ${cy(0) + RC / 2}px` }}>
          <circle cx={x + RC / 2} cy={cy(0) + RC / 2} r={15} className={`fig-box ${r.err ? 'hot' : 'name'}`} />
          <path d={`M${x + RC / 2 + 9} ${cy(0) + RC / 2} l-13 -8 v16 z`} className="fig-robot" />
        </g>
      </g>
    </g>
  );
};

/** move / turn_left: 동작은 로봇의 상태를 바꾼다. */
function RobotMoves() {
  const W = 5;
  const H = 3;
  const init: Robot = { x: 0, y: 0, d: 0, beepers: [], bag: 0 };
  const [r, setR] = useState(init);
  const [log, setLog] = useState<string[]>([]);
  const act = (name: string, f: (r: Robot) => Robot) => {
    setR(f(r));
    setLog([...log, name].slice(-6));
  };
  return (
    <Wrap>
      <Svg h={170} label={`로봇은 (${r.x}, ${r.y}) 칸에서 ${DIR[r.d]} 을 보고 있다.${r.err ? ' ' + r.err : ''}`}>
        <Grid x={26} y={14} W={W} H={H} r={r} />
        <Note x={280} y={28} text="로봇의 상태" anchor="start" strong />
        <Box x={280} y={36} w={220} h={30} text={`위치 (${r.x}, ${r.y})`} kind="code" />
        <Box x={280} y={72} w={220} h={30} text={`방향 ${DIR[r.d]}`} kind="code" />
        <Note x={280} y={124} text={`실행한 명령: ${log.join('  ') || '(아직 없음)'}`} anchor="start" />
        <Note x={280} y={148} text={r.err ?? '동작을 하면 위치나 방향이 바뀐다.'} anchor="start" strong />
      </Svg>
      <Ctrl>
        <button className="btn primary" disabled={!!r.err} onClick={() => act('move()', (q) => doMove(q, W, H))}>
          move()
        </button>
        <button className="btn" disabled={!!r.err} onClick={() => act('turn_left()', doTurn)}>
          turn_left()
        </button>
        <button
          className="btn"
          onClick={() => {
            setR(init);
            setLog([]);
          }}
        >
          처음으로
        </button>
        <span>오른쪽으로 도는 명령은 없다. turn_left() 를 세 번 하면 오른쪽을 본다. 벽을 향해 move() 도 해 보자.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 센서는 상태를 바꾸지 않고 True/False 만 알려 준다. */
function RobotSensor() {
  const W = 5;
  const init: Robot = { x: 0, y: 0, d: 0, beepers: ['2,0', '4,0'], bag: 0 };
  const [r, setR] = useState(init);
  const fc = frontClear(r, W, 1);
  const ob = onBeeper(r);
  return (
    <Wrap>
      <Svg h={176} label={`front_is_clear() 는 ${yesNo(fc)}, on_beeper() 는 ${yesNo(ob)}. 주운 beeper 는 ${r.bag} 개.`}>
        <Grid x={26} y={20} W={W} H={1} r={r} />
        <Note x={26} y={90} text="◆ 는 beeper(주울 수 있는 물건)" anchor="start" />
        <Note x={280} y={20} text="센서에게 물어본 결과" anchor="start" strong />
        <g key={`${r.x}${r.d}${r.bag}`} className="fig-pop">
          <Box x={280} y={28} w={220} h={30} text={`front_is_clear() → ${yesNo(fc)}`} kind={fc ? 'value' : 'hot'} />
          <Box x={280} y={64} w={220} h={30} text={`on_beeper() → ${yesNo(ob)}`} kind={ob ? 'value' : 'dim'} />
        </g>
        <Note x={26} y={126} text={`주운 beeper: ${r.bag} 개`} anchor="start" strong />
        <Note x={26} y={150} text={r.err ?? '센서는 물어보기만 한다. 물어봐도 로봇은 그 자리에 그대로다.'} anchor="start" strong />
        <Note x={26} y={170} text="True / False 를 돌려주므로 if 나 while 의 조건에 쓴다." anchor="start" />
      </Svg>
      <Ctrl>
        <button className="btn primary" disabled={!!r.err} onClick={() => setR(doMove(r, W, 1))}>
          move()
        </button>
        <button className="btn" disabled={!!r.err} onClick={() => setR(doPick(r))}>
          pick_beeper()
        </button>
        <button className="btn" onClick={() => setR(init)}>
          처음으로
        </button>
        <span>움직일 때마다 두 센서의 답이 어떻게 바뀌는지 보자.</span>
      </Ctrl>
    </Wrap>
  );
}

type RStep = { line: number; msg: string; r: Robot; bad?: boolean; result?: string };
/** 로봇 프로그램을 한 줄씩 따라가는 틀 */
function RobotTrace({ presets, W, label }: { presets: { name: string; code: string[]; steps: RStep[] }[]; W: number; label: string }) {
  const [pi, setPi] = useState(0);
  const [k, setK] = useState(0);
  const p = presets[pi];
  const n = p.steps.length;
  const s = p.steps[Math.min(k, n - 1)];
  const y0 = 30 + p.code.length * 24;
  return (
    <Wrap>
      <Svg h={y0 + 84} label={`${label} 지금 단계: ${s.msg}`}>
        <Code x={26} y={34} lines={p.code} hot={s.line} w={480} />
        <line x1={20} y1={y0 + 2} x2={500} y2={y0 + 2} className="fig-sep" />
        <Grid x={26} y={y0 + 18} W={W} H={1} r={s.r} />
        {p.steps[0].r.beepers.length > 0 && <Note x={300} y={y0 + 30} text={`주운 beeper: ${s.r.bag} 개`} anchor="start" />}
        {s.result && (
          <g key={`${pi}-${k}`} className="fig-pop">
            <Box x={300} y={y0 + 40} w={200} h={32} text={s.result} kind={s.bad ? 'hot' : 'value'} />
          </g>
        )}
      </Svg>
      <Ctrl>
        <button className="btn" disabled={k === 0} onClick={() => setK(k - 1)}>
          이전
        </button>
        <button className="btn primary" onClick={() => setK(k >= n - 1 ? 0 : k + 1)}>
          {k >= n - 1 ? '처음부터' : '다음 단계'}
        </button>
        <span className="fig-count">
          {Math.min(k, n - 1) + 1} / {n}
        </span>
        {presets.length > 1 &&
          presets.map((q, i) => (
            <button
              key={q.name}
              className="btn"
              disabled={i === pi}
              onClick={() => {
                setPi(i);
                setK(0);
              }}
            >
              {q.name}
            </button>
          ))}
        <span className="fig-msg" aria-live="polite">
          {s.msg}
        </span>
      </Ctrl>
    </Wrap>
  );
}

function RobotFor() {
  const W = 5;
  let r: Robot = { x: 0, y: 0, d: 0, beepers: [], bag: 0 };
  const steps: RStep[] = [{ line: 0, msg: '세 칸 앞으로 가고 싶다. 횟수(3)를 미리 알고 있으므로 for 를 쓴다.', r }];
  for (let i = 0; i < 3; i++) {
    steps.push({ line: 0, msg: `i = ${i}. ${i + 1} 번째 반복을 시작한다.`, r });
    r = doMove(r, W, 1);
    steps.push({ line: 1, msg: `move(). 한 칸 앞으로 갔다. 지금 위치는 ${r.x} 번 칸.`, r });
  }
  steps.push({ line: 0, msg: 'range(3) 이 끝났다. move() 가 정확히 세 번 실행됐다.', r, result: '3 칸 이동 완료' });
  return <RobotTrace W={W} label="횟수를 아는 반복은 for 로 쓴다." presets={[{ name: 'for', code: ['for i in range(3):', '    move()'], steps }]} />;
}

function RobotWhile() {
  const W = 5;
  const run = (x0: number): RStep[] => {
    let r: Robot = { x: x0, y: 0, d: 0, beepers: [], bag: 0 };
    const steps: RStep[] = [{ line: 0, msg: '벽까지 가고 싶다. 몇 칸인지 모르므로 while 과 센서를 쓴다.', r }];
    for (;;) {
      const fc = frontClear(r, W, 1);
      steps.push({ line: 0, msg: `front_is_clear() → ${yesNo(fc)}${fc ? '  앞이 비었다. 몸체를 실행한다.' : '  앞이 막혔다. 반복을 끝낸다.'}`, r });
      if (!fc) break;
      r = doMove(r, W, 1);
      steps.push({ line: 1, msg: 'move(). 한 칸 앞으로 갔다.', r });
    }
    steps.push({ line: 0, msg: '반복이 끝난 직후에는 "앞이 막혔다" 가 확실하다. 로봇은 벽 바로 앞에 있다.', r, result: '벽에 도착' });
    return steps;
  };
  const code = ['while front_is_clear():', '    move()'];
  return (
    <RobotTrace
      W={W}
      label="횟수를 모르는 반복은 while 과 센서로 쓴다."
      presets={[
        { name: '0 번 칸에서 출발', code, steps: run(0) },
        { name: '3 번 칸에서 출발', code, steps: run(3) },
      ]}
    />
  );
}

function RobotFence() {
  const W = 4;
  const run = (last: boolean): { code: string[]; steps: RStep[] } => {
    const code = [
      'while front_is_clear():',
      '    if on_beeper():',
      '        pick_beeper()',
      '    move()',
      ...(last ? ['if on_beeper():              # 마지막 칸을 한 번 더 검사', '    pick_beeper()'] : []),
    ];
    let r: Robot = { x: 0, y: 0, d: 0, beepers: ['0,0', '1,0', '2,0', '3,0'], bag: 0 };
    const steps: RStep[] = [{ line: 0, msg: '칸은 4 개, 칸마다 beeper 가 하나씩 있다. 모두 줍고 싶다.', r }];
    while (frontClear(r, W, 1)) {
      steps.push({ line: 1, msg: `${r.x} 번 칸: on_beeper() → True`, r });
      r = doPick(r);
      steps.push({ line: 2, msg: `pick_beeper(). 지금까지 ${r.bag} 개.`, r });
      r = doMove(r, W, 1);
      steps.push({ line: 3, msg: `move(). ${r.x} 번 칸으로 갔다.`, r });
    }
    steps.push({ line: 0, msg: 'front_is_clear() → False. 반복이 끝났다. 이동은 3 번 했다 (칸 4 개 - 1).', r });
    if (last) {
      steps.push({ line: 4, msg: '마지막 칸은 반복 안에서 검사하지 못했다. 한 번 더 검사한다.', r });
      r = doPick(r);
      steps.push({ line: 5, msg: `pick_beeper(). 모두 ${r.bag} 개를 주웠다.`, r, result: `${r.bag} 개 주움` });
    } else steps.push({ line: 3, msg: '마지막 칸의 beeper 가 그대로 남았다! 칸은 4 개인데 검사는 3 번만 했기 때문이다.', r, result: `${r.bag} 개만 주움`, bad: true });
    return { code, steps };
  };
  return (
    <RobotTrace
      W={W}
      label="칸이 n 개면 이동은 n - 1 번이다. 마지막 칸은 따로 검사해야 한다."
      presets={[
        { name: '반복만 쓴 코드', ...run(false) },
        { name: '마지막 칸 검사 추가', ...run(true) },
      ]}
    />
  );
}

// ───────── 11장 정수 연산과 수론 ─────────

/** 약수 판정: n % d == 0 */
function DivisorCheck() {
  const [n, setN] = useState(12);
  const ds = upTo(n).map((i) => i + 1);
  const hits = ds.filter((d) => n % d === 0);
  return (
    <Wrap>
      <Svg w={600} h={170} label={`${n} 의 약수는 ${hits.join(', ')} 로 ${hits.length} 개이고 합은 ${hits.reduce((a, b) => a + b, 0)} 이다.`}>
        <Note x={26} y={20} text={`d = 1 부터 ${n} 까지, ${n} % d 가 0 인 것이 약수`} anchor="start" strong />
        <Note x={26} y={48} text="d" anchor="start" />
        <Cells x={56} y={28} items={ds} ok={hits.map((d) => d - 1)} showIndex={false} />
        <Note x={26} y={96} text="n % d" anchor="start" />
        <Cells x={56} y={76} items={ds.map((d) => n % d)} ok={hits.map((d) => d - 1)} showIndex={false} />
        <Note x={26} y={138} text={`약수: ${hits.join(', ')}`} anchor="start" strong />
        <Note x={26} y={160} text={`개수 ${hits.length} 개 (세기 패턴)      합 ${hits.reduce((a, b) => a + b, 0)} (더하기 패턴)`} anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="n" v={n} set={setN} min={1} max={12} />
        <span>나머지가 0 인 칸이 약수다. n 을 7 이나 11 로 바꿔 보자.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 소수 판정: 2 이상 n 미만에서 약수(반례)를 찾는다. */
function PrimeCheck() {
  const [n, setN] = useState(9);
  const ds = upTo(Math.max(0, n - 2)).map((i) => i + 2);
  const first = ds.find((d) => n % d === 0);
  const prime = n >= 2 && first === undefined;
  return (
    <Wrap>
      <Svg
        w={600}
        h={170}
        label={
          n < 2 ? `${n} 은 2 보다 작아서 소수가 아니다.` : prime ? `${n} 은 2 부터 ${n - 1} 까지 어느 수로도 나누어떨어지지 않으므로 소수다.` : `${n} 은 ${first} 로 나누어떨어지므로 소수가 아니다.`
        }
      >
        <Note x={26} y={20} text={n < 2 ? `${n} 은 2 보다 작다. 검사할 것도 없이 소수가 아니다.` : `d = 2 부터 ${n - 1} 까지, ${n} 을 나누어떨어지게 하는 d 가 있는가?`} anchor="start" strong />
        {ds.length > 0 && (
          <g>
            <Note x={26} y={48} text="d" anchor="start" />
            <Cells x={56} y={28} items={ds} hot={first !== undefined ? [first - 2] : []} ok={first !== undefined ? upTo(first - 2) : upTo(ds.length)} showIndex={false} />
            <Note x={26} y={96} text="n % d" anchor="start" />
            <Cells x={56} y={76} items={ds.map((d) => (first !== undefined && d > first ? '·' : n % d))} hot={first !== undefined ? [first - 2] : []} showIndex={false} />
          </g>
        )}
        <g key={n} className="fig-pop">
          <Box x={26} y={124} w={240} h={34} text={prime ? `${n} 은 소수다` : `${n} 은 소수가 아니다`} kind={prime ? 'value' : 'hot'} />
        </g>
        <Note x={280} y={146} text={n < 2 ? '' : prime ? '끝까지 봤는데 나누어떨어지는 d 가 없었다.' : `d = ${first} 에서 나누어떨어졌다. 그 뒤는 볼 필요가 없다.`} anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="n" v={n} set={setN} min={0} max={13} />
        <span>"모두 그러한가" 패턴(8장)이다. 어긋나는 d 하나만 찾으면 소수가 아니다.</span>
      </Ctrl>
    </Wrap>
  );
}

const digitProduct = (n0: number): TraceCfg => {
  const code = [
    'def digit_product(n):          # 각 자리 숫자의 곱',
    '    prod = 1',
    '    while n > 0:',
    '        prod *= n % 10         # 마지막 자리',
    '        n = n // 10            # 마지막 자리를 뗀다',
    '    return prod',
  ];
  let n = n0;
  let prod = 1;
  const steps: TStep[] = [st(1, '곱이므로 1 로 시작한다.', { n, prod })];
  while (n > 0) {
    const d = n % 10;
    steps.push(st(2, `${n} > 0 → True. 아직 자리가 남았다.`, { n, prod }));
    const old = prod;
    prod *= d;
    steps.push(st(3, `${n} % 10 = ${d} (마지막 자리).  prod = ${old} * ${d} = ${prod}`, { n, prod }));
    const on = n;
    n = Math.floor(n / 10);
    steps.push(st(4, `${on} // 10 = ${n}.  마지막 자리가 떨어져 나갔다.`, { n, prod }));
  }
  steps.push(st(2, '0 > 0 → False. 자리를 다 썼다.', { n, prod }));
  steps.push(st(5, `${String(n0).split('').join(' × ')} = ${prod}`, { n, prod }, { result: `digit_product(${n0}) → ${prod}` }));
  return { code, steps };
};
function DigitsFig() {
  return (
    <TraceFig
      label="% 10 으로 마지막 자리를 꺼내고 // 10 으로 그 자리를 뗀다."
      presets={[
        { name: 'n = 472', cfg: digitProduct(472) },
        { name: 'n = 305', cfg: digitProduct(305) },
      ]}
    />
  );
}

/** 유클리드 호제법: (a, b) → (b, a % b) 를 b 가 0 이 될 때까지. */
function Euclid() {
  const PAIRS: [number, number][] = [
    [48, 18],
    [35, 12],
  ];
  const [pi, setPi] = useState(0);
  const [k, setK] = useState(0);
  const rows: [number, number][] = [PAIRS[pi]];
  while (rows[rows.length - 1][1] !== 0) {
    const [a, b] = rows[rows.length - 1];
    rows.push([b, a % b]);
  }
  const shown = rows.slice(0, k + 1);
  const done = k >= rows.length - 1;
  return (
    <Wrap>
      <Svg h={40 + rows.length * 38 + 30} label={`${PAIRS[pi][0]} 과 ${PAIRS[pi][1]} 의 최대공약수를 구한다. ${done ? `b 가 0 이 되었고 답은 ${rows[rows.length - 1][0]} 이다.` : ''}`}>
        <Note x={26} y={22} text="(a, b) 를 (b, a % b) 로 바꾸기를 b 가 0 이 될 때까지 반복" anchor="start" strong />
        {shown.map(([a, b], i) => (
          <g key={`${pi}-${i}`} className="fig-in">
            <Box x={26} y={34 + i * 38} w={64} h={30} text={String(a)} kind={b === 0 ? 'value' : 'code'} />
            <Box x={96} y={34 + i * 38} w={64} h={30} text={String(b)} kind={b === 0 ? 'dim' : 'code'} />
            <Note x={176} y={54 + i * 38} text={b === 0 ? `b 가 0 이다. 끝. 최대공약수는 a = ${a}` : `${a} % ${b} = ${a % b}   →   다음은 (${b}, ${a % b})`} anchor="start" strong={b === 0} />
          </g>
        ))}
        <Note x={26} y={34 + rows.length * 38 + 20} text="두 수가 계속 작아지므로 반드시 끝난다 (9장)." anchor="start" />
      </Svg>
      <Ctrl>
        <button className="btn primary" onClick={() => setK(done ? 0 : k + 1)}>
          {done ? '처음부터' : '다음 단계'}
        </button>
        {PAIRS.map(([a, b], i) => (
          <button
            key={a}
            className="btn"
            disabled={i === pi}
            onClick={() => {
              setPi(i);
              setK(0);
            }}
          >
            ({a}, {b})
          </button>
        ))}
        <span>a 와 b 를 함께 바꾸므로 줄의 순서에 주의한다 (9장).</span>
      </Ctrl>
    </Wrap>
  );
}

/** 약수는 짝을 이룬다. 작은 쪽(d * d <= n)만 보면 된다. */
function SqrtBound() {
  const NS = [12, 16, 30];
  const [n, setN] = useState(12);
  const pairs = upTo(n)
    .map((i) => i + 1)
    .filter((d) => n % d === 0 && d * d <= n)
    .map((d) => [d, n / d]);
  return (
    <Wrap>
      <Svg h={150} label={`${n} 의 약수는 ${pairs.map(([a, b]) => `${a} × ${b}`).join(', ')} 처럼 짝을 이룬다. 작은 쪽만 찾으면 큰 쪽은 나눗셈으로 나온다.`}>
        <Note x={26} y={22} text={`${n} 의 약수는 곱해서 ${n} 이 되는 짝을 이룬다`} anchor="start" strong />
        {pairs.map(([a, b], i) => (
          <g key={`${n}-${a}`} className="fig-in">
            <Box x={26 + i * 120} y={34} w={110} text={`${a} × ${b}`} kind={a === b ? 'hot' : 'value'} />
          </g>
        ))}
        <Note x={26} y={98} text={`짝에서 작은 쪽 d 는 항상 d * d <= ${n} 이다.`} anchor="start" />
        <Note x={26} y={118} text={`그래서 d 를 ${pairs[pairs.length - 1][0]} 까지만 봐도 약수를 모두 알 수 있다 (1 부터 ${n} 까지 다 보지 않아도 된다).`} anchor="start" />
        <Note x={26} y={140} text="먼저 정의대로 끝까지 보는 코드를 옳게 쓰고, 여유가 있을 때만 줄인다." anchor="start" strong />
      </Svg>
      <Ctrl>
        <span>n 바꿔 보기:</span>
        {NS.map((v) => (
          <button key={v} className="btn" disabled={v === n} onClick={() => setN(v)}>
            {v}
          </button>
        ))}
        <span>16 은 4 × 4 처럼 같은 수끼리 짝이 되는 경우가 있다.</span>
      </Ctrl>
    </Wrap>
  );
}

// ───────── 12장 중첩 반복과 조합 ─────────
const GC = 40;
/** (a, b) 표. 가로가 b, 세로가 a. */
const PairGrid = ({
  x,
  y,
  rows,
  cols,
  kind,
  text,
}: {
  x: number;
  y: number;
  rows: number;
  cols: number;
  kind: (a: number, b: number) => 'code' | 'value' | 'hot' | 'dim';
  text?: (a: number, b: number) => string;
}) => (
  <g>
    <Note x={x + (cols * GC) / 2} y={y - 22} text="b →" />
    <Note x={x - 16} y={y - 22} text="a ↓" />
    {upTo(cols).map((j) => (
      <Note key={`c${j}`} x={x + j * GC + GC / 2 - 2} y={y - 6} text={String(j + 1)} />
    ))}
    {upTo(rows).map((i) => (
      <g key={i}>
        <Note x={x - 10} y={y + i * GC + GC / 2 + 2} text={String(i + 1)} />
        {upTo(cols).map((j) => (
          <Box key={j} x={x + j * GC} y={y + i * GC} w={GC - 4} h={GC - 4} text={text ? text(i + 1, j + 1) : ''} kind={kind(i + 1, j + 1)} />
        ))}
      </g>
    ))}
  </g>
);

/** 중첩 반복: 바깥 변수가 고정된 동안 안쪽이 처음부터 끝까지 돈다. */
function NestedLoop() {
  const R = 3;
  const C = 4;
  const [k, setK] = useState(0);
  const a = Math.min(R, Math.floor((k - 1) / C) + 1);
  const b = k === 0 ? 0 : ((k - 1) % C) + 1;
  const done = k >= R * C;
  return (
    <Wrap>
      <Svg h={196} label={k === 0 ? '아직 시작하지 않았다.' : `a 는 ${a}, b 는 ${b}. 안쪽 몸체가 지금까지 ${k} 번 실행됐다.`}>
        <Code x={26} y={34} w={230} hot={k === 0 ? 0 : 2} lines={['for a in range(1, 4):', '    for b in range(1, 5):', '        print(a, b)']} />
        <Note x={26} y={120} text={k === 0 ? '"다음" 을 눌러 시작' : `지금  a = ${a},  b = ${b}`} anchor="start" strong />
        <Note x={26} y={144} text={`안쪽 몸체 실행 횟수: ${k} 번`} anchor="start" />
        <Note
          x={26}
          y={168}
          text={done ? '모두 3 × 4 = 12 번. 두 범위 크기의 곱이다.' : b === C ? 'b 가 끝까지 갔다. 다음에는 a 가 하나 늘고 b 는 다시 1 부터.' : 'a 가 그대로인 동안 b 만 1, 2, 3, 4 로 바뀐다.'}
          anchor="start"
        />
        <PairGrid
          x={320}
          y={44}
          rows={R}
          cols={C}
          kind={(i, j) => ((i - 1) * C + j < k ? 'value' : (i - 1) * C + j === k ? 'hot' : 'dim')}
          text={(i, j) => ((i - 1) * C + j <= k ? `${i},${j}` : '')}
        />
      </Svg>
      <Ctrl>
        <button className="btn" disabled={k === 0} onClick={() => setK(k - 1)}>
          이전
        </button>
        <button className="btn primary" onClick={() => setK(done ? 0 : k + 1)}>
          {done ? '처음부터' : '다음'}
        </button>
        <span className="fig-count">
          {k} / {R * C}
        </span>
        <span>표의 한 줄(가로)이 바깥 반복 한 번이다.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 안쪽 범위를 a + 1 부터 시작하면 a < b 인 쌍만, 중복 없이 나온다. */
function PairDedup() {
  const [n, setN] = useState(4);
  const [tri, setTri] = useState(false);
  const count = tri ? (n * (n - 1)) / 2 : n * n;
  return (
    <Wrap>
      <Svg
        h={n * GC + 76}
        label={tri ? `안쪽을 range(a + 1, n + 1) 로 하면 a < b 인 쌍 ${count} 개만 나온다.` : `안쪽을 range(1, n + 1) 로 하면 쌍이 ${count} 개 나오고, (1, 2) 와 (2, 1) 이 둘 다 들어 있다.`}
      >
        <Code x={26} y={34} w={250} hot={1} lines={['for a in range(1, n + 1):', tri ? '    for b in range(a + 1, n + 1):' : '    for b in range(1, n + 1):']} />
        <Note x={26} y={96} text={`만들어지는 쌍: ${count} 개`} anchor="start" strong />
        <Note x={26} y={120} text={tri ? '대각선 위쪽만 남는다. 항상 a < b.' : '(1, 2) 와 (2, 1) 이 둘 다 있다 (중복).'} anchor="start" />
        <Note x={26} y={142} text={tri ? '같은 쌍이 두 번 나오지 않는다.' : '(2, 2) 처럼 같은 수끼리도 들어 있다.'} anchor="start" />
        <PairGrid x={330} y={44} rows={n} cols={n} kind={(a, b) => (tri ? (a < b ? 'value' : 'dim') : a === b ? 'hot' : 'value')} text={(a, b) => (!tri || a < b ? `${a},${b}` : '')} />
      </Svg>
      <Ctrl>
        <Stepper name="n" v={n} set={setN} min={3} max={4} />
        <button className="btn" disabled={!tri} onClick={() => setTri(false)}>
          b 를 1 부터
        </button>
        <button className="btn" disabled={tri} onClick={() => setTri(true)}>
          b 를 a + 1 부터
        </button>
        <span>if a &lt; b 로 거르기보다, 범위 자체를 a + 1 부터로 잡는다.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 마지막 변수는 돌리지 않고 식으로 구한다. */
function Prune() {
  const n = 6;
  const [s, setS] = useState(7);
  const rows = upTo(n).map((i) => {
    const a = i + 1;
    const b = s - a;
    const why = b <= a ? 'a < b 가 아니다' : b > n ? `b 가 ${n} 보다 크다` : '조건에 맞는다';
    return { a, b, ok: b > a && b <= n, why };
  });
  const cnt = rows.filter((r) => r.ok).length;
  return (
    <Wrap>
      <Svg h={n * 30 + 78} label={`1 이상 ${n} 이하에서 a < b 이고 a + b 가 ${s} 인 쌍은 ${cnt} 개다.`}>
        <Note x={26} y={22} text={`1 ≤ a < b ≤ ${n} 이고 a + b = ${s} 인 쌍 세기`} anchor="start" strong />
        <Note x={26} y={44} text="a 만 돌리고, b 는 s - a 로 바로 계산한다" anchor="start" />
        {rows.map((r, i) => (
          <g key={`${s}-${r.a}`}>
            <Box x={26} y={54 + i * 30} w={70} h={26} text={`a = ${r.a}`} kind="code" />
            <Arrow x1={100} y1={67 + i * 30} x2={126} y2={67 + i * 30} />
            <Box x={130} y={54 + i * 30} w={150} h={26} text={`b = ${s} - ${r.a} = ${r.b}`} kind={r.ok ? 'value' : 'dim'} />
            <Note x={294} y={72 + i * 30} text={r.ok ? `✓ (${r.a}, ${r.b})` : `✗ ${r.why}`} anchor="start" strong={r.ok} />
          </g>
        ))}
        <Note x={26} y={54 + n * 30 + 16} text={`맞는 쌍 ${cnt} 개. 반복은 ${n} 번뿐이다 (두 겹이면 ${n * n} 번).`} anchor="start" strong />
      </Svg>
      <Ctrl>
        <Stepper name="s" v={s} set={setS} min={3} max={11} />
        <span>b 를 계산한 뒤 범위 조건(a &lt; b, b ≤ n)만 확인하면 된다.</span>
      </Ctrl>
    </Wrap>
  );
}

// ───────── 13장 수학·물리 정의를 함수로 ─────────

/** 나누는 시점: 곱한 뒤에 나눈다. */
function DivOrder() {
  const [n, setN] = useState(5);
  const good = (n * (n + 1)) / 2;
  const half = Math.floor(n / 2);
  const bad = half * (n + 1);
  const same = good === bad;
  return (
    <Wrap>
      <Svg h={176} label={`n 이 ${n} 일 때 n * (n + 1) // 2 는 ${good}, n // 2 * (n + 1) 은 ${bad}. ${same ? '두 값이 같다.' : '두 값이 다르다.'}`}>
        <Note x={26} y={20} text={`1 + 2 + ... + ${n} 을 식으로 구하기 (정답 ${good})`} anchor="start" strong />
        <Note x={26} y={46} text="곱한 뒤에 나누기" anchor="start" />
        <Box x={26} y={54} w={150} h={32} text="n * (n + 1) // 2" kind="code" />
        <Arrow x1={180} y1={70} x2={204} y2={70} />
        <Box x={208} y={54} w={110} h={32} text={`${n * (n + 1)} // 2`} kind="code" />
        <Arrow x1={322} y1={70} x2={346} y2={70} />
        <g key={`g${n}`} className="fig-pop">
          <Box x={350} y={54} w={70} h={32} text={String(good)} kind="value" />
        </g>
        <Note x={26} y={112} text="먼저 나누기" anchor="start" />
        <Box x={26} y={120} w={150} h={32} text="n // 2 * (n + 1)" kind="code" />
        <Arrow x1={180} y1={136} x2={204} y2={136} />
        <Box x={208} y={120} w={110} h={32} text={`${half} * ${n + 1}`} kind="code" />
        <Arrow x1={322} y1={136} x2={346} y2={136} />
        <g key={`b${n}`} className="fig-pop">
          <Box x={350} y={120} w={70} h={32} text={String(bad)} kind={same ? 'value' : 'hot'} />
        </g>
        <Note x={432} y={140} text={same ? '우연히 같다' : '틀렸다!'} anchor="start" strong />
        <Note x={26} y={170} text={n % 2 === 1 ? `${n} // 2 = ${half}. 여기서 0.5 가 버려져서 답이 작아진다.` : `${n} 은 짝수라 ${n} // 2 에서 버려지는 것이 없다. 홀수로 바꿔 보자.`} anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="n" v={n} set={setN} min={1} max={9} />
        <span>n * (n + 1) 은 항상 짝수다. 그래서 곱한 뒤에 2 로 나누면 버려지는 것이 없다.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 0.5 를 곱하면 결과는 float 가 된다. */
function FloatResult() {
  const [t, setT] = useState(3);
  const a = 4;
  const f = 0.5 * a * t * t;
  const show = Number.isInteger(f) ? `${f}.0` : String(f);
  return (
    <Wrap>
      <Svg h={150} label={`a 가 4, t 가 ${t} 일 때 0.5 * a * t * t 는 ${show} 로 float 이고, a * t * t // 2 는 ${Math.floor((a * t * t) / 2)} 로 int 이다.`}>
        <Note x={26} y={20} text={`a = ${a},  t = ${t} 일 때 ½ a t² 를 계산하는 두 가지 방법`} anchor="start" strong />
        <Box x={26} y={34} w={170} h={32} text="0.5 * a * t * t" kind="code" />
        <Arrow x1={200} y1={50} x2={224} y2={50} />
        <g key={`f${t}`} className="fig-pop">
          <Box x={228} y={34} w={90} h={32} text={show} kind="hot" />
        </g>
        <Note x={330} y={54} text="float (소수점이 있는 수)" anchor="start" strong />
        <Box x={26} y={80} w={170} h={32} text="a * t * t // 2" kind="code" />
        <Arrow x1={200} y1={96} x2={224} y2={96} />
        <g key={`i${t}`} className="fig-pop">
          <Box x={228} y={80} w={90} h={32} text={String(Math.floor((a * t * t) / 2))} kind="value" />
        </g>
        <Note x={330} y={100} text="int (정수)" anchor="start" strong />
        <Note x={26} y={138} text="값의 크기는 같아도 타입이 다르다. 문제가 어떤 타입을 요구하는지 먼저 확인한다." anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="t" v={t} set={setT} min={0} max={6} />
        <span>0.5 처럼 소수점이 있는 수가 하나라도 섞이면 결과는 float 다.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 거리 비교는 제곱끼리 한다. */
function SqDistance() {
  const [bx, setBx] = useState(5);
  const A = { x: 3, y: 4 };
  const B = { x: bx, y: 1 };
  const da = A.x * A.x + A.y * A.y;
  const db = B.x * B.x + B.y * B.y;
  const S = 22;
  const ox = 40;
  const oy = 150;
  const px = (v: number) => ox + v * S;
  const py = (v: number) => oy - v * S;
  const verdict = da < db ? 'A 가 더 가깝다' : da > db ? 'B 가 더 가깝다' : '두 점의 거리가 같다';
  return (
    <Wrap>
      <Svg h={176} label={`원점에서 A(3, 4) 까지 거리의 제곱은 ${da}, B(${bx}, 1) 까지는 ${db}. ${verdict}.`}>
        {upTo(7).map((i) => (
          <g key={i}>
            <line x1={px(i)} y1={py(0)} x2={px(i)} y2={py(5)} className="fig-sep" />
            {i < 6 && <line x1={px(0)} y1={py(i)} x2={px(6)} y2={py(i)} className="fig-sep" />}
          </g>
        ))}
        <line x1={px(0)} y1={py(0)} x2={px(A.x)} y2={py(A.y)} className="fig-line" />
        <line x1={px(0)} y1={py(0)} x2={px(B.x)} y2={py(B.y)} className="fig-line dashed" />
        <circle cx={px(0)} cy={py(0)} r={4} className="fig-head" />
        <circle cx={px(A.x)} cy={py(A.y)} r={6} className="fig-dot" />
        <circle cx={px(B.x)} cy={py(B.y)} r={6} className="fig-dot hot" />
        <Note x={px(A.x) + 10} y={py(A.y) - 6} text="A (3, 4)" anchor="start" strong />
        <Note x={px(B.x) + 10} y={py(B.y) - 6} text={`B (${bx}, 1)`} anchor="start" strong />
        <Note x={px(0) - 4} y={py(0) + 16} text="원점" anchor="start" />
        <Note x={236} y={24} text="원점에서 더 가까운 점은?" anchor="start" strong />
        <Box x={236} y={34} w={264} h={30} text={`A: 3*3 + 4*4 = ${da}`} kind={da <= db ? 'value' : 'code'} />
        <Box x={236} y={70} w={264} h={30} text={`B: ${bx}*${bx} + 1*1 = ${db}`} kind={db <= da ? 'value' : 'code'} />
        <g key={bx} className="fig-pop">
          <Box x={236} y={110} w={264} h={30} text={`${da} ${da < db ? '<' : da > db ? '>' : '=='} ${db}  →  ${verdict}`} kind="name" />
        </g>
        <Note x={236} y={164} text="루트(sqrt)를 씌우지 않아도 누가 더 큰지는 그대로다." anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="B 의 x" v={bx} set={setBx} min={0} max={6} />
        <span>정수끼리만 계산하므로 오차가 없다.</span>
      </Ctrl>
    </Wrap>
  );
}

// ───────── 14장 손으로 실행하기와 디버깅 ─────────
const factorialCfg = (n: number, fixed: boolean): TraceCfg => {
  const code = ['def factorial(n):               # 1 * 2 * ... * n', '    prod = 1', fixed ? '    for k in range(1, n + 1):' : '    for k in range(1, n):', '        prod *= k', '    return prod'];
  let prod = 1;
  const end = fixed ? n + 1 : n;
  const steps: TStep[] = [st(1, '곱이므로 1 로 시작한다.', { n, prod })];
  for (let k = 1; k < end; k++) {
    const old = prod;
    prod *= k;
    steps.push(st(3, `k = ${k}.  prod = ${old} * ${k} = ${prod}`, { n, k, prod }));
  }
  let want = 1;
  for (let k = 1; k <= n; k++) want *= k;
  steps.push(
    st(2, fixed ? `range(1, ${n + 1}) 은 ${n} 까지 준다. 마지막 회에 k = ${n} 이었다.` : `range(1, ${n}) 은 ${n - 1} 에서 끝난다. k = ${n} 은 한 번도 곱해지지 않았다!`, { n, prod }, { bad: !fixed }),
  );
  steps.push(
    st(4, fixed ? `정답 ${want} 과 같다.` : `정답은 ${want} 인데 ${prod} 이 나왔다. 마지막 회를 따로 확인했다면 찾을 수 있다.`, { n, prod }, { result: `factorial(${n}) → ${prod}`, bad: !fixed }),
  );
  return { code, steps };
};
function OffByOne() {
  return (
    <TraceFig
      label="range 의 끝값은 포함되지 않는다. 반복의 마지막 회를 따로 확인한다."
      presets={[
        { name: '틀린 코드 (n = 4)', cfg: factorialCfg(4, false) },
        { name: '고친 코드 (n = 4)', cfg: factorialCfg(4, true) },
      ]}
    />
  );
}

const countBigCfg = (fixed: boolean): TraceCfg => {
  const values = [12, 3, 15, 20];
  const code = fixed
    ? ['def count_big(values):          # 10 보다 큰 값의 개수', '    count = 0', '    for i in range(len(values)):', '        if values[i] > 10:', '            count += 1', '    return count']
    : [
        'def count_big(values):          # 10 보다 큰 값의 개수',
        '    for i in range(len(values)):',
        '        count = 0                # 반복 안에서 초기화',
        '        if values[i] > 10:',
        '            count += 1',
        '    return count',
      ];
  const L = fixed ? { init: 1, test: 3, inc: 4, ret: 5 } : { init: 2, test: 3, inc: 4, ret: 5 };
  let count = 0;
  const steps: TStep[] = [];
  if (fixed) steps.push(st(L.init, 'count 를 반복 전에 한 번만 0 으로 만든다.', { count }));
  else steps.push(st(1, '반복을 시작한다. count 는 아직 없다.', {}));
  values.forEach((v, i) => {
    if (!fixed) {
      const old = count;
      count = 0;
      steps.push(st(L.init, i === 0 ? 'count = 0.' : `count = 0.  방금까지 ${old} 이던 count 가 지워졌다!`, { i, count }, { ptrs: [['i', i]], hot: [i], bad: i > 0 && old > 0 }));
    }
    const big = v > 10;
    steps.push(st(L.test, `values[${i}] = ${v}.  ${v} > 10 → ${yesNo(big)}`, { i, count }, { ptrs: [['i', i]], hot: [i] }));
    if (big) {
      count += 1;
      steps.push(st(L.inc, `count 가 ${count} 이 되었다.`, { i, count }, { ptrs: [['i', i]], ok: [i] }));
    }
  });
  steps.push(
    st(
      L.ret,
      fixed ? '10 보다 큰 값은 12, 15, 20 으로 3 개. 맞다.' : '정답은 3 인데 1 이 나왔다. 마지막 회의 결과만 남았기 때문이다.',
      { count },
      { result: `count_big([12, 3, 15, 20]) → ${count}`, bad: !fixed },
    ),
  );
  return { code, cells: values, cellName: 'values', steps };
};
function InitInLoop() {
  return (
    <TraceFig
      label="초기화를 반복 안에 두면 매번 지워진다. 초기화는 반복 전에 한 번만 한다."
      presets={[
        { name: '틀린 코드', cfg: countBigCfg(false) },
        { name: '고친 코드', cfg: countBigCfg(true) },
      ]}
    />
  );
}

const totalCfg = (fixed: boolean): TraceCfg => {
  const values = [4, 1, 6];
  const code = [
    'def total(values):              # 모든 값의 합',
    '    s = 0',
    '    for i in range(len(values)):',
    '        s += values[i]',
    fixed ? '    return s                     # 반복 밖 (for 와 같은 깊이)' : '        return s                 # 반복 안 (s += 와 같은 깊이)',
  ];
  let s = 0;
  const steps: TStep[] = [st(1, '합이므로 0 으로 시작한다.', { s })];
  for (let i = 0; i < values.length; i++) {
    s += values[i];
    steps.push(st(3, `values[${i}] = ${values[i]} 를 더한다.  s = ${s}`, { i, s }, { ptrs: [['i', i]], hot: [i] }));
    if (!fixed) {
      steps.push(st(4, 'return 이 반복 안에 있다. 첫 회에서 바로 함수가 끝난다! 나머지 값은 보지도 않았다.', { i, s }, { ptrs: [['i', i]], result: `total([4, 1, 6]) → ${s}`, bad: true }));
      break;
    }
  }
  if (fixed) steps.push(st(4, '반복이 다 끝난 뒤에 return 한다. 4 + 1 + 6 = 11.', { s }, { result: `total([4, 1, 6]) → ${s}` }));
  return { code, cells: values, cellName: 'values', steps };
};
function ReturnPlace() {
  return (
    <TraceFig
      label="return 의 들여쓰기 깊이가 함수가 언제 끝나는지를 정한다."
      presets={[
        { name: '틀린 코드', cfg: totalCfg(false) },
        { name: '고친 코드', cfg: totalCfg(true) },
      ]}
    />
  );
}

/** 예시 입력만으로는 버그가 보이지 않는다. */
function TestInputs() {
  const TESTS: { kind: string; input: number[] }[] = [
    { kind: '① 문제의 예시', input: [3, 9, 5] },
    { kind: '② 가장 작은 입력', input: [7] },
    { kind: '③ 경계 (답이 맨 끝)', input: [2, 4, 8] },
    { kind: '④ 특수한 값 (음수만)', input: [-4, -2] },
  ];
  const [k, setK] = useState(0);
  const run = (v: number[]) => v.reduce((b, x) => (x > b ? x : b), 0);
  return (
    <Wrap>
      <Svg h={206} label={`가장 큰 값을 구하는 코드에 테스트 입력 ${k} 개를 넣어 보았다.`}>
        <Code
          x={26}
          y={34}
          w={230}
          hot={1}
          lines={['def biggest(values):', '    best = 0', '    for i in range(len(values)):', '        if values[i] > best:', '            best = values[i]', '    return best']}
        />
        <Note x={26} y={190} text={k < 4 ? '예시만 넣어 보면 이 코드는 옳아 보인다.' : '버그는 ④ 에서야 드러났다. 음수만 있으면 0 이 나온다.'} anchor="start" strong />
        {TESTS.slice(0, k).map((t, i) => {
          const got = run(t.input);
          const want = Math.max(...t.input);
          const ok = got === want;
          return (
            <g key={i} className="fig-in">
              <Note x={280} y={28 + i * 42} text={t.kind} anchor="start" />
              <Box x={280} y={34 + i * 42} w={150} h={24} text={`[${t.input.join(', ')}] → ${got}`} kind={ok ? 'value' : 'hot'} />
              <Note x={440} y={51 + i * 42} text={ok ? '✓ 맞음' : `✗ 정답 ${want}`} anchor="start" strong />
            </g>
          );
        })}
      </Svg>
      <Ctrl>
        <button className="btn primary" onClick={() => setK(k >= 4 ? 0 : k + 1)}>
          {k >= 4 ? '처음부터' : '다음 입력 넣기'}
        </button>
        <span className="fig-count">{k} / 4</span>
        <span>네 종류를 하나씩 넣어 본다. 버그는 평범하지 않은 입력에서 드러난다.</span>
      </Ctrl>
    </Wrap>
  );
}

// ───────── 15장 PT 실전 ─────────

/** 종이 위에서 한 문제를 푸는 네 단계 */
function PtProcess() {
  const [k, setK] = useState(0);
  const STAGES = ['① 계약', '② 설계', '③ 작성', '④ 검증'];
  const MSG = [
    '문제에서 입력, 반환값, 금지된 기능에 밑줄을 친다. 예시 하나를 손으로 계산한다.',
    '필요한 변수와 그 뜻을 한 줄씩 적는다. 어떤 패턴인지 정한다.',
    '함수 첫 줄 → 초기화 → 반복 → 조건 → 갱신 → return 순서로 쓴다.',
    '예시 하나와 가장 작은 입력 하나를 표로 따라가 본다.',
  ];
  return (
    <Wrap>
      <Svg h={236} label={`종이 위에서 문제를 푸는 네 단계 중 ${STAGES[k]} 단계. ${MSG[k]}`}>
        {STAGES.map((s, i) => (
          <g key={s}>
            <Box x={26 + i * 122} y={10} w={108} h={30} text={s} kind={i === k ? 'hot' : i < k ? 'value' : 'dim'} />
            {i < 3 && <Arrow x1={136 + i * 122} y1={25} x2={146 + i * 122} y2={25} />}
          </g>
        ))}
        <Note x={26} y={62} text="문제: 리스트 values 에서 3 의 배수인 값의 합을 반환하라. sum 은 쓸 수 없다." anchor="start" strong />
        <g key={k} className="fig-in">
          {k === 0 && (
            <g>
              <Box x={26} y={76} w={474} h={28} text="입력: 정수 리스트 (비어 있을 수 있다)" kind="code" />
              <Box x={26} y={110} w={474} h={28} text="반환: 정수 하나 (3 의 배수들의 합)" kind="code" />
              <Box x={26} y={144} w={474} h={28} text="금지: sum" kind="hot" />
              <Box x={26} y={178} w={474} h={28} text="예시: [3, 4, 9] → 3 + 9 = 12" kind="value" />
            </g>
          )}
          {k === 1 && (
            <g>
              <Box x={26} y={76} w={474} h={28} text="패턴: 더하기 (조건에 맞는 것만)" kind="name" />
              <Box x={26} y={110} w={474} h={28} text="total: 지금까지 본 3 의 배수의 합. 0 으로 시작" kind="code" />
              <Box x={26} y={144} w={474} h={28} text="i: 지금 보는 위치. 0 부터 len(values) - 1 까지" kind="code" />
              <Box x={26} y={178} w={474} h={28} text="조건: values[i] % 3 == 0" kind="code" />
            </g>
          )}
          {k === 2 && (
            <Code
              x={26}
              y={98}
              w={474}
              lines={['def sum_threes(values):', '    total = 0', '    for i in range(len(values)):', '        if values[i] % 3 == 0:', '            total += values[i]', '    return total']}
            />
          )}
          {k === 3 && (
            <g>
              <Note x={26} y={90} text="예시 [3, 4, 9] 를 표로 따라가기" anchor="start" />
              <Cells x={26} y={98} items={['i', '값', '% 3', 'total']} showIndex={false} />
              <Cells x={26} y={134} items={[0, 3, 0, 3]} ok={[3]} showIndex={false} />
              <Cells x={26} y={170} items={[1, 4, 1, 3]} showIndex={false} />
              <Cells x={26} y={206} items={[2, 9, 0, 12]} ok={[3]} showIndex={false} />
              <Note x={270} y={120} text="마지막 total 이 12. 예시와 같다 ✓" anchor="start" strong />
              <Note x={270} y={150} text="가장 작은 입력 [ ] 도 본다:" anchor="start" />
              <Note x={270} y={172} text="반복이 0 번 → total 은 0 ✓" anchor="start" />
              <Note x={270} y={202} text="끝으로 콜론, return 위치," anchor="start" />
              <Note x={270} y={222} text="range 끝값을 훑어본다." anchor="start" />
            </g>
          )}
        </g>
      </Svg>
      <Ctrl>
        <button className="btn" disabled={k === 0} onClick={() => setK(k - 1)}>
          이전
        </button>
        <button className="btn primary" onClick={() => setK(k >= 3 ? 0 : k + 1)}>
          {k >= 3 ? '처음부터' : '다음 단계'}
        </button>
        <span className="fig-msg" aria-live="polite">
          {MSG[k]}
        </span>
      </Ctrl>
    </Wrap>
  );
}

/** 복합 문제는 아는 패턴을 겹친 것이다. */
function Compose() {
  const [inner, setInner] = useState(false);
  return (
    <Wrap>
      <Svg h={190} label="복합 문제는 바깥 패턴 안에 안쪽 패턴이 들어 있는 모양이다. 안쪽을 보조 함수로 떼어 내면 각 함수는 패턴 하나만 담는다.">
        <Note x={26} y={20} text='문제: "1 부터 limit 까지에서, 자기보다 작은 약수의 합이 자기와 같은 수의 개수"' anchor="start" strong />
        <rect x={26} y={34} width={474} height={inner ? 66 : 120} rx={10} className="fig-box name" />
        <Note x={40} y={54} text="바깥: 세기 패턴 (6장)" anchor="start" strong />
        <Note x={40} y={74} text="n 을 1 부터 limit 까지 보면서, 조건에 맞으면 count += 1" anchor="start" />
        <g className="fig-slide" style={{ transform: `translateY(${inner ? 26 : 0}px)` }}>
          <rect x={56} y={86} width={414} height={56} rx={10} className="fig-box value" />
          <Note x={70} y={106} text={inner ? '보조 함수 divisor_sum(n): 더하기 패턴 (6장)' : '안쪽: 더하기 패턴 (6장)'} anchor="start" strong />
          <Note x={70} y={126} text="d 를 1 부터 n - 1 까지 보면서, 약수면 total += d" anchor="start" />
        </g>
        {inner && <Note x={40} y={92} text="조건: divisor_sum(n) == n          ← 안쪽은 이름으로 부르기만 한다" anchor="start" />}
      </Svg>
      <Ctrl>
        <button className="btn" disabled={!inner} onClick={() => setInner(false)}>
          한 함수에 모두
        </button>
        <button className="btn" disabled={inner} onClick={() => setInner(true)}>
          보조 함수로 떼어 내기
        </button>
        <span>떼어 내면 count 와 total 이 서로 다른 함수에 있어서 섞이지 않는다.</span>
      </Ctrl>
    </Wrap>
  );
}

export const FIGURES3: Record<string, () => JSX.Element> = {
  'robot-moves': RobotMoves,
  'robot-sensor': RobotSensor,
  'robot-for': RobotFor,
  'robot-while': RobotWhile,
  'robot-fence': RobotFence,
  'divisor-check': DivisorCheck,
  'prime-check': PrimeCheck,
  digits: DigitsFig,
  euclid: Euclid,
  'sqrt-bound': SqrtBound,
  'nested-loop': NestedLoop,
  'pair-dedup': PairDedup,
  prune: Prune,
  'div-order': DivOrder,
  'float-result': FloatResult,
  'sq-distance': SqDistance,
  'off-by-one': OffByOne,
  'init-in-loop': InitInLoop,
  'return-place': ReturnPlace,
  'test-inputs': TestInputs,
  'pt-process': PtProcess,
  compose: Compose,
};
