import { useEffect, useState } from 'react';
import { CodeEditor, GradeView, ProblemStatement, ReviewPanel, SolutionView } from '../components';
import { exams, functionName, getExam, getProblem, type Exam } from '../lib/content';
import { activeSession, createSession, formatClock, isExpired, remainingMs, sessionScore, submitSession } from '../lib/exam';
import { addDays, kstDate, updateProgress, useProgress, type ExamSession } from '../lib/progress';
import { grade, pyErrorMessage, type GradeResult } from '../lib/py';
import { go } from '../lib/router';
import { findReview, useReviews } from '../lib/review';
import { ItemReviewView, ReviewSummary } from './ExamReview';

export function ExamList() {
  const p = useProgress();
  const active = activeSession(p);
  const reviews = useReviews();
  return (
    <div>
      <h1>모의고사</h1>
      <p className="muted">
        세 세트 모두 문제은행의 문항으로 구성한 자체 제작 시험입니다. 실제 PT 의 시간·문항 수·배점·합격선은 확인되지 않았으며, 90분·100점은 연습용 자체 설정입니다(설정에서 시간 변경 가능).
      </p>
      <div className="grid cards">
        {exams.map((e) => {
          const sessions = p.examSessions.filter((s) => s.examId === e.id && s.submittedAt !== null);
          return (
            <div key={e.id} className="card">
              <div className="muted small">
                {e.id} · {p.settings.examMinutes ?? e.minutes}분 · {e.items.length}문항 · 100점
              </div>
              <h3>{e.title}</h3>
              <div className="row wrap">
                <a className="btn primary" href={`#/exam/${e.id}`}>
                  {active?.examId === e.id ? '이어서 응시' : '화면으로 응시'}
                </a>
                <a className="btn" href={`#/print/exam/${e.id}`}>
                  문제지 인쇄
                </a>
              </div>
              {sessions.length > 0 && (
                <ul className="small">
                  {sessions.map((s) => {
                    const sc = sessionScore(p, s);
                    return (
                      <li key={s.id}>
                        <a href={`#/exam/${e.id}/${s.id}`}>
                          {kstDate(s.submittedAt!)} 응시 — {sc.graded === sc.total ? `${sc.score}점` : `채점 ${sc.graded}/${sc.total}문항`}
                        </a>{' '}
                        {findReview(reviews, e.id, s.submittedAt) && <span className="tag ok">리뷰 있음</span>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ExamPage({ examId, sessionId }: { examId: string; sessionId?: string }) {
  const p = useProgress();
  const exam = getExam(examId);
  if (!exam) return <p className="alert warn">시험 {examId} 를 찾을 수 없습니다.</p>;
  const active = activeSession(p);
  if (sessionId) {
    const s = p.examSessions.find((x) => x.id === sessionId);
    if (s && s.submittedAt !== null) return <ExamResult exam={exam} session={s} />;
  }
  if (active && active.examId === exam.id) return <ExamRun key={active.id} exam={exam} session={active} />;
  if (active)
    return (
      <p className="alert warn">
        다른 시험({active.examId})이 진행 중입니다. <a href={`#/exam/${active.examId}`}>그 시험으로 이동</a>
      </p>
    );
  return <ExamIntro exam={exam} />;
}

function ExamIntro({ exam }: { exam: Exam }) {
  const p = useProgress();
  const minutes = p.settings.examMinutes ?? exam.minutes;
  const start = () =>
    updateProgress((d) => {
      d.examSessions.push(createSession(exam, minutes, Date.now()));
    });
  return (
    <div>
      <h1>
        {exam.title} <span className="muted small">{exam.id}</span>
      </h1>
      <div className="card">
        <ul>
          <li>
            {exam.items.length}문항 · 100점 · 제한 시간 {minutes}분 (자체 설정, <a href="#/settings">설정</a>에서 변경)
          </li>
          <li>시험 중에는 힌트 · 실행 · 해설을 사용할 수 없고, 수업·문제 화면이 잠깁니다.</li>
          <li>답안은 자동 저장되며, 새로고침해도 남은 시간과 답안이 유지됩니다. 시간이 끝나면 자동 제출됩니다.</li>
          <li>제출 후 문항별 해설과 채점(실행 채점 + 부분점수)을 진행합니다.</li>
          <li>로컬 앱이므로 실제 시험 수준의 보안을 보장하지 않습니다. 스스로 조건을 지키는 연습입니다.</li>
        </ul>
        <div className="row wrap">
          <button className="btn primary" onClick={start}>
            시험 시작 ({minutes}분)
          </button>
          <a className="btn" href={`#/print/exam/${exam.id}`}>
            종이로 풀기 (문제지 인쇄)
          </a>
        </div>
      </div>
    </div>
  );
}

function ExamRun({ exam, session }: { exam: Exam; session: ExamSession }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (isExpired(session, now)) finish(now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, exam, now]);
  // 제출(또는 시간 만료) 후 결과 화면으로 이동한다.
  const finish = (at: number) => {
    submitSession(session.id, exam, at);
    go(`/exam/${exam.id}/${session.id}`);
  };

  const left = remainingMs(session, now);
  const cur = Math.min(session.current, exam.items.length - 1);
  const item = exam.items[cur];
  const q = getProblem(item.problem_id)!;
  const patch = (fn: (s: ExamSession) => void) =>
    updateProgress((d) => {
      const s = d.examSessions.find((x) => x.id === session.id);
      if (s && s.submittedAt === null) fn(s);
    });
  const blank = (pid: string) => (session.answers[pid] ?? '').trim() === (getProblem(pid)?.signature ?? '').trim();
  const submit = () => {
    const empty = exam.items.filter((i) => blank(i.problem_id)).length;
    if (window.confirm(`최종 제출할까요? 제출 후에는 답안을 고칠 수 없습니다.${empty ? ` (작성하지 않은 문항 ${empty}개)` : ''}`)) finish(Date.now());
  };

  return (
    <div className="exam">
      <div className="exam-bar">
        <strong>{exam.title}</strong>
        <span className={`timer${left < 5 * 60_000 ? ' low' : ''}`} role="timer" aria-label="남은 시간">
          남은 시간 {formatClock(left)}
        </span>
        <button className="btn primary" onClick={submit}>
          최종 제출
        </button>
      </div>
      <nav className="qnav" aria-label="문항 목록">
        {exam.items.map((it, i) => (
          <button key={it.problem_id} className={`qbtn${i === cur ? ' on' : ''}`} aria-current={i === cur} onClick={() => patch((s) => (s.current = i))}>
            {i + 1}번 · {it.points}점
            <span className="small">
              {blank(it.problem_id) ? ' 미작성' : ' 작성함'}
              {session.flags[it.problem_id] ? ' · ⚑ 다시 볼 것' : ''}
            </span>
          </button>
        ))}
      </nav>
      <div className="paper">
        <h2>
          {cur + 1}번 <span className="muted small">({item.points}점)</span>
        </h2>
        <ProblemStatement p={q} points={item.points} />
        <CodeEditor label={`${cur + 1}번 답안`} rows={16} value={session.answers[q.id] ?? ''} onChange={(v) => patch((s) => (s.answers[q.id] = v))} />
        <div className="row wrap between">
          <label className="check">
            <input type="checkbox" checked={!!session.flags[q.id]} onChange={(e) => patch((s) => (s.flags[q.id] = e.target.checked))} /> 다시 볼 문항으로 표시
          </label>
          <span className="row">
            <button className="btn" disabled={cur === 0} onClick={() => patch((s) => (s.current = cur - 1))}>
              ← 이전 문항
            </button>
            <button className="btn" disabled={cur === exam.items.length - 1} onClick={() => patch((s) => (s.current = cur + 1))}>
              다음 문항 →
            </button>
          </span>
        </div>
        <p className="muted small">자동 저장됨 · 시험 중에는 실행 · 힌트 · 해설이 제공되지 않습니다.</p>
      </div>
    </div>
  );
}

function ExamResult({ exam, session }: { exam: Exam; session: ExamSession }) {
  const p = useProgress();
  const [results, setResults] = useState<Record<string, GradeResult>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const sc = sessionScore(p, session);
  const review = findReview(useReviews(), exam.id, session.submittedAt);

  const autoGrade = async () => {
    setBusy(true);
    setErr(null);
    try {
      for (const item of exam.items) {
        const q = getProblem(item.problem_id)!;
        const aid = session.attemptIds[q.id];
        const answer = p.attempts.find((a) => a.id === aid)?.answer ?? '';
        const r = await grade(q.id, functionName(q), answer, 'all');
        setResults((old) => ({ ...old, [q.id]: r }));
        updateProgress((d) => {
          const a = d.attempts.find((x) => x.id === aid);
          if (!a) return;
          const passed = r.compileError ? 0 : r.passed;
          a.auto = { passed, total: q.tests.length };
          const ok = passed === q.tests.length;
          a.independent = ok;
          // 통과 → 만점, 미작성 → 0점, 그 외에는 부분점수를 직접 채점하도록 비워 둔다.
          if (a.score === null) a.score = ok ? a.maxScore : a.answer.trim() === q.signature.trim() ? 0 : null;
          if (ok) delete d.retry[q.id];
          else d.retry[q.id] = addDays(kstDate(), 2);
        });
      }
    } catch (e) {
      setErr(pyErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h1>{exam.title} — 결과</h1>
      <p className="muted small">
        {kstDate(session.submittedAt!)} 제출 · 제한 {session.minutes}분 · 사용 {Math.round((session.submittedAt! - session.startedAt) / 60_000)}분
      </p>
      <div className="card">
        <div className="big">
          {sc.score}{' '}
          <span className="unit">
            / 100점 (채점 완료 {sc.graded}/{sc.total}문항)
          </span>
        </div>
        <p className="muted small">전체 테스트를 통과한 문항은 만점으로 채워지고, 나머지는 문항별 “부분점수” 에서 직접 채점합니다. 이 점수는 자체 기준이며 PT 합격 여부와 무관합니다.</p>
        <div className="row wrap">
          <button className="btn primary" onClick={autoGrade} disabled={busy}>
            {busy ? '실행 채점 중…' : '전체 문항 실행 채점 (Python · 네트워크 필요)'}
          </button>
          <a className="btn" href={`#/print/exam/${exam.id}/key`}>
            해설지 인쇄
          </a>
        </div>
        {err && (
          <p className="alert warn" role="alert">
            {err} 실행 없이 채점하려면 문항별 해설의 테스트 표와 비교해 부분점수를 입력하세요.
          </p>
        )}
      </div>
      {review && <ReviewSummary review={review} />}
      {exam.items.map((item, i) => {
        const q = getProblem(item.problem_id)!;
        const a = p.attempts.find((x) => x.id === session.attemptIds[q.id]);
        return (
          <section key={q.id} className="card">
            <h2>
              {i + 1}번 <span className="muted small">({item.points}점)</span>{' '}
              {a?.auto && (
                <span className={a.auto.passed === a.auto.total ? 'tag ok' : 'tag bad'}>
                  테스트 {a.auto.passed}/{a.auto.total}
                </span>
              )}{' '}
              {a && a.score !== null && <span className="tag">{a.score}점</span>}
            </h2>
            <ProblemStatement p={q} points={item.points} />
            <h3>내 답안</h3>
            <pre className="code plain">{a?.answer || '(미작성)'}</pre>
            {results[q.id] && <GradeView result={results[q.id]} />}
            {review?.items[q.id] && <ItemReviewView review={review.items[q.id]} />}
            <details>
              <summary>해설 · 부분점수 채점</summary>
              <SolutionView p={q} />
              {a && <ReviewPanel attempt={a} />}
            </details>
          </section>
        );
      })}
    </div>
  );
}
