// 수업 개념을 설명하는 그림. 모두 자체 제작이며 테마 색(CSS 변수)을 따른다.
// 일부는 버튼을 눌러 단계를 넘기거나 수를 바꿔 볼 수 있다.
// lessons.ts 의 point.figure 에 아래 FIGURES 의 키를 적으면 그 항목 옆에 표시된다.
import { useState, type ReactNode } from 'react';

export const Svg = ({ w = 520, h, label, children }: { w?: number; h: number; label: string; children: ReactNode }) => (
  <svg className="fig" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
    <defs>
      <marker id="fig-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" className="fig-head" />
      </marker>
    </defs>
    {children}
  </svg>
);

type Kind = 'code' | 'value' | 'name' | 'dim' | 'hot';
export const Box = ({ x, y, w, h = 38, text, kind = 'code' }: { x: number; y: number; w: number; h?: number; text: string; kind?: Kind }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={kind === 'name' ? h / 2 : 8} className={`fig-box ${kind}`} />
    <text x={x + w / 2} y={y + h / 2} className={`fig-mono ${kind}`} textAnchor="middle" dominantBaseline="central">
      {text}
    </text>
  </g>
);
export const Arrow = ({ x1, y1, x2, y2, dashed }: { x1: number; y1: number; x2: number; y2: number; dashed?: boolean }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} className={`fig-line${dashed ? ' dashed' : ''}`} markerEnd="url(#fig-arrow)" />
);
export const Note = ({ x, y, text, anchor = 'middle', strong }: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end'; strong?: boolean }) => (
  <text x={x} y={y} className={`fig-note${strong ? ' strong' : ''}`} textAnchor={anchor}>
    {text}
  </text>
);

export const Ctrl = ({ children }: { children: ReactNode }) => <div className="fig-ctrl">{children}</div>;
/** 단계 진행 표시 점 */
export const Dots = ({ n, i }: { n: number; i: number }) => (
  <span className="fig-dots" aria-hidden="true">
    {Array.from({ length: n }, (_, k) => (
      <i key={k} className={k <= i ? 'on' : ''} />
    ))}
  </span>
);
export const Wrap = ({ children }: { children: ReactNode }) => <div className="fig-wrap">{children}</div>;

/** x = 3 + 4 : 오른쪽 식을 먼저 계산하고, 이름을 그 값에 연결한다. */
function ExprStatement() {
  const [step, setStep] = useState(0);
  const msg = [
    '"다음 단계" 를 눌러 Python 이 이 줄을 어떻게 처리하는지 따라가 보자.',
    '① 오른쪽의 식 3 + 4 를 먼저 계산해 값 7 을 만든다.',
    '② 이름 x 를 그 값 7 에 연결한다. 이제 x 를 쓰면 7 이 나온다.',
  ][step];
  return (
    <Wrap>
      <Svg h={160} label="x = 3 + 4 가 실행되는 순서. 먼저 3 + 4 를 계산해 7 을 만들고, 이름 x 를 7 에 연결한다.">
        <Note x={20} y={22} text="문장 한 줄" anchor="start" />
        <Box x={20} y={32} w={150} text="x = 3 + 4" />
        {step >= 1 && (
          <g className="fig-in">
            <Note x={20} y={104} text="① 오른쪽 식을 계산한다" anchor="start" strong />
            <Box x={20} y={116} w={90} text="3 + 4" kind="hot" />
            <Arrow x1={114} y1={135} x2={176} y2={135} />
            <Box x={180} y={116} w={50} text="7" kind="value" />
          </g>
        )}
        {step >= 2 && (
          <g className="fig-in">
            <Note x={300} y={104} text="② 이름을 그 값에 연결한다" anchor="start" strong />
            <Box x={300} y={116} w={56} text="x" kind="name" />
            <Arrow x1={360} y1={135} x2={426} y2={135} />
            <Box x={430} y={116} w={50} text="7" kind="value" />
          </g>
        )}
      </Svg>
      <Ctrl>
        <button className="btn primary" onClick={() => setStep((n) => (n + 1) % 3)}>
          {step === 2 ? '처음부터' : '다음 단계'}
        </button>
        <Dots n={3} i={step} />
        <span aria-live="polite">{msg}</span>
      </Ctrl>
    </Wrap>
  );
}

