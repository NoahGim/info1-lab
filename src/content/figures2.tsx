// 4~9장 그림. 공용 "한 줄씩 따라가기" 틀(TraceFig)과 장별 그림.
import { useState } from 'react';
import { Arrow, Box, Code, Ctrl, Note, Stepper, Svg, Wrap, yesNo } from './figures';

// ───────── 공용: 리스트 칸 ─────────
const CW = 44;
/** 리스트를 칸으로 그린다. 칸 아래에 번호(인덱스)를 적는다. */
export const Cells = ({ x, y, items, hot = [], ok = [], showIndex = true }: { x: number; y: number; items: (number | string)[]; hot?: number[]; ok?: number[]; showIndex?: boolean }) => (
  <g>
    {items.length === 0 && <Box x={x} y={y} w={130} h={34} text="[ ]  빈 리스트" kind="dim" />}
    {items.map((v, i) => (
      <g key={i}>
        <Box x={x + i * CW} y={y} w={CW - 4} h={34} text={String(v)} kind={hot.includes(i) ? 'hot' : ok.includes(i) ? 'value' : 'code'} />
        {showIndex && (
          <text x={x + i * CW + (CW - 4) / 2} y={y + 50} textAnchor="middle" className="fig-note">
            {i}
          </text>
        )}
      </g>
    ))}
  </g>
);
/** 칸 아래에서 미끄러지는 위치 표시 */
export const Pointer = ({ x, y, name, at }: { x: number; y: number; name: string; at: number | null }) => (
  <g className="fig-slide" style={{ transform: `translateX(${(at ?? 0) * CW}px)`, opacity: at === null ? 0 : 1 }}>
    <path d={`M${x + (CW - 4) / 2} ${y} l-5 8 h10 z`} className="fig-head" />
    <rect x={x + (CW - 4) / 2 - 30} y={y + 8} width={60} height={22} rx={11} className="fig-box name" />
    <text x={x + (CW - 4) / 2} y={y + 19} textAnchor="middle" dominantBaseline="central" className="fig-mono small">
      {name}
    </text>
  </g>
);

// ───────── 공용: 한 줄씩 따라가기 ─────────
export type TStep = { line: number; msg: string; vars: [string, string][]; ptrs?: [string, number][]; hot?: number[]; ok?: number[]; result?: string; bad?: boolean };
export type TraceCfg = { code: string[]; cells?: (number | string)[]; cellName?: string; showIndex?: boolean; steps: TStep[] };
export const fmt = (v: unknown): string => (v === null || v === undefined ? 'None' : typeof v === 'boolean' ? yesNo(v) : Array.isArray(v) ? `[${v.join(', ')}]` : String(v));
export const st = (line: number, msg: string, vars: Record<string, unknown> = {}, extra: Partial<TStep> = {}): TStep => ({
  line,
  msg,
  vars: Object.entries(vars).map(([k, v]) => [k, fmt(v)]),
  ...extra,
});

