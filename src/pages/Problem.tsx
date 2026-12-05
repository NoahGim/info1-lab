import { useState } from 'react';
import { CodeEditor, GradeView, ProblemStatement, ReviewPanel, SolutionView, StatusBadge } from '../components';
import { functionName, getChapter, getProblem, type Problem } from '../lib/content';
import { addDays, attemptCorrect, attemptJudged, kstDate, newId, problemStatus, updateProgress, useProgress, type AutoResult, type Draft } from '../lib/progress';
import { PY_STATUS_LABEL, cancelRun, grade, pyErrorMessage, usePyStatus, type GradeResult } from '../lib/py';

const HINT_LABEL = ['정의', '상태', '의사코드'];
const RETRY_DAYS = 2;

const freshDraft = (q: Problem): Draft => ({ code: q.signature + '\n    ', plan: '', hints: 0, solutionViewed: false, startedAt: Date.now(), mode: 'practice' });

export function ProblemPage({ id }: { id: string }) {
  const q = getProblem(id);
  if (!q) return <p className="alert warn">문제 {id} 를 찾을 수 없습니다.</p>;
  return <ProblemInner key={id} q={q} />;
}

function ProblemInner({ q }: { q: Problem }) {
  const p = useProgress();
  const py = usePyStatus();
  const draft = p.drafts[q.id] ?? freshDraft(q);
  const [result, setResult] = useState<{ scope: 'examples' | 'all'; r: GradeResult } | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const attempt = submittedId ? p.attempts.find((a) => a.id === submittedId) : undefined;
  const history = p.attempts.filter((a) => a.problemId === q.id);
  const ch = getChapter(q.chapter);
  const fname = functionName(q);

  const setDraft = (patch: Partial<Draft>) =>
    updateProgress((d) => {
      d.drafts[q.id] = { ...(d.drafts[q.id] ?? freshDraft(q)), ...patch };
    });

  const record = (auto: AutoResult | null) => {
    const aid = newId();
    updateProgress((d) => {
      const dr = d.drafts[q.id] ?? draft;
      const correct = auto !== null && auto.total > 0 && auto.passed === auto.total;
      const independent = correct && dr.hints === 0 && !dr.solutionViewed;
      d.attempts.push({
        id: aid,
        problemId: q.id,
        mode: dr.mode,
        answer: dr.code,
        plan: dr.plan,
        startedAt: dr.startedAt,
        submittedAt: Date.now(),
        hintsUsed: dr.hints,
        solutionViewed: dr.solutionViewed,
        auto,
        selfCorrect: null,
        score: null,
        maxScore: 10,
        errorTags: [],
        independent,
      });
      if (independent) delete d.retry[q.id];
      else d.retry[q.id] = addDays(kstDate(), RETRY_DAYS);
    });
    setSubmittedId(aid);
  };

  const run = async (scope: 'examples' | 'all') => {
    setBusy(true);
    setRunError(null);
    try {
      const r = await grade(q.id, fname, draft.code, scope);
      setResult({ scope, r });
      if (scope === 'all') record({ passed: r.compileError ? 0 : r.passed, total: q.tests.length });
    } catch (e) {
      setRunError(pyErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const selfJudge = (ok: boolean) =>
    updateProgress((d) => {
      const a = d.attempts.find((x) => x.id === submittedId);
      if (!a) return;
      a.selfCorrect = ok;
      a.independent = ok && a.hintsUsed === 0 && !a.solutionViewed;
      if (a.independent) delete d.retry[q.id];
      else d.retry[q.id] = addDays(kstDate(), RETRY_DAYS);
    });

  const retry = () => {
    updateProgress((d) => {
      d.drafts[q.id] = freshDraft(q);
    });
    setSubmittedId(null);
    setResult(null);
    setRunError(null);
  };

  const openSolution = () => {
    if (window.confirm('제출 전에 해설을 열면 이번 시도는 “도움 사용” 으로 기록되고 독립 해결로 인정되지 않습니다. 열까요?')) setDraft({ solutionViewed: true });
  };

  return (
    <article>
      <p className="muted small">
        <a href={`#/lesson/${q.chapter}`}>
          {q.chapter} {ch?.title}
        </a>{' '}
        · 자체 제작 연습 문제 (학교 기출 아님)
      </p>
      <h1>
        {q.id} <StatusBadge status={problemStatus(p, q.id)} />
      </h1>
      <ProblemStatement p={q} />

      {!attempt && (
        <>
          <section className="card">
            <h3>힌트 (3단계)</h3>
            <p className="muted small">힌트를 열면 이번 시도는 독립 해결로 인정되지 않습니다. 먼저 5분은 혼자 생각하세요.</p>
            <ol className="hints">
              {q.hints.map((h, i) =>
                i < draft.hints ? (
                  <li key={i}>
                    <strong>{HINT_LABEL[i]}</strong> {h}
                  </li>
                ) : i === draft.hints ? (
                  <li key={i}>
                    <button className="btn" onClick={() => setDraft({ hints: i + 1 })}>
                      힌트 {i + 1} 열기 ({HINT_LABEL[i]})
                    </button>
                  </li>
                ) : null,
              )}
            </ol>
          </section>

          <section>
            <h3>풀이 계획</h3>
            <textarea
              className="editor"
              rows={3}
              aria-label="풀이 계획"
              placeholder="수학적 정의를 기호로 다시 쓰고, 필요한 변수와 각 변수의 의미를 적는다."
              value={draft.plan}
              onChange={(e) => setDraft({ plan: e.target.value })}
            />
          </section>

          <section>
            <div className="tabs" role="tablist" aria-label="풀이 방식">
              <button role="tab" aria-selected={draft.mode === 'practice'} className={`tab${draft.mode === 'practice' ? ' on' : ''}`} onClick={() => setDraft({ mode: 'practice' })}>
                코드 입력
              </button>
              <button role="tab" aria-selected={draft.mode === 'paper'} className={`tab${draft.mode === 'paper' ? ' on' : ''}`} onClick={() => setDraft({ mode: 'paper' })}>
                종이 손코딩
              </button>
            </div>
            {draft.mode === 'paper' && (
              <div className="alert info">
                <ol>
                  <li>
                    <a href={`#/print/problem/${q.id}`}>문제지를 인쇄</a>하거나 빈 종이를 준비한다.
                  </li>
                  <li>실행 없이 종이에 함수를 완성하고, 예시 입력으로 dry run 한다.</li>
                  <li>종이에 쓴 그대로(오타 포함) 아래에 입력해 제출한다. 입력하면서 고치지 않는다.</li>
                </ol>
              </div>
            )}
            <CodeEditor label="답안 코드" value={draft.code} onChange={(code) => setDraft({ code })} />
            <p className="muted small">Tab = 공백 4칸. 답안은 자동 저장됩니다.</p>
            <div className="row wrap">
              {draft.mode === 'practice' && (
                <button className="btn" disabled={busy} onClick={() => run('examples')}>
                  예시만 실행
                </button>
              )}
              <button className="btn primary" disabled={busy} onClick={() => run('all')}>
                제출 (전체 테스트 실행)
              </button>
              <button className="btn" disabled={busy} onClick={() => record(null)}>
                실행 없이 제출 (자가 채점)
              </button>
              {busy && (
                <button className="btn ghost" onClick={cancelRun}>
                  실행 취소
                </button>
              )}
            </div>
            <p className="muted small" aria-live="polite">
              {PY_STATUS_LABEL[py.status]}
              {py.status === 'unavailable' && py.detail ? ` — ${py.detail}` : ''}
            </p>
            {runError && (
              <p className="alert warn" role="alert">
                {runError}
                {py.status === 'unavailable' && ' 네트워크 없이 진행하려면 “실행 없이 제출 (자가 채점)” 을 사용하세요.'}
              </p>
            )}
            {result && result.scope === 'examples' && (
              <div className="card">
                <h3>예시 실행 결과 (제출 아님)</h3>
                <GradeView result={result.r} />
              </div>
            )}
          </section>

          <section>
            {draft.solutionViewed ? (
              <SolutionView p={q} />
            ) : (
              <button className="btn ghost" onClick={openSolution}>
                제출 전에 해설 열기 (도움 사용으로 기록)
              </button>
            )}
          </section>
        </>
      )}

      {attempt && (
        <>
          <section className="card">
            <h3>제출한 답안</h3>
            <pre className="code plain">{attempt.answer}</pre>
            <p className="muted small">
              힌트 {attempt.hintsUsed}개 사용 · 제출 전 해설 {attempt.solutionViewed ? '열람함' : '열람 안 함'} · 방식 {attempt.mode === 'paper' ? '종이 손코딩' : '코드 입력'}
            </p>
            {attempt.auto && result?.scope === 'all' && <GradeView result={result.r} />}
            {!attempt.auto && (
              <div className="alert info">
                <strong>자가 채점</strong>
                <p>Python 으로 실행하지 않았습니다. 아래 해설의 테스트 표에 있는 각 호출을 자기 답안으로 dry run 해서 기대 반환값과 비교하세요.</p>
                <div className="row wrap">
                  <span>내 답안이 모든 테스트에서 기대값을 반환하는가?</span>
                  <button className={`btn${attempt.selfCorrect === true ? ' primary' : ''}`} onClick={() => selfJudge(true)}>
                    예
                  </button>
                  <button className={`btn${attempt.selfCorrect === false ? ' primary' : ''}`} onClick={() => selfJudge(false)}>
                    아니오
                  </button>
                </div>
              </div>
            )}
            <p>
              {attemptJudged(attempt) ? (
                attempt.independent ? (
                  <span className="tag ok">독립 해결로 기록됨</span>
                ) : attemptCorrect(attempt) ? (
                  <span className="tag">정답 (도움 사용) — {p.retry[q.id]} 에 도움 없이 재도전</span>
                ) : (
                  <span className="tag bad">미해결 — {p.retry[q.id]} 에 재도전</span>
                )
              ) : (
                <span className="tag">판정 대기</span>
              )}
            </p>
          </section>
          <ReviewPanel attempt={attempt} />
          <SolutionView p={q} />
          <div className="row wrap">
            <button className="btn primary" onClick={retry}>
              빈 답안으로 다시 풀기
            </button>
            <a className="btn" href="#/review">
              오답노트
            </a>
            <a className="btn" href={`#/lesson/${q.chapter}`}>
              챕터로 돌아가기
            </a>
          </div>
        </>
      )}

      {p.settings.teacherMode && !attempt && !draft.solutionViewed && (
        <details className="card">
          <summary>교사 모드: 정답 · 테스트 보기 (학생 기록에 영향 없음)</summary>
          <SolutionView p={q} />
        </details>
      )}

      {history.length > 0 && (
        <details>
          <summary>이전 제출 {history.length}회</summary>
          <ul>
            {[...history].reverse().map((a) => (
              <li key={a.id}>
                {kstDate(a.submittedAt)} · {a.mode === 'exam' ? '모의고사' : a.mode === 'paper' ? '종이' : '연습'} ·{' '}
                {!attemptJudged(a) ? '판정 없음' : attemptCorrect(a) ? '정답' : '오답'}
                {a.auto ? ` (테스트 ${a.auto.passed}/${a.auto.total})` : ' (자가 채점)'} · 힌트 {a.hintsUsed}
                {a.independent ? ' · 독립 해결' : ''}
                <details>
                  <summary className="small">답안 보기</summary>
                  <pre className="code plain">{a.answer}</pre>
                </details>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