/** 재대입은 값을 바꾸는 것이 아니라 이름표를 옮겨 붙이는 것이다. */
function Binding() {
  const VALUES = [7, 10, 3];
  const [v, setV] = useState(7);
  const [moved, setMoved] = useState(false);
  const row = VALUES.indexOf(v);
  return (
    <Wrap>
      <Svg h={176} label={`값 7, 10, 3 이 있고 이름표 x 는 지금 ${v} 에 붙어 있다. 다른 값들은 변하지 않았다.`}>
        <Note x={300} y={22} text="값들 (변하지 않는다)" anchor="start" />
        {VALUES.map((n, i) => (
          <Box key={n} x={300} y={34 + i * 48} w={64} text={String(n)} kind={n === v ? 'value' : 'dim'} />
        ))}
        <g className="fig-slide" style={{ transform: `translateY(${row * 48}px)` }}>
          <Note x={60} y={58} text="이름표" anchor="start" strong />
          <Box x={120} y={34} w={60} text="x" kind="name" />
          <Arrow x1={184} y1={53} x2={294} y2={53} />
        </g>

        <Note x={380} y={58 + row * 48} text="← x 가 가리키는 값" anchor="start" />
      </Svg>
      <Ctrl>
        <span>실행해 보기:</span>
        {VALUES.map((n) => (
          <button
            key={n}
            className="btn"
            disabled={n === v}
            onClick={() => {
              setV(n);
              setMoved(true);
            }}
          >
            x = {n}
          </button>
        ))}
        <span aria-live="polite">{moved ? '값은 그대로 있고, 이름표 x 만 옮겨 붙었다.' : '버튼을 눌러 이름표가 어떻게 움직이는지 보자.'}</span>
      </Ctrl>
    </Wrap>
  );
}

export const Stepper = ({ name, v, set, min, max }: { name: string; v: number; set: (n: number) => void; min: number; max: number }) => (
  <span className="fig-step">
    {name} =
    <button className="btn" aria-label={`${name} 줄이기`} disabled={v <= min} onClick={() => set(v - 1)}>
      −
    </button>
    <strong>{v}</strong>
    <button className="btn" aria-label={`${name} 늘리기`} disabled={v >= max} onClick={() => set(v + 1)}>
      +
    </button>
  </span>
);