export function TraceFig({ presets, label }: { presets: { name: string; cfg: TraceCfg }[]; label: string }) {
  const [pi, setPi] = useState(0);
  const [k, setK] = useState(0);
  const cfg = presets[pi].cfg;
  const n = cfg.steps.length;
  const s = cfg.steps[Math.min(k, n - 1)];
  const cells = cfg.cells;
  const ptrNames = [...new Set(cfg.steps.flatMap((x) => (x.ptrs ?? []).map((p) => p[0])))];
  const maxVars = Math.max(1, ...cfg.steps.map((x) => x.vars.length));
  const y0 = 30 + cfg.code.length * 24;
  const left = cells ? 26 + 34 + 22 + ptrNames.length * 30 : 0;
  const varsX = cells ? 300 : 26;
  const perRow = cells ? 1 : 4;
  const varRows = Math.ceil(maxVars / perRow);
  const right = 20 + varRows * 36 + 44;
  const h = y0 + Math.max(left, right) + 8;
  return (
    <Wrap>
      <Svg h={h} label={`${label} 지금 단계: ${s.msg}`}>
        <Code x={26} y={34} lines={cfg.code} hot={s.line} w={480} />
        <line x1={20} y1={y0 + 2} x2={500} y2={y0 + 2} className="fig-sep" />
        {cells && (
          <g>
            <Note x={26} y={y0 + 20} text={cfg.cellName ?? 'values'} anchor="start" strong />
            <Cells x={26} y={y0 + 28} items={cells} hot={s.hot} ok={s.ok} showIndex={cfg.showIndex !== false} />
            {ptrNames.map((name, i) => {
              const p = (s.ptrs ?? []).find((q) => q[0] === name);
              return <Pointer key={name} x={26} y={y0 + 84 + i * 30} name={name} at={p ? p[1] : null} />;
            })}
          </g>
        )}
        <Note x={varsX} y={y0 + 20} text="지금 변수들" anchor="start" strong />
        {s.vars.map(([name, val], i) => (
          <g key={name} className="fig-in">
            <Box x={varsX + (cells ? 0 : (i % perRow) * 122)} y={y0 + 28 + Math.floor(i / perRow) * 36} w={cells ? 200 : 114} h={30} text={`${name} = ${val}`} kind="code" />
          </g>
        ))}
        {s.vars.length === 0 && <Note x={varsX} y={y0 + 46} text="(아직 없음)" anchor="start" />}
        {s.result && (
          <g key={`${pi}-${k}`} className="fig-pop">
            <Box x={varsX} y={y0 + 28 + varRows * 36 + 4} w={cells ? 200 : 240} h={32} text={s.result} kind={s.bad ? 'hot' : 'value'} />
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
          presets.map((p, i) => (
            <button
              key={p.name}
              className="btn"
              disabled={i === pi}
              onClick={() => {
                setPi(i);
                setK(0);
              }}
            >
              {p.name}
            </button>
          ))}
        <span className="fig-msg" aria-live="polite">
          {s.msg}
        </span>
      </Ctrl>
    </Wrap>
  );
}

// ───────── 4장 Boolean 함수 ─────────

/** 비교식은 이미 True/False 이므로 그대로 return 하면 된다. */
function BoolReturn() {
  const [n, setN] = useState(6);
  const even = n % 2 === 0;
  return (
    <Wrap>
      <Svg h={186} label={`n 이 ${n} 일 때 길게 쓴 코드와 짧게 쓴 코드 모두 ${yesNo(even)} 를 돌려준다.`}>
        <Note x={20} y={22} text="길게 쓴 것" anchor="start" strong />
        <Code x={26} y={48} hot={even ? 1 : 3} w={220} lines={['if n % 2 == 0:', '    return True', 'else:', '    return False']} />
        <line x1={270} y1={10} x2={270} y2={150} className="fig-sep" />
        <Note x={290} y={22} text="짧게 쓴 것 (같은 뜻)" anchor="start" strong />
        <Code x={296} y={48} hot={0} w={200} lines={['return n % 2 == 0']} />
        <Note x={290} y={92} text="비교의 결과가 곧 돌려줄 값" anchor="start" />
        <g key={n} className="fig-pop">
          <Box x={290} y={104} w={206} text={`${n} % 2 == 0  →  ${yesNo(even)}`} kind={even ? 'value' : 'dim'} />
        </g>
        <Note x={20} y={176} text="두 코드는 어떤 n 에서도 같은 값을 돌려준다." anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="n" v={n} set={setN} min={0} max={9} />
        <span>n 을 바꿔도 양쪽 결과가 항상 같은지 확인하자.</span>
      </Ctrl>
    </Wrap>
  );
}

/** and 는 왼쪽이 False 면 오른쪽을 계산하지 않는다. */
function ShortCircuit() {
  const [d, setD] = useState(0);
  const leftOk = d !== 0;
  const rightOk = leftOk && 12 % d === 0;
  return (
    <Wrap>
      <Svg h={196} label={`d 가 ${d} 일 때 d != 0 은 ${yesNo(leftOk)} 이고, ${leftOk ? `12 % d == 0 은 ${yesNo(rightOk)}` : '오른쪽은 계산하지 않는다'}. 전체 결과는 ${yesNo(rightOk)}.`}>
        <Note x={20} y={22} text="d 가 12 의 약수인가?  (d 가 0 이면 나눌 수 없다)" anchor="start" strong />
        <Code x={26} y={50} w={300} lines={['d != 0 and 12 % d == 0']} />
        <Note x={20} y={88} text="① 왼쪽 먼저" anchor="start" />
        <Box x={20} y={96} w={190} text={`d != 0  →  ${yesNo(leftOk)}`} kind={leftOk ? 'value' : 'hot'} />
        <Arrow x1={214} y1={115} x2={246} y2={115} dashed={!leftOk} />
        <Note x={250} y={88} text="② 오른쪽" anchor="start" />
        <g key={d} className="fig-pop">
          <Box x={250} y={96} w={250} text={leftOk ? `12 % ${d} == 0  →  ${yesNo(rightOk)}` : '계산하지 않는다'} kind={leftOk ? (rightOk ? 'value' : 'code') : 'dim'} />
        </g>
        <Note
          x={20}
          y={160}
          text={leftOk ? '왼쪽이 True 라서 오른쪽까지 계산해야 결과를 안다.' : '왼쪽이 False 면 and 의 결과는 이미 False. 그래서 12 % 0 오류가 나지 않는다.'}
          anchor="start"
          strong
        />
        <Note x={20} y={182} text={`전체 결과: ${yesNo(rightOk)}`} anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="d" v={d} set={setD} min={0} max={6} />
        <span>d 를 0 으로 두고 오른쪽이 어떻게 되는지 보자. 위험한 계산은 and 의 오른쪽에 둔다.</span>
      </Ctrl>
    </Wrap>
  );
}

const Toggle = ({ name, v, set }: { name: string; v: boolean; set: (b: boolean) => void }) => (
  <button className="btn" aria-pressed={v} onClick={() => set(!v)}>
    {name} = {yesNo(v)}
  </button>
);

/** not → and → or 순서. 괄호 위치가 결과를 바꿀 수 있다. */
function BoolPrecedence() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [c, setC] = useState(false);
  const bc = b && c;
  const r1 = a || bc;
  const r2 = (a || b) && c;
  return (
    <Wrap>
      <Svg h={196} label={`a or b and c 는 ${yesNo(r1)}, (a or b) and c 는 ${yesNo(r2)} 이다.`}>
        <Note x={20} y={22} text="괄호 없이 쓰면: and 를 먼저 한다" anchor="start" strong />
        <Code x={26} y={48} w={220} lines={['a or b and c']} />
        <Arrow x1={40} y1={56} x2={40} y2={70} />
        <Box x={20} y={74} w={226} h={30} text={`a or (b and c → ${yesNo(bc)})`} kind="hot" />
        <Arrow x1={40} y1={106} x2={40} y2={120} />
        <g key={`${a}${b}${c}1`} className="fig-pop">
          <Box x={20} y={124} w={120} text={yesNo(r1)} kind={r1 ? 'value' : 'dim'} />
        </g>
        <line x1={270} y1={10} x2={270} y2={166} className="fig-sep" />
        <Note x={290} y={22} text="괄호를 다르게 치면" anchor="start" strong />
        <Code x={296} y={48} w={200} lines={['(a or b) and c']} />
        <Arrow x1={310} y1={56} x2={310} y2={70} />
        <Box x={290} y={74} w={210} h={30} text={`(${yesNo(a || b)}) and c`} kind="hot" />
        <Arrow x1={310} y1={106} x2={310} y2={120} />
        <g key={`${a}${b}${c}2`} className="fig-pop">
          <Box x={290} y={124} w={120} text={yesNo(r2)} kind={r2 ? 'value' : 'dim'} />
        </g>
        <Note x={20} y={186} text={r1 === r2 ? '이번에는 두 결과가 같다. 값을 바꿔 다른 경우를 찾아보자.' : '두 결과가 다르다! 헷갈리면 괄호로 뜻을 분명히 한다.'} anchor="start" strong />
      </Svg>
      <Ctrl>
        <Toggle name="a" v={a} set={setA} />
        <Toggle name="b" v={b} set={setB} />
        <Toggle name="c" v={c} set={setC} />
        <span>버튼을 눌러 True / False 를 바꾼다.</span>
      </Ctrl>
    </Wrap>
  );
}

