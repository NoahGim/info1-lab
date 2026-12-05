import { useEffect, useMemo, useState } from 'react';
import type { Scenario, SimDef, Trace } from './core';
import { VizView } from './VizView';

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '');
const isBool = (a: string) => a === 'True' || a === 'False';

function buildTrace(sc: Scenario, values: Record<string, string>): { trace?: Trace; error?: string } {
  try {
    return { trace: sc.build(values) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

function Player({ sc }: { sc: Scenario }) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(sc.fields.map((f) => [f.key, f.def])));
  const [idx, setIdx] = useState(0);
  const [predictOn, setPredictOn] = useState(true);
  const [ask, setAsk] = useState<{ input: string; verdict: boolean | null } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [score, setScore] = useState({ right: 0, asked: 0 });

  const { trace, error } = useMemo(() => buildTrace(sc, values), [sc, values]);
  const steps = trace?.steps ?? [];
  const last = steps.length - 1;
  const step = steps[Math.min(idx, last)];
  const atEnd = idx >= last;

  const reset = () => {
    setIdx(0);
    setAsk(null);
    setPlaying(false);
    setScore({ right: 0, asked: 0 });
  };
  const change = (key: string, v: string) => {
    setValues((old) => ({ ...old, [key]: v }));
    reset(); // 입력 변경은 상태를 처음으로 되돌린다
  };
  const advance = () => {
    setAsk(null);
    setIdx((i) => Math.min(i + 1, last));
  };
  const next = () => {
    if (!trace || atEnd) return;
    if (ask) return;
    const nx = steps[idx + 1];
    if (predictOn && nx.predict) {
      setPlaying(false);
      setAsk({ input: '', verdict: null });
    } else advance();
  };
  const prev = () => {
    setAsk(null);
    setPlaying(false);
    setIdx((i) => Math.max(0, i - 1));
  };
  const answer = (input: string) => {
    const nx = steps[idx + 1];
    if (!nx?.predict) return;
    const ok = norm(input) === norm(nx.predict.a);
    setAsk({ input, verdict: ok });
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), asked: s.asked + 1 }));
  };

  useEffect(() => {
    if (!playing) return;
    if (atEnd || ask) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(next, speed);
    return () => clearTimeout(t);
  });

  const pending = ask ? steps[idx + 1]?.predict : undefined;

  return (
    <div
      className="player"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return;
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft') prev();
      }}
    >
      <p className="muted">{sc.desc}</p>
      {sc.fields.length > 0 && (
        <div className="fields">
          {sc.fields.map((f) => (
            <label key={f.key} className="field">
              <span>{f.label}</span>
              {f.kind === 'select' ? (
                <select value={values[f.key]} onChange={(e) => change(f.key, e.target.value)}>
                  {f.options?.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className={f.kind === 'ints' ? 'wide mono' : 'mono'}
                  value={values[f.key]}
                  onChange={(e) => change(f.key, e.target.value)}
                  inputMode={f.kind === 'ints' ? 'text' : 'decimal'}
                  spellCheck={false}
                />
              )}
            </label>
          ))}
          <span className="muted small">입력을 바꾸면 처음 단계로 돌아갑니다.</span>
        </div>
      )}
      {error && (
        <p className="alert warn" role="alert">
          입력 오류: {error}
        </p>
      )}
      {trace && step && (
        <>
          <div className="player-grid">
            <pre className="code" aria-label="예제 코드">
              {trace.code.map((ln, i) => (
                <div key={i} className={`cl${step.line === i + 1 ? ' cur' : ''}`} aria-current={step.line === i + 1 ? 'step' : undefined}>
                  <span className="ln">{step.line === i + 1 ? '▶' : ' '}{String(i + 1).padStart(2, ' ')}</span>
                  <span>{ln || ' '}</span>
                </div>
              ))}
            </pre>
            <div className="state" aria-live="polite">
              <div className="step-note">
                <span className="badge">
                  단계 {idx + 1} / {steps.length}
                </span>{' '}
                {step.line > 0 && <span className="muted small">현재 줄 {step.line}</span>}
                <p>{step.note}</p>
              </div>
              {step.warn && (
                <p className="alert warn" role="alert">
                  경고: {step.warn}
                </p>
              )}
              {step.vars && step.vars.length > 0 && (
                <table className="tbl mono vars">
                  <thead>
                    <tr>
                      <th>이름</th>
                      <th>값</th>
                    </tr>
                  </thead>
                  <tbody>
                    {step.vars.map(([k, v]) => (
                      <tr key={k}>
                        <td>{k}</td>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {step.viz?.map((z, i) => <VizView key={i} viz={z} />)}
              {step.out !== undefined && (
                <div className="viz">
                  <div className="viz-title">출력</div>
                  <pre className="out">{step.out}</pre>
                </div>
              )}
              {atEnd && trace.result && (
                <p className="alert ok">
                  <strong>최종 결과</strong> {trace.result}
                </p>
              )}
              {atEnd && trace.after && (
                <div className="alert info">
                  <strong>{trace.after.title}</strong>
                  <p>{trace.after.body}</p>
                  {trace.after.code && <pre className="code plain">{trace.after.code}</pre>}
                </div>
              )}
            </div>
          </div>

          {pending && ask && (
            <form
              className="predict"
              onSubmit={(e) => {
                e.preventDefault();
                if (ask.verdict === null) answer(ask.input);
                else advance();
              }}
            >
              <strong>다음 상태 예측</strong> <span>{pending.q}</span>
              {ask.verdict === null ? (
                <div className="row">
                  {isBool(pending.a) ? (
                    <>
                      <button type="button" className="btn" onClick={() => answer('True')}>
                        True
                      </button>
                      <button type="button" className="btn" onClick={() => answer('False')}>
                        False
                      </button>
                    </>
                  ) : (
                    <>
                      <input className="mono" autoFocus value={ask.input} onChange={(e) => setAsk({ input: e.target.value, verdict: null })} aria-label="예측 값" />
                      <button className="btn primary" type="submit">
                        확인
                      </button>
                    </>
                  )}
                  <button type="button" className="btn ghost" onClick={advance}>
                    건너뛰기
                  </button>
                </div>
              ) : (
                <div className="row">
                  <span className={ask.verdict ? 'tag ok' : 'tag bad'}>
                    {ask.verdict ? '예측 일치' : `예측 불일치 — 내 답 ${ask.input || '(빈 값)'}, 실제 ${pending.a}`}
                  </span>
                  <button className="btn primary" type="submit" autoFocus>
                    단계 진행
                  </button>
                </div>
              )}
            </form>
          )}

          <div className="controls">
            <button className="btn" onClick={reset} disabled={idx === 0 && !ask}>
              ⏮ 초기화
            </button>
            <button className="btn" onClick={prev} disabled={idx === 0}>
              ◀ 이전
            </button>
            <button className="btn primary" onClick={next} disabled={atEnd || !!ask}>
              다음 ▶
            </button>
            <button className="btn" onClick={() => setPlaying((p) => !p)} disabled={atEnd || !!ask}>
              {playing ? '⏸ 일시정지' : '⏵ 자동 실행'}
            </button>
            <label className="field inline">
              <span>속도</span>
              <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
                <option value={1600}>느리게</option>
                <option value={1000}>보통</option>
                <option value={450}>빠르게</option>
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={predictOn} onChange={(e) => setPredictOn(e.target.checked)} /> 다음 상태 예측 묻기
            </label>
            {score.asked > 0 && (
              <span className="muted small">
                예측 {score.right} / {score.asked} 일치
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function TracePlayer({ sim }: { sim: SimDef }) {
  const [sid, setSid] = useState(sim.scenarios[0].id);
  const sc = sim.scenarios.find((s) => s.id === sid) ?? sim.scenarios[0];
  return (
    <div>
      {sim.note && <p className="muted small">{sim.note}</p>}
      {sim.scenarios.length > 1 && (
        <div className="tabs" role="tablist" aria-label="예제 선택">
          {sim.scenarios.map((s) => (
            <button key={s.id} role="tab" aria-selected={s.id === sc.id} className={`tab${s.id === sc.id ? ' on' : ''}`} onClick={() => setSid(s.id)}>
              {s.title}
            </button>
          ))}
        </div>
      )}
      <Player key={`${sim.id}/${sc.id}`} sc={sc} />
    </div>
  );
}