/** 7 개를 2 개씩 묶기: 묶음 수가 //, 남은 것이 %. */
function Division() {
  const [a, setA] = useState(7);
  const [b, setB] = useState(2);
  const q = Math.floor(a / b);
  const r = a % b;
  const gw = b * 26 + 14;
  return (
    <Wrap>
      <Svg h={178} label={`${a} 개를 ${b} 개씩 묶으면 ${q} 묶음이 되고 ${r} 개가 남는다.`}>
        <Note x={20} y={22} text={`${a} 개를 ${b} 개씩 묶으면  →  묶음 ${q} 개, 남은 것 ${r} 개`} anchor="start" strong />
        {Array.from({ length: q }, (_, g) => (
          <g key={g}>
            <rect x={20 + g * (gw + 8)} y={36} width={gw} height={40} rx={20} className="fig-box value" />
            {Array.from({ length: b }, (_, i) => (
              <circle key={i} cx={20 + g * (gw + 8) + 20 + i * 26} cy={56} r={8} className="fig-dot" />
            ))}
          </g>
        ))}
        {r > 0 && (
          <g className="fig-in">
            <rect x={20 + q * (gw + 8)} y={36} width={r * 26 + 14} height={40} rx={20} className="fig-box hot" />
            {Array.from({ length: r }, (_, i) => (
              <circle key={i} cx={20 + q * (gw + 8) + 20 + i * 26} cy={56} r={8} className="fig-dot hot" />
            ))}
          </g>
        )}
        <Box x={20} y={104} w={150} text={`${a} // ${b}  →  ${q}`} />
        <Note x={95} y={164} text="몫 (묶음 수)" />
        <Box x={185} y={104} w={150} text={`${a} % ${b}  →  ${r}`} kind="hot" />
        <Note x={260} y={164} text="나머지 (남은 것)" />
        <Box x={350} y={104} w={160} text={`${a} / ${b}  →  ${Number.isInteger(a / b) ? (a / b).toFixed(1) : Math.round((a / b) * 1000) / 1000}`} kind="dim" />
        <Note x={430} y={164} text="나눗셈 (항상 실수)" />
      </Svg>
      <Ctrl>
        <Stepper name="a" v={a} set={setA} min={0} max={12} />
        <Stepper name="b" v={b} set={setB} min={2} max={5} />
        <span>수를 바꿔 보며 세 결과가 어떻게 달라지는지 확인하자.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 계산 순서: 먼저 계산되는 부분을 표시하고 한 단계씩 줄여 간다. */
function Precedence() {
  const Row = ({ y, before, hot, after }: { y: number; before: string; hot: string; after: string }) => (
    <text x={0} y={y} className="fig-mono code" xmlSpace="preserve">
      {before}
      <tspan className="fig-mono hot-ink">{hot}</tspan>
      {after}
    </text>
  );
  return (
    <Wrap>
      <Svg h={170} label="2 + 3 * 4 는 곱셈을 먼저 해서 14 가 된다. -3 ** 2 는 거듭제곱을 먼저 해서 -9 가 된다.">
        <Note x={20} y={22} text="곱셈이 덧셈보다 먼저" anchor="start" strong />
        <g transform="translate(20,0)">
          <Row y={56} before="2 + " hot="3 * 4" after="" />
          <Row y={96} before="" hot="2 + 12" after="" />
          <text x={0} y={136} className="fig-mono code">
            14
          </text>
        </g>
        <Arrow x1={30} y1={64} x2={30} y2={78} />
        <Arrow x1={30} y1={104} x2={30} y2={118} />
        <line x1={250} y1={10} x2={250} y2={160} className="fig-sep" />
        <Note x={280} y={22} text="거듭제곱이 - 부호보다 먼저" anchor="start" strong />
        <g transform="translate(280,0)">
          <Row y={56} before="-" hot="3 ** 2" after="" />
          <Row y={96} before="" hot="-9" after="" />
          <text x={0} y={136} className="fig-note">
            9 를 원하면 (-3) ** 2
          </text>
        </g>
        <Arrow x1={290} y1={64} x2={290} y2={78} />
      </Svg>
    </Wrap>
  );
}

/** input() 은 글자를 돌려주므로 int() 로 숫자로 바꾼다. */
function InputOutput() {
  return (
    <Wrap>
      <Svg h={150} label="키보드로 12 를 치면 input 은 글자 12 를 돌려준다. int 로 바꿔야 숫자 12 가 된다.">
        <Box x={10} y={44} w={86} text="12 ⏎" kind="dim" />
        <Note x={53} y={104} text="키보드 입력" />
        <Arrow x1={100} y1={63} x2={132} y2={63} />
        <Box x={136} y={44} w={90} text="input()" />
        <Arrow x1={230} y1={63} x2={262} y2={63} />
        <Box x={266} y={44} w={70} text={"'12'"} kind="hot" />
        <Note x={301} y={104} text="글자 (str)" />
        <Note x={301} y={122} text="계산 안 됨" />
        <Arrow x1={340} y1={63} x2={372} y2={63} />
        <Box x={376} y={44} w={62} text="int()" />
        <Arrow x1={442} y1={63} x2={466} y2={63} />
        <Box x={470} y={44} w={44} text="12" kind="value" />
        <Note x={492} y={104} text="숫자 (int)" />
        <Note x={10} y={22} text="input() 은 숫자를 쳐도 글자로 돌려준다" anchor="start" strong />
      </Svg>
    </Wrap>
  );
}

// ───────── 2장 함수 ─────────

/** 코드 여러 줄. hot 줄은 강조, dim 줄은 흐리게. */
export const Code = ({ x, y, lines, hot, dim = [], w = 236 }: { x: number; y: number; lines: string[]; hot?: number; dim?: number[]; w?: number }) => (
  <g>
    {lines.map((ln, i) => (
      <g key={i}>
        {hot === i && <rect x={x - 6} y={y + i * 24 - 16} width={w} height={24} rx={5} className="fig-box hot" />}
        <text x={x} y={y + i * 24} className={`fig-mono small${dim.includes(i) ? ' dim' : ''}`} xmlSpace="preserve">
          {ln}
        </text>
      </g>
    ))}
  </g>
);

/** 호출할 때 넘긴 값(argument)이 정의의 이름(parameter)에 연결된다. */
function ParamArg() {
  const [arg, setArg] = useState(5);
  const shown = arg < 0 ? `(${arg})` : String(arg);
  return (
    <Wrap>
      <Svg h={176} label={`f(${arg}) 를 호출하면 값 ${arg} 가 이름 t 에 연결되고, ${arg * arg + 1} 이 돌려진다.`}>
        <Note x={20} y={22} text="함수 정의 (한 번만 쓴다)" anchor="start" strong />
        <Code x={26} y={50} lines={['def f(t):', '    return t * t + 1']} />
        <Note x={20} y={104} text="t 는 parameter: 값이 들어올 자리의 이름" anchor="start" />
        <line x1={270} y1={10} x2={270} y2={166} className="fig-sep" />
        <Note x={290} y={22} text="함수 호출" anchor="start" strong />
        <Box x={290} y={32} w={90} text={`f(${arg})`} kind="hot" />
        <Note x={392} y={56} text={`${arg} 는 argument`} anchor="start" />
        <Box x={290} y={90} w={50} text="t" kind="name" />
        <Arrow x1={344} y1={109} x2={396} y2={109} />
        <g key={arg} className="fig-pop">
          <Box x={400} y={90} w={56} text={String(arg)} kind="value" />
        </g>
        <Note x={290} y={150} text={`돌려주는 값: ${shown} * ${shown} + 1 = ${arg * arg + 1}`} anchor="start" strong />
      </Svg>
      <Ctrl>
        <span>호출해 보기:</span>
        {[2, 5, -1].map((n) => (
          <button key={n} className="btn" disabled={n === arg} onClick={() => setArg(n)}>
            f({n})
          </button>
        ))}
        <span aria-live="polite">정의는 그대로이고, 호출할 때마다 t 에 연결되는 값만 달라진다.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 호출마다 새 작업 공간(frame)이 생기고, 끝나면 사라진다. */
function Frames() {
  const [step, setStep] = useState(0);
  const S = [
    { line: 5, msg: 'twice(2) 를 호출한다. twice 의 작업 공간이 생기고 x 가 2 에 연결된다.', twice: ['x = 2'], f: null as string[] | null, out: '' },
    { line: 3, msg: 'f(x) 를 호출한다. f 의 작업 공간이 새로 생기고 t 가 2 에 연결된다.', twice: ['x = 2'], f: ['t = 2'], out: '' },
    { line: 3, msg: 'f 가 5 를 돌려주고 f 의 작업 공간은 사라진다. 돌려받은 5 에 inner 를 연결한다.', twice: ['x = 2', 'inner = 5'], f: null, out: '' },
    { line: 4, msg: 'f(inner) 를 호출한다. 작업 공간이 또 새로 생긴다. 이번 t 는 5 이고, 아까의 t 와는 상관없다.', twice: ['x = 2', 'inner = 5'], f: ['t = 5'], out: '' },
    { line: 5, msg: 'f 가 26 을 돌려주고, twice 도 그 26 을 돌려주며 끝난다. 작업 공간은 모두 사라진다.', twice: null as string[] | null, f: null, out: '26' },
  ][step];
  const Frame = ({ y, title, rows }: { y: number; title: string; rows: string[] }) => (
    <g className="fig-in">
      <rect x={290} y={y} width={210} height={30 + rows.length * 22} rx={8} className="fig-box name" />
      <text x={302} y={y + 20} className="fig-note strong">
        {title}
      </text>
      {rows.map((r, i) => (
        <text key={r} x={312} y={y + 42 + i * 22} className="fig-mono small">
          {r}
        </text>
      ))}
    </g>
  );
  return (
    <Wrap>
      <Svg h={200} label={S.msg}>
        <Code x={26} y={34} hot={S.line} lines={['def f(t):', '    return t * t + 1', 'def twice(x):', '    inner = f(x)', '    return f(inner)', 'twice(2)']} />
        <line x1={270} y1={10} x2={270} y2={190} className="fig-sep" />
        <Note x={290} y={22} text="지금 살아 있는 작업 공간" anchor="start" strong />
        {S.twice && <Frame y={34} title="twice 의 작업 공간" rows={S.twice} />}
        {S.f && <Frame y={124} title="f 의 작업 공간" rows={S.f} />}
        {S.out && (
          <g className="fig-in">
            <Note x={290} y={60} text="모두 사라지고 값만 남는다" anchor="start" />
            <Box x={290} y={74} w={150} text={`twice(2) → ${S.out}`} kind="value" />
          </g>
        )}
      </Svg>
      <Ctrl>
        <button className="btn primary" onClick={() => setStep((n) => (n + 1) % 5)}>
          {step === 4 ? '처음부터' : '다음 단계'}
        </button>
        <Dots n={5} i={step} />
        <span aria-live="polite">{S.msg}</span>
      </Ctrl>
    </Wrap>
  );
}

/** return 은 호출한 자리에 값을 돌려놓고 함수를 끝낸다. */
function ReturnValue() {
  const [step, setStep] = useState(0);
  const expr = ['f(3) + 1', '10 + 1', '11'][step];
  const msg = ['f(3) 을 호출한다. 함수 안에서 3 * 3 + 1 을 계산한다.', 'return 이 값 10 을 돌려준다. 호출했던 자리 f(3) 이 10 으로 바뀐다.', '남은 계산을 해서 11 이 된다.'][step];
  return (
    <Wrap>
      <Svg h={150} label="f(3) + 1 에서 f(3) 은 돌려받은 값 10 으로 바뀌고, 결과는 11 이 된다. return 아래 줄은 실행되지 않는다.">
        <Code x={26} y={40} dim={[2]} lines={['def f(t):', '    return t * t + 1', "    print('안 보임')"]} />
        <Note x={20} y={116} text="return 을 만나면 함수가 바로 끝난다." anchor="start" />
        <Note x={20} y={134} text="그 아래 줄은 실행되지 않는다." anchor="start" />
        <line x1={270} y1={10} x2={270} y2={140} className="fig-sep" />
        <Note x={290} y={22} text="호출한 쪽에서 보면" anchor="start" strong />
        <g key={step} className="fig-pop">
          <Box x={290} y={50} w={150} text={expr} kind={step === 2 ? 'value' : step === 1 ? 'hot' : 'code'} />
        </g>
        <Note x={290} y={116} text={step === 0 ? 'f(3) 자리에 값이 돌아올 것이다' : step === 1 ? 'f(3) 이 10 으로 바뀌었다' : '계산 끝'} anchor="start" />
      </Svg>
      <Ctrl>
        <button className="btn primary" onClick={() => setStep((n) => (n + 1) % 3)}>
          {step === 2 ? '처음부터' : '다음 단계'}
        </button>
        <Dots n={3} i={step} />
        <span aria-live="polite">{msg}</span>
      </Ctrl>
    </Wrap>
  );
}

/** print 는 화면에 보여 줄 뿐이고, return 만 값을 돌려준다. */
function PrintVsReturn() {
  const [mode, setMode] = useState<'print' | 'return'>('print');
  const p = mode === 'print';
  return (
    <Wrap>
      <Svg
        h={176}
        label={
          p ? 'print 를 쓰면 화면에 6 이 보이지만 돌려받는 값은 None 이라 area(2, 3) + 1 은 오류가 난다.' : 'return 을 쓰면 화면에는 아무것도 안 보이지만 6 을 돌려받아 area(2, 3) + 1 은 7 이 된다.'
        }
      >
        <Code x={26} y={40} hot={1} lines={['def area(w, h):', p ? '    print(w * h)' : '    return w * h']} />
        <Note x={20} y={100} text="area(2, 3) 을 호출하면" anchor="start" strong />
        <line x1={270} y1={10} x2={270} y2={166} className="fig-sep" />
        <Note x={290} y={22} text="화면에 보이는 것" anchor="start" />
        <g key={mode} className="fig-pop">
          <Box x={290} y={30} w={200} text={p ? '6' : '(아무것도 없음)'} kind={p ? 'code' : 'dim'} />
        </g>
        <Note x={290} y={88} text="돌려받는 값" anchor="start" />
        <g key={mode} className="fig-pop">
          <Box x={290} y={96} w={90} text={p ? 'None' : '6'} kind={p ? 'hot' : 'value'} />
        </g>
        <Note x={20} y={128} text="area(2, 3) + 1 은?" anchor="start" />
        <g key={mode} className="fig-pop">
          <Box x={20} y={136} w={230} h={32} text={p ? 'None + 1 → 오류' : '6 + 1 → 7'} kind={p ? 'hot' : 'value'} />
        </g>
        <Note x={290} y={156} text={p ? '값이 없어서 계산에 쓸 수 없다' : '값이 있어서 계산에 쓸 수 있다'} anchor="start" strong />
      </Svg>
      <Ctrl>
        <span>둘째 줄을 바꿔 보기:</span>
        <button className="btn" disabled={p} onClick={() => setMode('print')}>
          print(w * h)
        </button>
        <button className="btn" disabled={!p} onClick={() => setMode('return')}>
          return w * h
        </button>
        <span aria-live="polite">채점은 화면이 아니라 돌려받는 값을 본다.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 들여쓰기가 함수 몸체의 범위를 정한다. */
function Indentation() {
  return (
    <Wrap>
      <Svg h={150} label="def 아래에서 4칸 들여 쓴 줄들이 함수의 몸체다. 들여쓰기가 끝난 줄은 함수 밖이다.">
        <rect x={52} y={46} width={210} height={52} rx={6} className="fig-box name" />
        <line x1={38} y1={46} x2={38} y2={98} className="fig-line" />
        <Code x={26} y={40} lines={['def twice(x):', '    inner = f(x)', '    return f(inner)', 'print(twice(2))']} />
        <Note x={290} y={40} text="← def 줄은 콜론(:)으로 끝난다" anchor="start" />
        <Note x={290} y={76} text="← 4칸 들여 쓴 줄 = 함수의 몸체" anchor="start" strong />
        <Note x={290} y={116} text="← 들여쓰기가 끝남 = 함수 밖" anchor="start" />
        <Note x={20} y={140} text="손코딩에서는 세로선을 그어 깊이를 맞춘다." anchor="start" />
      </Svg>
    </Wrap>
  );
}

// ───────── 3장 조건문 ─────────

/** 수직선. lo..hi 의 정수 눈금과 숫자를 그린다. */
export const lineX = (v: number, lo: number, hi: number) => 30 + ((v - lo) * 460) / (hi - lo);
export const NumberLine = ({ y, lo, hi, marks = [] }: { y: number; lo: number; hi: number; marks?: number[] }) => (
  <g>
    <line x1={20} y1={y} x2={500} y2={y} className="fig-line" />
    {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((v) => (
      <g key={v}>
        <line x1={lineX(v, lo, hi)} y1={y - 4} x2={lineX(v, lo, hi)} y2={y + 4} className="fig-line" />
        <text x={lineX(v, lo, hi)} y={y + 20} textAnchor="middle" className={`fig-note${marks.includes(v) ? ' strong' : ''}`}>
          {v}
        </text>
      </g>
    ))}
  </g>
);
/** 수직선 위에서 미끄러지는 x 표시 */
export const Marker = ({ v, lo, hi, y }: { v: number; lo: number; hi: number; y: number }) => (
  <g className="fig-slide" style={{ transform: `translateX(${lineX(v, lo, hi) - lineX(lo, lo, hi)}px)` }}>
    <circle cx={lineX(lo, lo, hi)} cy={y} r={11} className="fig-box name" />
    <text x={lineX(lo, lo, hi)} y={y} textAnchor="middle" dominantBaseline="central" className="fig-mono small">
      x
    </text>
  </g>
);
export const yesNo = (b: boolean) => (b ? 'True' : 'False');

/** 비교의 결과는 True 또는 False 다. */
function Comparison() {
  const [x, setX] = useState(2);
  const ops: [string, boolean][] = [
    ['x < 3', x < 3],
    ['x <= 3', x <= 3],
    ['x == 3', x === 3],
    ['x > 3', x > 3],
    ['x >= 3', x >= 3],
    ['x != 3', x !== 3],
  ];
  return (
    <Wrap>
      <Svg h={186} label={`x 가 ${x} 일 때: ${ops.map(([o, b]) => `${o} 는 ${yesNo(b)}`).join(', ')}.`}>
        <NumberLine y={36} lo={-1} hi={7} marks={[3]} />
        <line x1={lineX(3, -1, 7)} y1={16} x2={lineX(3, -1, 7)} y2={46} className="fig-line dashed" />
        <Marker v={x} lo={-1} hi={7} y={36} />
        {ops.map(([o, b], i) => (
          <Box key={o} x={20 + (i % 3) * 165} y={76 + Math.floor(i / 3) * 50} w={150} text={`${o}  →  ${yesNo(b)}`} kind={b ? 'value' : 'dim'} />
        ))}
        <Note x={20} y={180} text="비교의 결과는 항상 True 아니면 False. 같은지 물을 때는 = 가 아니라 == 를 쓴다." anchor="start" />
      </Svg>
      <Ctrl>
        <Stepper name="x" v={x} set={setX} min={-1} max={7} />
        <span>x 를 3 근처로 옮기며 어떤 비교가 True 로 바뀌는지 보자.</span>
      </Ctrl>
    </Wrap>
  );
}

/** if / elif / else: 위에서부터 처음 참인 하나만 실행한다. */
function IfElif() {
  const [x, setX] = useState(1);
  const which = x < 0 ? 0 : x < 3 ? 1 : 2;
  const status = [
    `x < 0 → ${yesNo(x < 0)}${which === 0 ? ' : 여기를 실행' : ''}`,
    which === 0 ? '검사하지 않는다 (이미 위에서 끝남)' : `x < 3 → ${yesNo(x < 3)}${which === 1 ? ' : 여기를 실행' : ''}`,
    which === 2 ? '위가 모두 False : 여기를 실행' : '오지 않는다',
  ];
  const zones: [number, number, string][] = [
    [-3, 0, '음수'],
    [0, 3, '작음'],
    [3, 6, '큼'],
  ];
  return (
    <Wrap>
      <Svg h={236} label={`x 가 ${x} 이면 ${['첫 번째', '두 번째', '세 번째'][which]} 갈래만 실행되어 결과는 ${zones[which][2]} 이다.`}>
        <Code x={26} y={34} hot={which * 2 + 1} lines={['if x < 0:', "    kind = '음수'", 'elif x < 3:', "    kind = '작음'", 'else:', "    kind = '큼'"]} />
        {status.map((t, i) => (
          <Note key={i} x={280} y={34 + i * 48} text={`← ${t}`} anchor="start" strong={i === which} />
        ))}
        {zones.map(([a, b, name], i) => (
          <g key={name}>
            <rect x={lineX(a, -3, 6)} y={186} width={lineX(b, -3, 6) - lineX(a, -3, 6) - 2} height={10} rx={5} className={`fig-box ${i === which ? 'value' : 'dim'}`} />
            <text x={(lineX(a, -3, 6) + lineX(b, -3, 6)) / 2} y={180} textAnchor="middle" className={`fig-note${i === which ? ' strong' : ''}`}>
              {name}
            </text>
          </g>
        ))}
        <NumberLine y={206} lo={-3} hi={6} marks={[0, 3]} />
        <Marker v={x} lo={-3} hi={6} y={206} />
      </Svg>
      <Ctrl>
        <Stepper name="x" v={x} set={setX} min={-3} max={6} />
        <span>경계인 0 과 3 에서 어느 갈래로 가는지 확인하자. elif x &lt; 3 은 "0 이상이면서 3 미만" 을 뜻한다.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 중첩 if: 바깥 조건이 참일 때만 안쪽 조건을 검사한다. */
function NestedIf() {
  const [x, setX] = useState(4);
  const pos = x > 0;
  const even = x % 2 === 0;
  const res = !pos ? 2 : even ? 0 : 1;
  return (
    <Wrap>
      <Svg
        h={196}
        label={`x 가 ${x} 이면 ${pos ? `바깥 조건이 참이라 안쪽 조건을 검사하고, 결과는 ${even ? '양의 짝수' : '양의 홀수'}` : '바깥 조건이 거짓이라 안쪽 조건은 검사하지 않고, 결과는 양수 아님'} 이다.`}
      >
        <Note x={20} y={22} text="바깥 조건" anchor="start" strong />
        <Box x={20} y={74} w={110} text="x > 0 ?" kind="hot" />
        <Arrow x1={134} y1={84} x2={206} y2={52} dashed={!pos} />
        <Note x={160} y={56} text="참" />
        <Arrow x1={134} y1={102} x2={206} y2={146} dashed={pos} />
        <Note x={160} y={140} text="거짓" />
        <Note x={210} y={22} text="안쪽 조건" anchor="start" strong />
        <Box x={210} y={32} w={150} text="x % 2 == 0 ?" kind={pos ? 'hot' : 'dim'} />
        <Arrow x1={364} y1={42} x2={406} y2={30} dashed={res !== 0} />
        <Note x={384} y={26} text="참" />
        <Arrow x1={364} y1={60} x2={406} y2={76} dashed={res !== 1} />
        <Note x={380} y={86} text="거짓" />
        <Box x={410} y={8} w={100} text="양의 짝수" kind={res === 0 ? 'value' : 'dim'} />
        <Box x={410} y={60} w={100} text="양의 홀수" kind={res === 1 ? 'value' : 'dim'} />
        <Box x={210} y={130} w={150} text="양수 아님" kind={res === 2 ? 'value' : 'dim'} />
        <Note x={20} y={186} text={pos ? '바깥 조건이 참이어서 안쪽 조건까지 검사했다.' : '바깥 조건이 거짓이어서 안쪽 조건은 검사조차 하지 않았다.'} anchor="start" strong />
      </Svg>
      <Ctrl>
        <Stepper name="x" v={x} set={setX} min={-2} max={6} />
        <span>실선이 지금 지나간 길이다. x 를 0 이하로 내려 보자.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 갈래마다 return 하면 그 아래는 "그 경우가 아님" 이 보장된다. */
function MultiReturn() {
  const [x, setX] = useState(0);
  const which = x < -1 ? 0 : x <= 1 ? 1 : 2;
  const hot = which * 2 + 2;
  return (
    <Wrap>
      <Svg h={206} label={`band(${x}) 는 ${['첫 번째', '두 번째', '세 번째'][which]} return 에서 ${which - 1} 을 돌려주고 끝난다.`}>
        <Code
          x={26}
          y={34}
          hot={hot}
          dim={[3, 4, 5, 6].filter((i) => i > hot)}
          lines={['def band(x):', '    if x < -1:', '        return -1', '    elif x <= 1:', '        return 0', '    else:', '        return 1']}
        />
        <line x1={280} y1={10} x2={280} y2={196} className="fig-sep" />
        <Note x={300} y={22} text="호출" anchor="start" strong />
        <Box x={300} y={32} w={100} text={`band(${x})`} kind="hot" />
        <Arrow x1={404} y1={51} x2={436} y2={51} />
        <g key={x} className="fig-pop">
          <Box x={440} y={32} w={56} text={String(which - 1)} kind="value" />
        </g>
        <Note x={300} y={104} text="return 을 만난 줄에서 함수가 끝난다." anchor="start" />
        <Note x={300} y={124} text="흐린 줄은 보지도 않는다." anchor="start" />
        <Note x={300} y={160} text="점검: 세 갈래가 모두 return 에" anchor="start" strong />
        <Note x={300} y={180} text="닿는가? → 닿는다" anchor="start" strong />
      </Svg>
      <Ctrl>
        <span>호출해 보기:</span>
        {[-2, 0, 5].map((n) => (
          <button key={n} className="btn" disabled={n === x} onClick={() => setX(n)}>
            band({n})
          </button>
        ))}
        <span aria-live="polite">어느 return 에서 끝나는지 보자.</span>
      </Ctrl>
    </Wrap>
  );
}

/** 경계값 테스트: 경계 바로 아래, 경계, 바로 위. */
function Boundary() {
  const [le, setLe] = useState(false);
  const op = le ? '<=' : '<';
  const test = (v: number) => (le ? v <= 3 : v < 3);
  return (
    <Wrap>
      <Svg h={176} label={`조건 x ${op} 3 을 2, 3, 4 로 확인하면 ${[2, 3, 4].map((v) => `${v} 는 ${yesNo(test(v))}`).join(', ')} 이다. 두 조건은 경계값 3 에서만 결과가 다르다.`}>
        <Note x={20} y={22} text={`조건: x ${op} 3`} anchor="start" strong />
        <NumberLine y={56} lo={0} hi={6} marks={[3]} />
        {[2, 3, 4].map((v) => (
          <g key={v}>
            <circle cx={lineX(v, 0, 6)} cy={56} r={6} className={v === 3 ? 'fig-dot hot' : 'fig-dot'} />
            <g key={`${v}${op}`} className={v === 3 ? 'fig-pop' : undefined}>
              <Box x={lineX(v, 0, 6) - 36} y={92} w={72} text={yesNo(test(v))} kind={v === 3 ? 'hot' : test(v) ? 'value' : 'dim'} />
            </g>
          </g>
        ))}
        <Note x={lineX(2, 0, 6)} y={148} text="바로 아래" />
        <Note x={lineX(3, 0, 6)} y={148} text="경계" strong />
        <Note x={lineX(4, 0, 6)} y={148} text="바로 위" />
        <Note x={20} y={170} text="< 와 <= 는 경계값에서만 결과가 달라진다. 그래서 경계를 꼭 넣어 본다." anchor="start" />
      </Svg>
      <Ctrl>
        <span>조건을 바꿔 보기:</span>
        <button className="btn" disabled={!le} onClick={() => setLe(false)}>
          x &lt; 3
        </button>
        <button className="btn" disabled={le} onClick={() => setLe(true)}>
          x &lt;= 3
        </button>
        <span aria-live="polite">2 와 4 의 결과는 그대로이고 3 만 바뀐다.</span>
      </Ctrl>
    </Wrap>
  );
}

export const FIGURES: Record<string, () => JSX.Element> = {
  'expr-statement': ExprStatement,
  binding: Binding,
  division: Division,
  precedence: Precedence,
  'input-output': InputOutput,
  'param-arg': ParamArg,
  frames: Frames,
  'return-value': ReturnValue,
  'print-vs-return': PrintVsReturn,
  indentation: Indentation,
  comparison: Comparison,
  'if-elif': IfElif,
  'nested-if': NestedIf,
  'multi-return': MultiReturn,
  boundary: Boundary,
};