/** x == 1 or 2 는 항상 참이 된다. */
function OrMistake() {
  const [x, setX] = useState(3);
  const right = x === 1 || x === 2;
  return (
    <Wrap>
      <Svg h={176} label={`x 가 ${x} 일 때 x == 1 or 2 는 참으로 취급되고, x == 1 or x == 2 는 ${yesNo(right)} 이다.`}>
        <Note x={20} y={22} text="틀린 코드" anchor="start" strong />
        <Code x={26} y={48} w={220} lines={['x == 1 or 2']} />
        <Note x={20} y={78} text="Python 은 이렇게 읽는다" anchor="start" />
        <Box x={20} y={86} w={226} h={30} text={`(x == 1 → ${yesNo(x === 1)}) or 2`} kind="hot" />
        <Box x={20} y={124} w={226} h={30} text={x === 1 ? 'True' : '2  (0 이 아닌 수 = 참 취급)'} kind="hot" />
        <line x1={270} y1={10} x2={270} y2={160} className="fig-sep" />
        <Note x={290} y={22} text="옳은 코드" anchor="start" strong />
        <Code x={296} y={48} w={204} lines={['x == 1 or x == 2']} />
        <Note x={290} y={78} text="비교를 양쪽에 모두 쓴다" anchor="start" />
        <Box x={290} y={86} w={210} h={30} text={`${yesNo(x === 1)} or ${yesNo(x === 2)}`} kind="code" />
        <g key={x} className="fig-pop">
          <Box x={290} y={124} w={210} h={30} text={yesNo(right)} kind={right ? 'value' : 'dim'} />
        </g>
        <Note x={20} y={170} text="틀린 코드는 x 가 무엇이든 if 를 통과한다." anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="x" v={x} set={setX} min={0} max={4} />
        <span>x 가 3 이나 4 일 때 두 코드의 결과를 비교하자.</span>
      </Ctrl>
    </Wrap>
  );
}

// ───────── 5장 리스트 ─────────

