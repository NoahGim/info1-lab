// PrintRenderer: A4 문제지와 해설지를 분리해서 출력한다. 문제지에는 풀이·힌트·숨은 테스트가 들어가지 않는다.
import { TestTable } from '../components';
import { DIFFICULTY_LABEL, callText, expectedText, getChapter, getExam, getProblem, type Problem } from '../lib/content';
import { useProgress } from '../lib/progress';

export interface PrintItem {
  p: Problem;
  points?: number;
}

export function resolvePrint(kind: string, id: string): { title: string; minutes?: number; items: PrintItem[] } | null {
  if (kind === 'exam') {
    const e = getExam(id);
    if (!e) return null;
    return { title: `${e.title} (${e.id})`, minutes: e.minutes, items: e.items.map((i) => ({ p: getProblem(i.problem_id)!, points: i.points })) };
  }
  if (kind === 'chapter') {
    const c = getChapter(id);
    if (!c) return null;
    return { title: `${c.id} ${c.title} 연습 문제`, items: c.problem_ids.map((pid) => ({ p: getProblem(pid)! })) };
  }
  if (kind === 'problem') {
    const p = getProblem(id);
    return p ? { title: `연습 문제 ${p.id}`, items: [{ p }] } : null;
  }
  return null;
}

export function PrintSheet({ title, minutes, items, answerKey }: { title: string; minutes?: number; items: PrintItem[]; answerKey: boolean }) {
  const total = items.reduce((s, i) => s + (i.points ?? 0), 0);
  return (
    <div className="sheet">
      <header className="sheet-head">
        <div className="small">비공식 자체 제작 연습 자료 · 학교 기출 및 공식 시험이 아님</div>
        <h1>
          {title} {answerKey ? '— 해설지' : '— 문제지'}
        </h1>
        {!answerKey && (
          <div className="sheet-meta">
            <span>이름: ________________</span>
            <span>날짜: ________________</span>
            {minutes !== undefined && <span>제한 시간: {minutes}분 (자체 설정)</span>}
            {total > 0 && <span>총점: {total}점</span>}
          </div>
        )}
        {!answerKey && <p className="small">컴퓨터와 참고 자료 없이 손으로 작성한다. 각 문항의 함수 시그니처를 그대로 사용하고, 들여쓰기를 분명하게 표시한다.</p>}
      </header>
      {items.map(({ p, points }, i) => (
        <section key={p.id} className="sheet-item">
          <h2>
            {i + 1}. <span className="small">[{p.id} · {DIFFICULTY_LABEL[p.difficulty]}{points !== undefined ? ` · ${points}점` : ''}]</span>
          </h2>
          <p className="prompt">{p.prompt}</p>
          <p>
            <strong>시그니처</strong> <code>{p.signature}</code>
          </p>
          <p>
            <strong>입력 조건 · 제한</strong> {p.constraints}
          </p>
          <p className="mono">
            <strong>예시</strong>{' '}
            {p.examples.map((e) => `${callText(p, e)} → ${expectedText(p, e)}`).join('   ')}
          </p>
          {answerKey ? (
            <>
              <pre className="code plain">{p.solution}</pre>
              <p>
                <strong>핵심</strong> {p.rationale}
              </p>
              <TestTable p={p} />
              <p className="small">부분점수 제안(자체 기준): 입출력 계약·초기화 20% / 핵심 알고리즘 45% / 조건·경계·반환 25% / 문법·명료성 10%. 같은 값을 반환하는 다른 풀이도 정답.</p>
            </>
          ) : (
            <div className="answer-box" aria-label="답안 작성 공간" />
          )}
        </section>
      ))}
    </div>
  );
}

export function PrintPage({ kind, id, answerKey }: { kind: string; id: string; answerKey: boolean }) {
  const p = useProgress();
  const doc = resolvePrint(kind, id);
  if (!doc) return <p className="alert warn">인쇄할 대상을 찾을 수 없습니다.</p>;
  const submitted = kind === 'exam' && p.examSessions.some((s) => s.examId === id && s.submittedAt !== null);
  const allowKey = p.settings.teacherMode || submitted;
  const base = `#/print/${kind}/${id}`;
  return (
    <div>
      <div className="no-print card">
        <div className="row wrap">
          <button className="btn primary" onClick={() => window.print()}>
            인쇄 (A4)
          </button>
          {answerKey ? (
            <a className="btn" href={base}>
              문제지 보기
            </a>
          ) : (
            <a className="btn" href={`${base}/key`}>
              해설지 보기
            </a>
          )}
          <a className="btn ghost" href={kind === 'exam' ? '#/exams' : kind === 'chapter' ? `#/lesson/${id}` : `#/problem/${id}`}>
            돌아가기
          </a>
        </div>
        <p className="muted small">문제지와 해설지는 따로 인쇄됩니다. 문제지에는 힌트·풀이·추가 테스트가 포함되지 않습니다.</p>
      </div>
      {answerKey && !allowKey ? (
        <p className="alert warn no-print">해설지는 교사 모드(설정)에서, 또는 해당 모의고사를 제출한 뒤에 열 수 있습니다.</p>
      ) : (
        <PrintSheet {...doc} answerKey={answerKey} />
      )}
    </div>
  );
}
