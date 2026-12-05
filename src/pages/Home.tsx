// Dashboard, Curriculum, 문제은행 목록
import { useState } from 'react';
import { StatusBadge } from '../components';
import { LESSONS } from '../content/lessons';
import { CHAPTER_GROUPS, DIFFICULTY_LABEL, SCOPE_LABEL, chapters, exams, getChapter, problems } from '../lib/content';
import { daysBetween, kstDate, problemStatus, useProgress, type ProblemStatus } from '../lib/progress';
import { recommend, weakness } from '../lib/recommend';

export function Dashboard() {
  const p = useProgress();
  const today = kstDate();
  const dday = daysBetween(today, p.settings.examDate);
  const statuses = problems.map((q) => problemStatus(p, q.id));
  const independent = statuses.filter((s) => s === 'independent').length;
  const helped = statuses.filter((s) => s === 'helped').length;
  const attempted = statuses.filter((s) => s === 'attempted').length;
  const recs = recommend(p, today);
  const weak = weakness(p);
  const diagDone = p.examSessions.some((s) => s.examId === 'E01' && s.submittedAt !== null);
  const due = Object.entries(p.retry).filter(([, d]) => d <= today).length;

  return (
    <div>
      <h1>대시보드</h1>
      <div className="grid cards">
        <div className="card">
          <div className="muted small">시험일 {p.settings.examDate} (한국 시간 기준)</div>
          <div className="big">{dday > 0 ? `D-${dday}` : dday === 0 ? 'D-DAY' : `D+${-dday}`}</div>
          <a href="#/settings" className="small">
            날짜 변경
          </a>
        </div>
        <div className="card">
          <div className="muted small">학습 완료 표시한 챕터</div>
          <div className="big">
            {p.completedLessons.length} <span className="unit">/ {chapters.length}</span>
          </div>
          <div className="muted small">읽고 시뮬레이터를 돌려 본 챕터 수</div>
        </div>
        <div className="card">
          <div className="muted small">독립 해결한 문제 (힌트·해설 없이 통과)</div>
          <div className="big">
            {independent} <span className="unit">/ {problems.length}</span>
          </div>
          <div className="muted small">
            도움 받아 해결 {helped} · 시도했으나 미해결 {attempted}
          </div>
        </div>
      </div>
      <p className="muted small">학습 완료와 독립 해결은 서로 다른 지표입니다. 이 숫자들로 합격 여부를 예측할 수는 없습니다.</p>

      {!diagDone && (
        <div className="card accent">
          <h2>먼저 진단 시험</h2>
          <p>이미 배운 내용이라도 혼자 쓸 수 있는지는 따로 확인해야 합니다. 진단 손코딩(7문항, 90분 자체 설정)으로 약한 패턴을 찾은 뒤 필요한 챕터만 공부하세요.</p>
          <a className="btn primary" href="#/exam/E01">
            진단 시작
          </a>{' '}
          <a className="btn" href="#/print/exam/E01">
            종이로 풀기 (인쇄)
          </a>
        </div>
      )}

      <h2>오늘 추천 3문제</h2>
      {due > 0 && <p className="small">재도전일이 된 문제 {due}개가 우선 추천됩니다.</p>}
      {recs.length === 0 ? (
        <p>모든 문제를 독립 해결했습니다. 모의고사로 시간 관리를 연습하세요.</p>
      ) : (
        <div className="grid cards">
          {recs.map((q) => (
            <a key={q.id} className="card link" href={`#/problem/${q.id}`}>
              <div className="muted small">
                {q.id} · {getChapter(q.chapter)?.title} · {DIFFICULTY_LABEL[q.difficulty]}
              </div>
              <p>{q.prompt}</p>
              <StatusBadge status={problemStatus(p, q.id)} />
            </a>
          ))}
        </div>
      )}

      <h2>취약 패턴</h2>
      {weak.tags.length === 0 && weak.chapters.length === 0 ? (
        <p className="muted">아직 기록이 없습니다. 문제를 제출하고 자기평가에서 원인을 표시하면 여기에 모입니다.</p>
      ) : (
        <div className="grid two">
          <div className="card">
            <h3>오답 원인</h3>
            {weak.tags.length === 0 ? <p className="muted small">표시한 원인이 없습니다.</p> : weak.tags.map((t) => (
              <div key={t.tag} className="kv">
                <span>{t.tag}</span>
                <span>{t.count}회</span>
              </div>
            ))}
          </div>
          <div className="card">
            <h3>틀린 제출이 많은 챕터</h3>
            {weak.chapters.length === 0 ? <p className="muted small">틀린 제출이 없습니다.</p> : weak.chapters.map((c) => (
              <div key={c.id} className="kv">
                <a href={`#/lesson/${c.id}`}>
                  {c.id} {c.title}
                </a>
                <span>
                  {c.wrong} / {c.judged} 제출 오답
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2>이어하기</h2>
      <div className="row wrap">
        {p.lastVisited && (
          <a className="btn" href={`#${p.lastVisited}`}>
            마지막으로 본 화면
          </a>
        )}
        <a className="btn" href="#/curriculum">
          커리큘럼
        </a>
        <a className="btn" href="#/review">
          오답노트
        </a>
        <a className="btn" href="#/exams">
          모의고사 ({exams.length}세트)
        </a>
      </div>
    </div>
  );
}

export function Curriculum() {
  const p = useProgress();
  const [scope, setScope] = useState<'all' | 'official_aligned' | 'pt_extension'>('all');
  const [prio, setPrio] = useState<'all' | 'high' | 'review'>('all');
  return (
    <div>
      <h1>커리큘럼</h1>
      <p className="muted">
        15개 챕터는 학습 편의를 위해 재배열한 것으로, 학교의 주차 순서와 같지 않습니다. “공식 범위 대응” 은 2026학년도 정보과학1 강의계획서의 주제에 맞춘 챕터, “PT 보강” 은 손코딩 시험 대비로 추가한 챕터입니다.
      </p>
      <div className="fields">
        <label className="field">
          <span>범위</span>
          <select value={scope} onChange={(e) => setScope(e.target.value as typeof scope)}>
            <option value="all">전체</option>
            <option value="official_aligned">공식 범위 대응</option>
            <option value="pt_extension">PT 보강</option>
          </select>
        </label>
        <label className="field">
          <span>우선순위</span>
          <select value={prio} onChange={(e) => setPrio(e.target.value as typeof prio)}>
            <option value="all">전체</option>
            <option value="high">집중</option>
            <option value="review">빠른 복습</option>
          </select>
        </label>
      </div>
      {CHAPTER_GROUPS.map((g) => {
        const list = g.ids.map((id) => getChapter(id)!).filter((c) => (scope === 'all' || c.source_scope === scope) && (prio === 'all' || c.priority === prio));
        if (list.length === 0) return null;
        return (
          <section key={g.title}>
            <h2>{g.title}</h2>
            <div className="grid cards">
              {list.map((c) => {
                const solved = c.problem_ids.filter((id) => problemStatus(p, id) === 'independent').length;
                return (
                  <a key={c.id} className="card link" href={`#/lesson/${c.id}`}>
                    <div className="muted small">
                      {c.id} · {SCOPE_LABEL[c.source_scope]} · {c.priority === 'high' ? '집중' : '빠른 복습'}
                    </div>
                    <h3>{c.title}</h3>
                    <p className="small">{c.goal}</p>
                    <p className="muted small">
                      예상 {LESSONS[c.id]?.minutes ?? 45}분 · 문제 {c.problem_ids.length}개 · 독립 해결 {solved}/{c.problem_ids.length} ·{' '}
                      {p.completedLessons.includes(c.id) ? '학습 완료 표시됨' : '학습 미완료'}
                    </p>
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function ProblemList() {
  const p = useProgress();
  const [ch, setCh] = useState('all');
  const [diff, setDiff] = useState('all');
  const [st, setSt] = useState<'all' | ProblemStatus>('all');
  const list = problems.filter((q) => (ch === 'all' || q.chapter === ch) && (diff === 'all' || q.difficulty === diff) && (st === 'all' || problemStatus(p, q.id) === st));
  return (
    <div>
      <h1>문제은행</h1>
      <p className="muted">전체 {problems.length}문제. 모두 자체 제작한 연습 문제이며 학교 기출이 아닙니다.</p>
      <div className="fields">
        <label className="field">
          <span>챕터</span>
          <select value={ch} onChange={(e) => setCh(e.target.value)}>
            <option value="all">전체</option>
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} {c.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>난이도</span>
          <select value={diff} onChange={(e) => setDiff(e.target.value)}>
            <option value="all">전체</option>
            <option value="basic">기본</option>
            <option value="medium">보통</option>
            <option value="hard">어려움</option>
          </select>
        </label>
        <label className="field">
          <span>상태</span>
          <select value={st} onChange={(e) => setSt(e.target.value as typeof st)}>
            <option value="all">전체</option>
            <option value="new">미시도</option>
            <option value="attempted">시도함(미해결)</option>
            <option value="helped">도움 받아 해결</option>
            <option value="independent">독립 해결</option>
          </select>
        </label>
        <span className="muted small">{list.length}문제 표시</span>
      </div>
      <div className="table-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>ID</th>
              <th>문제</th>
              <th>챕터</th>
              <th>난이도</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {list.map((q) => (
              <tr key={q.id}>
                <td className="mono">
                  <a href={`#/problem/${q.id}`}>{q.id}</a>
                </td>
                <td>
                  <a href={`#/problem/${q.id}`}>{q.prompt}</a>
                </td>
                <td>{getChapter(q.chapter)?.title}</td>
                <td>{DIFFICULTY_LABEL[q.difficulty]}</td>
                <td>
                  <StatusBadge status={problemStatus(p, q.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
