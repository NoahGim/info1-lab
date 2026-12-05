// trace 플레이어 외의 조작형 패널: 로봇 직접 조작, 조합 격자.
import { useMemo, useState } from 'react';
import { enumeratePairs, enumerateTriples, pairsByFormula, type PairMode } from './combos';
import { RobotError, frontIsClear, makeWorld, move, onBeeper, pickBeeper, turnLeft, type World } from './robotWorld';
import { RobotGrid } from './VizView';

const MANUAL_START = (): World => makeWorld({ walls: ['3,0', '4,2', '1,3'], beepers: { '2,0': 1, '2,3': 2, '0,4': 1 } });

export function RobotManual() {
  const [world, setWorld] = useState<World>(MANUAL_START);
  const [log, setLog] = useState<string[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const run = (call: string, fn: (w: World) => World) => {
    try {
      setWorld(fn(world));
      setLog((l) => [...l, call]);
      setErr(null);
    } catch (e) {
      if (e instanceof RobotError) setErr(e.message);
      else throw e;
    }
  };
  return (
    <div className="card">
      <h3>직접 조작</h3>
      <p className="muted small">명령을 한 줄씩 실행하며 상태(위치·방향·beeper)가 어떻게 바뀌는지 확인한다. 불법 동작은 실행되지 않고 오류를 표시한다.</p>
      <div className="player-grid">
        <RobotGrid world={world} />
        <div>
          <div className="row wrap">
            <button className="btn" onClick={() => run('move()', move)}>move()</button>
            <button className="btn" onClick={() => run('turn_left()', turnLeft)}>turn_left()</button>
            <button className="btn" onClick={() => run('pick_beeper()', pickBeeper)}>pick_beeper()</button>
            <button
              className="btn ghost"
              onClick={() => {
                setWorld(MANUAL_START());
                setLog([]);
                setErr(null);
              }}
            >
              초기화
            </button>
          </div>
          <table className="tbl mono vars">
            <tbody>
              <tr>
                <td>front_is_clear()</td>
                <td>{frontIsClear(world) ? 'True' : 'False'}</td>
              </tr>
              <tr>
                <td>on_beeper()</td>
                <td>{onBeeper(world) ? 'True' : 'False'}</td>
              </tr>
            </tbody>
          </table>
          {err && (
            <p className="alert warn" role="alert">
              오류: {err}
            </p>
          )}
          <div className="viz-title">실행한 명령 ({log.length})</div>
          <pre className="code plain log">{log.length ? log.join('\n') : '(없음)'}</pre>
        </div>
      </div>
    </div>
  );
}

const clampInt = (s: string, lo: number, hi: number, d: number) => {
  const n = Number(s);
  return Number.isInteger(n) && s.trim() !== '' ? Math.min(hi, Math.max(lo, n)) : d;
};

export function Combinations() {
  const [nS, setN] = useState('7');
  const [sS, setS] = useState('8');
  const [mode, setMode] = useState<PairMode>('lt');
  const [k, setK] = useState<number | null>(null);
  const [guess, setGuess] = useState('');
  const [revealed, setRevealed] = useState(false);
  const n = clampInt(nS, 1, 9, 7);
  const s = clampInt(sS, -99, 99, 8);
  const res = useMemo(() => enumeratePairs(n, s, mode), [n, s, mode]);
  const direct = useMemo(() => pairsByFormula(n, s), [n, s]);
  const triples = useMemo(() => enumerateTriples(n, s), [n, s]);
  const shown = k ?? res.cells.length;
  const visible = res.cells.slice(0, shown);
  const hitsSoFar = visible.filter((c) => c.hit).length;
  const checkedSoFar = visible.filter((c) => c.candidate).length;
  const reset = () => {
    setK(null);
    setGuess('');
    setRevealed(false);
  };
  const full = revealed && shown === res.cells.length;

  return (
    <div>
      <p className="muted">
        정의: 1 ≤ a, b ≤ n 에서 a + b = s 인 쌍의 수. “순서쌍 (a ≠ b)” 과 “순서 없는 쌍 (a &lt; b)” 은 서로 다른 문제다 — 같은 쌍을 두 번 세지 않으려면 탐색 범위 자체를 a &lt; b 로 줄인다.
      </p>
      <div className="fields">
        <label className="field">
          <span>n (1~9)</span>
          <input className="mono" value={nS} onChange={(e) => { setN(e.target.value); reset(); }} inputMode="numeric" />
        </label>
        <label className="field">
          <span>s</span>
          <input className="mono" value={sS} onChange={(e) => { setS(e.target.value); reset(); }} inputMode="numeric" />
        </label>
        <label className="field">
          <span>조건</span>
          <select value={mode} onChange={(e) => { setMode(e.target.value as PairMode); reset(); }}>
            <option value="lt">a &lt; b (순서 없는 쌍)</option>
            <option value="neq">a != b (순서쌍)</option>
          </select>
        </label>
      </div>

      {!revealed ? (
        <form
          className="predict"
          onSubmit={(e) => {
            e.preventDefault();
            setRevealed(true);
          }}
        >
          <strong>먼저 예측</strong> <span>조건을 만족하는 쌍은 몇 개인가?</span>
          <div className="row">
            <input className="mono" value={guess} onChange={(e) => setGuess(e.target.value)} aria-label="예측한 쌍의 수" inputMode="numeric" />
            <button className="btn primary" type="submit">확인하고 격자 보기</button>
          </div>
        </form>
      ) : (
        <>
          {guess.trim() !== '' && (
            <p>
              <span className={Number(guess) === res.hits.length ? 'tag ok' : 'tag bad'}>
                {Number(guess) === res.hits.length ? '예측 일치' : `예측 불일치 — 내 답 ${guess}, 실제 ${res.hits.length}`}
              </span>
            </p>
          )}
          <div className="player-grid">
            <div>
              <div className="viz-title">탐색 격자 (행 a, 열 b)</div>
              <div className="cgrid" style={{ gridTemplateColumns: `repeat(${n + 1}, 2.3rem)` }} role="grid" aria-label="a, b 탐색 격자">
                <span className="chead">a\b</span>
                {Array.from({ length: n }, (_, i) => (
                  <span key={i} className="chead">{i + 1}</span>
                ))}
                {Array.from({ length: n }, (_, ai) => [
                  <span key={`h${ai}`} className="chead">{ai + 1}</span>,
                  ...Array.from({ length: n }, (_, bi) => {
                    const idx = ai * n + bi;
                    const c = res.cells[idx];
                    const seen = idx < shown;
                    const cls = !seen ? 'todo' : c.hit ? 'hit' : c.candidate ? 'cand' : 'skip';
                    const text = !seen ? '·' : c.hit ? '✓' : c.candidate ? String(c.a + c.b) : '×';
                    return (
                      <span key={idx} className={`ccell ${cls}`} title={`a=${c.a}, b=${c.b}, a+b=${c.a + c.b}`}>
                        {text}
                      </span>
                    );
                  }),
                ])}
              </div>
              <p className="muted small">✓ 조건 만족 · 숫자 = 검사한 후보의 a+b · × = 탐색 범위 밖(검사하지 않음)</p>
              <label className="field block">
                <span>
                  탐색 진행 (a 바깥 반복, b 안쪽 반복): {shown} / {res.cells.length} 칸
                </span>
                <input type="range" min={0} max={res.cells.length} value={shown} onChange={(e) => setK(Number(e.target.value))} />
              </label>
            </div>
            <div>
              <table className="tbl mono vars">
                <tbody>
                  <tr>
                    <td>지금까지 검사한 후보</td>
                    <td>{checkedSoFar}</td>
                  </tr>
                  <tr>
                    <td>지금까지 count</td>
                    <td>{hitsSoFar}</td>
                  </tr>
                  {full && (
                    <>
                      <tr>
                        <td>전체 후보 수</td>
                        <td>{res.candidates}</td>
                      </tr>
                      <tr>
                        <td>만족하는 쌍</td>
                        <td>{res.hits.map(([a, b]) => `(${a},${b})`).join(' ') || '없음'}</td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
              {full && (
                <p className="alert ok">
                  <strong>최종 결과</strong> {res.hits.length}개 (후보 {res.candidates}개 검사)
                </p>
              )}
              <details>
                <summary>최적화: b = s − a 로 안쪽 반복 없애기</summary>
                <p className="muted small">a 가 정해지면 a + b = s 를 만족하는 b 는 s − a 하나뿐이다. b 를 탐색하지 않고 계산한 뒤 a &lt; b ≤ n 만 확인한다. 검사 횟수 {n * n} → {n}.</p>
                <table className="tbl mono">
                  <thead>
                    <tr>
                      <th>a</th>
                      <th>b = s − a</th>
                      <th>a &lt; b ≤ n</th>
                    </tr>
                  </thead>
                  <tbody>
                    {direct.rows.map((r) => (
                      <tr key={r.a} className={r.ok ? 'hl' : ''}>
                        <td>{r.a}</td>
                        <td>{r.b}</td>
                        <td>{r.ok ? 'True' : `False (${r.reason})`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="small">a &lt; b 인 쌍: {direct.count}개</p>
              </details>
              <details>
                <summary>확장: 삼중항 a &lt; b &lt; c, a + b + c = s</summary>
                <p className="muted small">반복을 한 겹 더 쌓는다. 안쪽 범위를 앞 변수 + 1 에서 시작하면 순서만 다른 중복이 생기지 않는다.</p>
                <p className="mono small">
                  후보 {triples.candidates}개 중 {triples.triples.length}개: {triples.triples.map((t) => `(${t.join(',')})`).join(' ') || '없음'}
                </p>
              </details>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