/** 인덱스는 0 부터. 마지막은 len - 1. */
function ListIndex() {
  const values = [7, 2, 9, 4];
  const [i, setI] = useState(0);
  const out = i >= values.length;
  return (
    <Wrap>
      <Svg h={190} label={out ? `values[${i}] 는 범위를 벗어나 IndexError 가 난다. 마지막 번호는 3 이다.` : `values[${i}] 는 ${values[i]} 이다.`}>
        <Note x={26} y={22} text="values = [7, 2, 9, 4]      칸 아래 숫자가 번호(인덱스)" anchor="start" strong />
        <Cells x={26} y={32} items={values} hot={out ? [] : [i]} />
        <Pointer x={26} y={88} name="i" at={i} />
        <g key={i} className="fig-pop">
          <Box x={290} y={32} w={210} text={out ? `values[${i}]  →  IndexError` : `values[${i}]  →  ${values[i]}`} kind={out ? 'hot' : 'value'} />
        </g>
        <Note x={290} y={96} text="len(values)  →  4  (칸의 개수)" anchor="start" />
        <Note x={290} y={116} text="마지막 번호  →  len(values) - 1 = 3" anchor="start" />
        <Note x={26} y={160} text={out ? '4 번 칸은 없다. 번호는 0 부터라서 개수와 같은 번호는 항상 범위 밖이다.' : '첫 칸의 번호는 1 이 아니라 0 이다.'} anchor="start" strong />
      </Svg>
      <Ctrl>
        <Stepper name="i" v={i} set={setI} min={0} max={4} />
        <span>i 를 4 까지 올려 보자.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 두 이름이 같은 리스트를 가리키면, 한쪽으로 바꾼 것이 다른 쪽에서도 보인다. */
function ListMutation() {
  const [changed, setChanged] = useState(false);
  const items = changed ? [99, 5, 8] : [3, 5, 8];
  return (
    <Wrap>
      <Svg h={186} label={changed ? 'b[0] = 99 를 실행하자 a 로 보아도 첫 칸이 99 로 바뀌어 있다. a 와 b 는 같은 리스트다.' : 'a 와 b 두 이름표가 같은 리스트 [3, 5, 8] 에 붙어 있다.'}>
        <Code x={26} y={30} w={200} lines={['a = [3, 5, 8]', 'b = a', changed ? 'b[0] = 99' : '']} hot={changed ? 2 : 1} />
        <Box x={250} y={22} w={50} h={30} text="a" kind="name" />
        <Arrow x1={304} y1={37} x2={346} y2={62} />
        <Box x={250} y={92} w={50} h={30} text="b" kind="name" />
        <Arrow x1={304} y1={107} x2={346} y2={82} />
        <Cells x={352} y={54} items={items} hot={changed ? [0] : []} />
        <g key={String(changed)} className="fig-pop">
          <Box x={250} y={140} w={120} h={30} text={`a[0] → ${items[0]}`} kind={changed ? 'hot' : 'code'} />
          <Box x={380} y={140} w={120} h={30} text={`b[0] → ${items[0]}`} kind={changed ? 'hot' : 'code'} />
        </g>
        <Note x={26} y={128} text="b = a 는 리스트를 복사하지 않는다." anchor="start" />
        <Note x={26} y={148} text="이름표를 하나 더 붙일 뿐이다." anchor="start" />
        <Note x={26} y={176} text={changed ? 'b 로 바꿨는데 a 로 봐도 바뀌어 있다.' : '리스트는 하나, 이름표는 둘.'} anchor="start" strong />
      </Svg>
      <Ctrl>
        <button className="btn primary" disabled={changed} onClick={() => setChanged(true)}>
          b[0] = 99 실행
        </button>
        <button className="btn" disabled={!changed} onClick={() => setChanged(false)}>
          되돌리기
        </button>
        <span aria-live="polite">리스트의 칸을 바꾸는 것은, 이름표를 옮기는 것(1장)과 다르다.</span>
      </Ctrl>
    </Wrap>
  );
}

const firstDrop = (v: number[]): TraceCfg => {
  const code = ['def first_drop(values):', '    for i in range(len(values) - 1):', '        if values[i + 1] < values[i]:', '            return i + 1', '    return -1'];
  const steps: TStep[] = [st(0, `first_drop 을 호출한다. len(values) 는 ${v.length}, 그래서 i 는 range(${v.length - 1}) 을 돈다.`)];
  if (v.length < 2) steps.push(st(1, `range(${v.length - 1}) 은 아무 값도 내지 않는다. 몸체는 0번 실행된다.`));
  for (let i = 0; i < v.length - 1; i++) {
    steps.push(st(1, `i = ${i}. ${i} 번 칸과 그 오른쪽 ${i + 1} 번 칸을 본다.`, { i }, { ptrs: [['i', i]], hot: [i, i + 1] }));
    const drop = v[i + 1] < v[i];
    steps.push(st(2, `${v[i + 1]} < ${v[i]} 인가? → ${yesNo(drop)}`, { i }, { ptrs: [['i', i]], hot: [i, i + 1] }));
    if (drop) {
      steps.push(st(3, `값이 내려간 곳을 찾았다. ${i + 1} 을 돌려주고 끝낸다.`, { i }, { ptrs: [['i', i]], hot: [i + 1], result: `first_drop → ${i + 1}` }));
      return { code, cells: v, steps };
    }
    if (i === v.length - 2) steps.push(st(1, `i 가 ${i} 일 때 i + 1 은 ${i + 1}, 마지막 칸이다. 더 가면 범위를 벗어나므로 여기서 반복이 끝난다.`, {}, {}));
  }
  steps.push(st(4, '내려간 곳이 없었다. -1 을 돌려준다.', {}, { result: 'first_drop → -1' }));
  return { code, cells: v, steps };
};
function FirstDropFig() {
  return (
    <TraceFig
      label="이웃한 두 칸을 차례로 비교해 값이 처음 내려가는 위치를 찾는다."
      presets={[
        { name: '[3, 5, 4, 6]', cfg: firstDrop([3, 5, 4, 6]) },
        { name: '[1, 2, 3]', cfg: firstDrop([1, 2, 3]) },
        { name: '[ ] 빈 리스트', cfg: firstDrop([]) },
      ]}
    />
  );
}

// ───────── 6장 for 와 Max/Min ─────────

/** range(start, stop): stop 은 포함되지 않는다. */
function RangeFig() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(5);
  const nums = Array.from({ length: 10 }, (_, i) => i);
  const inside = nums.filter((x) => x >= a && x < b);
  return (
    <Wrap>
      <Svg h={170} label={`range(${a}, ${b}) 는 ${inside.length ? inside.join(', ') : '아무 값도 내지 않는다'}. ${b} 는 포함되지 않는다.`}>
        <Code x={26} y={30} w={200} lines={[`range(${a}, ${b})`]} />
        <Cells x={26} y={48} items={nums} ok={inside} hot={b <= 9 ? [b] : []} showIndex={false} />
        <Note x={26 + a * CW + 20} y={100} text="↑ start (포함)" />
        {b <= 9 && <Note x={26 + b * CW + 20} y={118} text="↑ stop (포함 안 됨)" strong />}
        <Note x={26} y={144} text={inside.length ? `내는 값: ${inside.join(', ')}` : '내는 값: 없음 (몸체가 0번 실행된다)'} anchor="start" strong />
        <Note x={26} y={164} text={`개수: stop - start = ${Math.max(0, b - a)} 개`} anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="start" v={a} set={setA} min={0} max={9} />
        <Stepper name="stop" v={b} set={setB} min={0} max={10} />
        <span>"1 이상 n 이하" 는 range(1, n + 1) 로 쓴다.</span>
      </Ctrl>
    </Wrap>
  );
}

const maxScan = (v: number[], zero: boolean): TraceCfg => {
  const code = [
    'def largest(values):',
    zero ? '    best = 0' : '    best = values[0]',
    zero ? '    for i in range(len(values)):' : '    for i in range(1, len(values)):',
    '        if values[i] > best:',
    '            best = values[i]',
    '    return best',
  ];
  let best = zero ? 0 : v[0];
  const seen = (k: number) => Array.from({ length: k }, (_, i) => i);
  const steps: TStep[] = [st(0, 'largest 를 호출한다.')];
  steps.push(st(1, zero ? 'best 를 0 으로 시작한다. (리스트에 없는 값이다)' : `best 를 첫 칸의 값 ${v[0]} 으로 시작한다. 지금까지 본 칸은 0 번 하나.`, { best }, { ok: zero ? [] : [0] }));
  for (let i = zero ? 0 : 1; i < v.length; i++) {
    steps.push(st(2, `i = ${i}. 초록 칸은 이미 본 칸이고, best 는 그중 가장 큰 값이다.`, { best, i }, { ptrs: [['i', i]], ok: seen(i), hot: [i] }));
    const up = v[i] > best;
    steps.push(st(3, `${v[i]} > ${best} 인가? → ${yesNo(up)}`, { best, i }, { ptrs: [['i', i]], ok: seen(i), hot: [i] }));
    if (up) {
      best = v[i];
      steps.push(st(4, `더 큰 값을 찾았다. best 를 ${best} 로 바꾼다.`, { best, i }, { ptrs: [['i', i]], ok: seen(i + 1) }));
    }
  }
  const real = Math.max(...v);
  steps.push(
    st(
      5,
      best === real ? `모든 칸을 봤다. best 는 전체에서 가장 큰 값 ${best} 이다.` : `결과가 ${best} 인데 리스트에 ${best} 은 없다! 진짜 최댓값은 ${real} 이다.`,
      { best },
      { ok: seen(v.length), result: `largest → ${best}`, bad: best !== real },
    ),
  );
  return { code, cells: v, steps };
};
function MaxScanFig() {
  return (
    <TraceFig
      label="지금까지 본 것 중 가장 큰 값 하나만 기억하며 차례로 비교한다."
      presets={[
        { name: '[3, 9, 5, 9, 2]', cfg: maxScan([3, 9, 5, 9, 2], false) },
        { name: '[-4, -1, -7]', cfg: maxScan([-4, -1, -7], false) },
      ]}
    />
  );
}
function MaxInitFig() {
  return (
    <TraceFig
      label="best 를 0 으로 시작하면 음수만 있는 리스트에서 틀린다."
      presets={[
        { name: 'best = 0 으로 시작', cfg: maxScan([-4, -1, -7], true) },
        { name: 'best = values[0] 으로 시작', cfg: maxScan([-4, -1, -7], false) },
      ]}
    />
  );
}

const sumTrace = (v: number[]): TraceCfg => {
  const code = ['total = 0', 'for x in values:', '    total += x        # total = total + x 와 같다'];
  let total = 0;
  const steps: TStep[] = [st(0, '더해 나갈 변수 total 을 0 으로 시작한다.', { total })];
  v.forEach((x, i) => {
    steps.push(st(1, `x = ${x}. 이번에 더할 값이다.`, { total, x }, { ptrs: [['x', i]], hot: [i] }));
    const old = total;
    total += x;
    steps.push(st(2, `total = ${old} + ${x} = ${total}`, { total, x }, { ptrs: [['x', i]], ok: Array.from({ length: i + 1 }, (_, j) => j) }));
  });
  steps.push(st(1, '더 볼 칸이 없다. 반복이 끝난다.', { total }, { ok: v.map((_, j) => j), result: `total = ${total}` }));
  return { code, cells: v, steps };
};
function SumFig() {
  return <TraceFig label="total 에 값을 하나씩 더해 나간다." presets={[{ name: '[2, 5, 3]', cfg: sumTrace([2, 5, 3]) }]} />;
}

const argmaxTie = (v: number[], ge: boolean): TraceCfg => {
  const op = ge ? '>=' : '>';
  const code = ['best_i = 0', 'for i in range(1, len(values)):', `    if values[i] ${op} values[best_i]:`, '        best_i = i'];
  let b = 0;
  const steps: TStep[] = [st(0, 'best_i 는 "가장 큰 값이 있는 칸의 번호" 다. 0 번으로 시작한다.', { best_i: b }, { ptrs: [['best_i', b]] })];
  for (let i = 1; i < v.length; i++) {
    const up = ge ? v[i] >= v[b] : v[i] > v[b];
    steps.push(
      st(
        2,
        `${v[i]} ${op} ${v[b]} 인가? → ${yesNo(up)}${v[i] === v[b] ? '  (같은 값이다!)' : ''}`,
        { best_i: b, i },
        {
          ptrs: [
            ['i', i],
            ['best_i', b],
          ],
          hot: [i],
        },
      ),
    );
    if (up) {
      b = i;
      steps.push(
        st(
          3,
          `best_i 를 ${b} 로 바꾼다.`,
          { best_i: b, i },
          {
            ptrs: [
              ['i', i],
              ['best_i', b],
            ],
            ok: [b],
          },
        ),
      );
    }
  }
  steps.push(
    st(
      1,
      `반복 끝. 가장 큰 값 9 는 1 번과 3 번에 있는데, ${op} 로 비교해서 ${ge ? '마지막' : '처음'} 위치 ${b} 가 남았다.`,
      { best_i: b },
      { ptrs: [['best_i', b]], ok: [b], result: `best_i = ${b}` },
    ),
  );
  return { code, cells: v, steps };
};
function ArgmaxTieFig() {
  return (
    <TraceFig
      label="같은 최댓값이 두 번 나올 때 > 와 >= 가 남기는 위치가 다르다."
      presets={[
        { name: '> 로 비교', cfg: argmaxTie([3, 9, 5, 9], false) },
        { name: '>= 로 비교', cfg: argmaxTie([3, 9, 5, 9], true) },
      ]}
    />
  );
}

// ───────── 7장 Counter ─────────
const upTo = (k: number) => Array.from({ length: k }, (_, i) => i);

const countThrees = (v: number[]): TraceCfg => {
  const code = ['def count_threes(values):', '    count = 0', '    for x in values:', '        if x % 3 == 0:', '            count += 1', '    return count'];
  let count = 0;
  const found: number[] = [];
  const steps: TStep[] = [st(1, '① 개수를 셀 변수 count 를 0 으로 시작한다.', { count })];
  v.forEach((x, i) => {
    const hit = x % 3 === 0;
    steps.push(st(3, `x = ${x}. ${x} % 3 은 ${x % 3}. 3 의 배수인가? → ${yesNo(hit)}`, { count, x }, { ptrs: [['x', i]], hot: [i], ok: [...found] }));
    if (hit) {
      count++;
      found.push(i);
      steps.push(st(4, `② 조건에 맞으므로 count 를 1 늘린다. 지금까지 ${count} 개.`, { count, x }, { ptrs: [['x', i]], ok: [...found] }));
    }
  });
  steps.push(st(5, '③ 반복이 다 끝난 뒤에 count 를 돌려준다.', { count }, { ok: [...found], result: `count_threes → ${count}` }));
  return { code, cells: v, steps };
};
function CounterFig() {
  return (
    <TraceFig
      label="조건에 맞는 값을 만날 때마다 count 를 1 씩 늘려 개수를 센다."
      presets={[
        { name: '[4, 9, 6, 7, 3]', cfg: countThrees([4, 9, 6, 7, 3]) },
        { name: '[1, 2, 5]', cfg: countThrees([1, 2, 5]) },
      ]}
    />
  );
}

const product = (n: number, zero: boolean): TraceCfg => {
  const code = [zero ? 'prod = 0' : 'prod = 1', `for k in range(1, ${n} + 1):`, '    prod *= k         # prod = prod * k 와 같다'];
  let prod = zero ? 0 : 1;
  const steps: TStep[] = [st(0, zero ? '곱을 0 으로 시작했다.' : '곱은 1 로 시작한다. 1 은 곱해도 값을 바꾸지 않는 수다.', { prod })];
  for (let k = 1; k <= n; k++) {
    const old = prod;
    prod *= k;
    steps.push(st(2, `k = ${k}.  prod = ${old} * ${k} = ${prod}`, { prod, k }, { ptrs: [['k', k - 1]], ok: upTo(k) }));
  }
  steps.push(st(1, zero ? '0 에는 무엇을 곱해도 0 이다. 시작 값이 틀렸다.' : `1 * 2 * 3 * 4 를 모두 곱했다.`, { prod }, { ok: upTo(n), result: `prod = ${prod}`, bad: zero }));
  return { code, cells: upTo(n).map((i) => i + 1), cellName: 'k 가 지나가는 값', showIndex: false, steps };
};
function ProductFig() {
  return (
    <TraceFig
      label="곱을 구할 때는 시작 값이 1 이어야 한다."
      presets={[
        { name: 'prod = 1 로 시작', cfg: product(4, false) },
        { name: 'prod = 0 으로 시작', cfg: product(4, true) },
      ]}
    />
  );
}

/** "1 이상 n 이하" 는 range(1, n + 1). */
function RangeEnd() {
  const [n, setN] = useState(5);
  const a = Array.from({ length: n - 1 }, (_, i) => i + 1);
  const b = Array.from({ length: n }, (_, i) => i + 1);
  return (
    <Wrap>
      <Svg h={190} label={`n 이 ${n} 일 때 range(1, n) 은 ${n - 1} 까지만 내고, range(1, n + 1) 이어야 ${n} 까지 낸다.`}>
        <Code x={26} y={30} w={180} lines={['range(1, n)']} />
        <Cells x={220} y={12} items={a} showIndex={false} />
        <Note x={220} y={66} text={`${n} 이 빠졌다 (틀림)`} anchor="start" strong />
        <Code x={26} y={116} w={180} lines={['range(1, n + 1)']} />
        <Cells x={220} y={98} items={b} ok={[n - 1]} showIndex={false} />
        <Note x={220} y={152} text={`${n} 까지 들어 있다 (1 이상 n 이하)`} anchor="start" strong />
        <Note x={26} y={180} text="range 의 끝값은 포함되지 않으므로 하나 더 큰 수를 쓴다." anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="n" v={n} set={setN} min={2} max={6} />
        <span>n 을 바꿔도 위쪽은 항상 n 이 빠진다.</span>
      </Ctrl>
    </Wrap>
  );
}

const innerSum = (v: number[]): TraceCfg => {
  const code = ['def inner_sum(values):         # 양 끝을 뺀 합', '    total = 0', '    for i in range(1, len(values) - 1):', '        total += values[i]', '    return total'];
  let total = 0;
  const steps: TStep[] = [st(1, 'total 을 0 으로 시작한다.', { total })];
  steps.push(st(2, `len(values) 는 ${v.length}. i 는 range(1, ${v.length - 1}), 즉 1 번부터 ${v.length - 2} 번까지만 간다.`, { total }, { hot: [0, v.length - 1] }));
  for (let i = 1; i < v.length - 1; i++) {
    total += v[i];
    steps.push(st(3, `i = ${i}. ${v[i]} 를 더한다. total = ${total}`, { total, i }, { ptrs: [['i', i]], ok: upTo(i + 1).slice(1), hot: [0, v.length - 1] }));
  }
  steps.push(
    st(4, '노란 칸(양 끝)은 한 번도 보지 않았다. 범위를 range 의 시작과 끝으로 정한 것이다.', { total }, { ok: upTo(v.length - 1).slice(1), hot: [0, v.length - 1], result: `inner_sum → ${total}` }),
  );
  return { code, cells: v, steps };
};
function InnerSumFig() {
  return <TraceFig label="range 의 시작과 끝으로 양 끝 칸을 빼고 본다." presets={[{ name: '[8, 2, 5, 1, 9]', cfg: innerSum([8, 2, 5, 1, 9]) }]} />;
}

// ───────── 8장 Quantifier ─────────
const hasZero = (v: number[]): TraceCfg => {
  const code = ['def has_zero(values):', '    for x in values:', '        if x == 0:', '            return True', '    return False'];
  const steps: TStep[] = [st(0, '"0 이 하나라도 있는가?" 를 묻는 함수다.')];
  for (let i = 0; i < v.length; i++) {
    const hit = v[i] === 0;
    steps.push(st(2, `x = ${v[i]}. 0 인가? → ${yesNo(hit)}${hit ? '' : '  아직 모른다. 다음 칸으로.'}`, { x: v[i] }, { ptrs: [['x', i]], hot: [i], ok: upTo(i) }));
    if (hit) {
      steps.push(st(3, `증거를 찾았다. 바로 True 를 돌려주고 끝낸다. 남은 ${v.length - i - 1} 칸은 보지 않는다.`, { x: v[i] }, { ptrs: [['x', i]], hot: [i], result: 'has_zero → True' }));
      return { code, cells: v, steps };
    }
  }
  steps.push(st(4, '끝까지 봤는데 0 이 없었다. 이제서야 False 라고 말할 수 있다.', {}, { ok: upTo(v.length), result: 'has_zero → False' }));
  return { code, cells: v, steps };
};
function ExistsFig() {
  return (
    <TraceFig
      label="하나라도 있는가: 찾는 순간 True, 끝까지 없으면 False."
      presets={[
        { name: '[3, 0, 5, 0]', cfg: hasZero([3, 0, 5, 0]) },
        { name: '[3, 2, 5]', cfg: hasZero([3, 2, 5]) },
      ]}
    />
  );
}

const allPositive = (v: number[], buggy: boolean): TraceCfg => {
  const code = buggy
    ? ['def all_positive(values):', '    for x in values:', '        if x > 0:', '            return True       # 너무 일찍 결론을 냈다', '        else:', '            return False']
    : ['def all_positive(values):', '    for x in values:', '        if x <= 0:', '            return False', '    return True'];
  const steps: TStep[] = [st(0, '"모든 값이 양수인가?" 를 묻는 함수다.')];
  const real = v.every((x) => x > 0);
  for (let i = 0; i < v.length; i++) {
    const pos = v[i] > 0;
    if (buggy) {
      steps.push(st(2, `x = ${v[i]}. 양수인가? → ${yesNo(pos)}`, { x: v[i] }, { ptrs: [['x', i]], hot: [i] }));
      steps.push(
        st(
          pos ? 3 : 5,
          pos ? `첫 칸만 보고 True 를 돌려줬다. 뒤에 ${v.slice(i + 1).join(', ')} 은 보지도 않았다. 정답은 ${yesNo(real)} 다.` : 'False 를 돌려준다.',
          { x: v[i] },
          { ptrs: [['x', i]], hot: [i], result: `all_positive → ${yesNo(pos)}`, bad: pos !== real },
        ),
      );
      return { code, cells: v, steps };
    }
    steps.push(st(2, `x = ${v[i]}. 0 이하인가? → ${yesNo(!pos)}${pos ? '  아직 모른다. 다음 칸으로.' : ''}`, { x: v[i] }, { ptrs: [['x', i]], hot: [i], ok: upTo(i) }));
    if (!pos) {
      steps.push(st(3, '어긋나는 값(반례)을 찾았다. 바로 False 를 돌려주고 끝낸다.', { x: v[i] }, { ptrs: [['x', i]], hot: [i], result: 'all_positive → False' }));
      return { code, cells: v, steps };
    }
  }
  steps.push(st(4, '끝까지 봤는데 어긋나는 값이 없었다. 이제서야 True 라고 말할 수 있다.', {}, { ok: upTo(v.length), result: 'all_positive → True' }));
  return { code, cells: v, steps };
};
function ForallFig() {
  return (
    <TraceFig
      label="모두 그러한가: 어긋나는 값을 찾는 순간 False, 끝까지 없으면 True."
      presets={[
        { name: '[4, 8, -5, 2]', cfg: allPositive([4, 8, -5, 2], false) },
        { name: '[4, 8, 2]', cfg: allPositive([4, 8, 2], false) },
      ]}
    />
  );
}
function ForallBugFig() {
  return (
    <TraceFig
      label="반복 안에서 양쪽 결론을 모두 내면 첫 칸만 보고 끝난다."
      presets={[
        { name: '틀린 코드', cfg: allPositive([4, -5, 2], true) },
        { name: '옳은 코드', cfg: allPositive([4, -5, 2], false) },
      ]}
    />
  );
}

// ───────── 9장 while ─────────
const countDigits = (n0: number, forget: boolean): TraceCfg => {
  const code = forget
    ? ['def count_digits(n):', '    k = 0', '    while n > 0:', '        k += 1            # n 을 바꾸는 줄을 빠뜨렸다', '    return k']
    : ['def count_digits(n):', '    k = 0', '    while n > 0:', '        n = n // 10       # 마지막 자리를 뗀다', '        k += 1', '    return k'];
  let n = n0;
  let k = 0;
  const steps: TStep[] = [st(1, '센 횟수 k 를 0 으로 시작한다.', { n, k })];
  for (let guard = 0; guard < (forget ? 3 : 20); guard++) {
    const go = n > 0;
    steps.push(st(2, `조건 검사: ${n} > 0 인가? → ${yesNo(go)}${go ? '  몸체를 실행한다.' : '  반복을 끝낸다.'}`, { n, k }));
    if (!go) break;
    if (!forget) {
      const old = n;
      n = Math.floor(n / 10);
      steps.push(st(3, `n = ${old} // 10 = ${n}.  한 자리가 떨어져 나갔다.`, { n, k }));
    }
    k++;
    steps.push(st(forget ? 3 : 4, `k 를 1 늘린다. k = ${k}`, { n, k }));
  }
  if (forget) steps.push(st(2, `n 이 계속 ${n} 그대로다. 조건이 영원히 True 라서 끝나지 않는다. (무한 루프)`, { n, k: `${k}, ${k + 1}, ${k + 2}, …` }, { result: '끝나지 않는다', bad: true }));
  else steps.push(st(5, n0 === 0 ? '처음부터 조건이 False 라서 몸체가 0번 실행됐다.' : `${n0} 은 ${k} 자리 수다.`, { n, k }, { result: `count_digits(${n0}) → ${k}` }));
  return { code, steps };
};
function WhileFig() {
  return (
    <TraceFig
      label="while 은 조건을 검사하고, True 면 몸체를 실행하고, 다시 조건을 검사한다."
      presets={[
        { name: 'n = 472', cfg: countDigits(472, false) },
        { name: 'n = 0', cfg: countDigits(0, false) },
      ]}
    />
  );
}
function WhileInfiniteFig() {
  return <TraceFig label="몸체에서 조건에 쓰인 변수를 바꾸지 않으면 반복이 끝나지 않는다." presets={[{ name: 'n = 472', cfg: countDigits(472, true) }]} />;
}

const twos = (n0: number): TraceCfg => {
  const code = ['def twos(n):                 # 2 로 몇 번 나누어 떨어지는가', '    k = 0', '    while n % 2 == 0:', '        n = n // 2', '        k += 1', '    return k'];
  let n = n0;
  let k = 0;
  const steps: TStep[] = [st(1, 'k 를 0 으로 시작한다.', { n, k })];
  for (;;) {
    const go = n % 2 === 0;
    steps.push(st(2, `조건 검사: ${n} % 2 == 0 인가? → ${yesNo(go)}`, { n, k }));
    if (!go) break;
    const old = n;
    n = n / 2;
    k++;
    steps.push(st(3, `n = ${old} // 2 = ${n}`, { n, k: k - 1 }));
    steps.push(st(4, `k = ${k}`, { n, k }));
  }
  steps.push(st(5, `반복이 끝났다는 것은 조건이 False 라는 뜻이다. 즉 지금 n = ${n} 은 홀수다. 더 나눌 수 없으니 k 가 답이다.`, { n, k }, { result: `twos(${n0}) → ${k}` }));
  return { code, steps };
};
function WhileAfterFig() {
  return (
    <TraceFig
      label="while 이 끝난 직후에는 조건이 False 라는 사실을 알 수 있다."
      presets={[
        { name: 'n = 40', cfg: twos(40) },
        { name: 'n = 7', cfg: twos(7) },
      ]}
    />
  );
}

const nextPair = (wrong: boolean): TraceCfg => {
  const code = wrong
    ? ['a = 1', 'b = 2', 'for i in range(3):', '    a = b             # a 가 먼저 바뀌어 버렸다', '    b = a + b         # 바뀐 a 로 계산한다']
    : ['a = 1', 'b = 2', 'for i in range(3):', '    t = a + b         # 먼저 따로 적어 둔다', '    a = b', '    b = t'];
  let a = 1;
  let b = 2;
  const steps: TStep[] = [st(1, '목표: (a, b) 를 (b, a + b) 로 세 번 바꾼다. 1, 2 → 2, 3 → 3, 5 → 5, 8', { a, b })];
  for (let i = 0; i < 3; i++) {
    if (wrong) {
      const oa = a;
      a = b;
      steps.push(st(3, `a = b. a 가 ${oa} 에서 ${a} 로 바뀌었다. 원래의 a 는 사라졌다.`, { a, b, i }));
      const ob = b;
      b = a + b;
      steps.push(st(4, `b = a + b = ${a} + ${ob} = ${b}. 원래 a 가 아니라 바뀐 a 를 더했다.`, { a, b, i }));
    } else {
      const t = a + b;
      steps.push(st(3, `t = a + b = ${a} + ${b} = ${t}. 아직 아무것도 바꾸지 않았다.`, { a, b, t, i }));
      a = b;
      steps.push(st(4, `a = b. a 가 ${a} 가 된다.`, { a, b, t, i }));
      b = t;
      steps.push(st(5, `b = t. b 가 ${b} 가 된다.`, { a, b, t, i }));
    }
  }
  steps.push(st(2, wrong ? '기대한 값은 5, 8 인데 다르다. 줄의 순서 때문이다.' : '기대한 대로 5, 8 이 되었다.', { a, b }, { result: `a = ${a}, b = ${b}`, bad: wrong }));
  return { code, steps };
};
function UpdateOrderFig() {
  return (
    <TraceFig
      label="두 변수를 함께 바꿀 때는 줄의 순서가 결과를 바꾼다."
      presets={[
        { name: '틀린 순서', cfg: nextPair(true) },
        { name: '임시 변수 사용', cfg: nextPair(false) },
      ]}
    />
  );
}

export const FIGURES2: Record<string, () => JSX.Element> = {
  'bool-return': BoolReturn,
  'short-circuit': ShortCircuit,
  'bool-precedence': BoolPrecedence,
  'or-mistake': OrMistake,
  'list-index': ListIndex,
  'list-mutation': ListMutation,
  'first-drop': FirstDropFig,
  range: RangeFig,
  'max-scan': MaxScanFig,
  'max-init': MaxInitFig,
  sum: SumFig,
  'argmax-tie': ArgmaxTieFig,
  counter: CounterFig,
  product: ProductFig,
  'range-end': RangeEnd,
  'inner-sum': InnerSumFig,
  exists: ExistsFig,
  forall: ForallFig,
  'forall-bug': ForallBugFig,
  while: WhileFig,
  'while-infinite': WhileInfiniteFig,
  'while-after': WhileAfterFig,
  'update-order': UpdateOrderFig,
};
