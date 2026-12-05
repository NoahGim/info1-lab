import { FIGURES as F1 } from '../content/figures';
import { FIGURES2 } from '../content/figures2';
import { FIGURES3 } from '../content/figures3';

const FIGURES: Record<string, () => JSX.Element> = { ...F1, ...FIGURES2, ...FIGURES3 };
import { StatusBadge } from '../components';
import { LESSONS } from '../content/lessons';
import { DIFFICULTY_LABEL, SCOPE_LABEL, chapters, getChapter, getProblem } from '../lib/content';
import { problemStatus, updateProgress, useProgress } from '../lib/progress';
import { SimulatorHost, simTitle } from '../sim/registry';

function PointFigure({ id }: { id: string }) {
  const F = FIGURES[id];
  return <F />;
}

export function LessonPage({ id }: { id: string }) {
  const p = useProgress();
  const c = getChapter(id);
  const lesson = LESSONS[id];
  if (!c || !lesson) return <p className="alert warn">챕터 {id} 를 찾을 수 없습니다.</p>;
  const idx = chapters.findIndex((x) => x.id === id);
  const prev = chapters[idx - 1];
  const next = chapters[idx + 1];
  const done = p.completedLessons.includes(id);
  const toggleDone = () =>
    updateProgress((d) => {
      d.completedLessons = done ? d.completedLessons.filter((x) => x !== id) : [...d.completedLessons, id];
    });

  return (
    <article>
      <p className="muted small">
        {c.id} · {SCOPE_LABEL[c.source_scope]} ({c.source_ref}) · {c.priority === 'high' ? '집중' : '빠른 복습'} · 예상 {lesson.minutes}분
      </p>
      <h1>{c.title}</h1>
      <p className="lead">{c.goal}</p>
      <p className="row wrap">
        {c.concepts.map((k) => (
          <span key={k} className="tag">
            {k}
          </span>
        ))}
      </p>

      <section>
        <h2>1. 목표 문제</h2>
        <p>{lesson.target}</p>
      </section>

      <section>
        <h2>2. 수학적 정의</h2>
        <ul className="defs">
          {lesson.definition.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <p>
          <strong>왜 새 개념이 필요한가</strong> {lesson.friction}
        </p>
      </section>

      <section>
        <h2>3. Python 개념</h2>
        <dl className="points">
          {lesson.points.map((pt) => (
            <div key={pt.term}>
              <dt>{pt.term}</dt>
              <dd>
                {pt.steps ? (
                  <ol className="steps">
                    {pt.steps.map((st) => (
                      <li key={st}>{st}</li>
                    ))}
                  </ol>
                ) : (
                  pt.text
                )}
                {pt.figure && FIGURES[pt.figure] && <PointFigure id={pt.figure} />}
              </dd>
            </div>
          ))}
        </dl>
        <figure>
          <figcaption className="muted small">예제 — {lesson.example.caption}</figcaption>
          <pre className="code plain">{lesson.example.code}</pre>
        </figure>
      </section>

      {c.simulator && (
        <section>
          <h2>4. 실행 시각화 — {simTitle(c.simulator)}</h2>
          <p className="muted small">
            미리 정의된 예제의 상태 변화를 한 단계씩 보여 줍니다(임의의 Python 코드를 실행하는 것이 아닙니다). 다음 단계로 가기 전에 값을 먼저 예측해 보세요. 키보드 ← → 로도 이동할 수 있습니다.
          </p>
          <div className="card sim">
            <SimulatorHost id={c.simulator} />
          </div>
        </section>
      )}

      <section>
        <h2>{c.simulator ? '5' : '4'}. 흔한 오류와 수정 — {lesson.pitfall.title}</h2>
        <div className="grid two">
          <div>
            <div className="tag bad">잘못된 코드</div>
            <pre className="code plain">{lesson.pitfall.wrong}</pre>
          </div>
          <div>
            <div className="tag ok">수정</div>
            <pre className="code plain">{lesson.pitfall.fix}</pre>
          </div>
        </div>
        <p>{lesson.pitfall.why}</p>
        {lesson.checklist && (
          <>
            <h3>제출 전 점검표</h3>
            <ul>
              {lesson.checklist.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section>
        <h2>{c.simulator ? '6' : '5'}. 독립 구현 문제</h2>
        <p className="muted small">빈 종이에 먼저 쓰고, 그대로 입력해 테스트하세요. 해설은 제출한 뒤에 열립니다.</p>
        <div className="grid cards">
          {c.problem_ids.map((pid) => {
            const q = getProblem(pid)!;
            return (
              <a key={pid} className="card link" href={`#/problem/${pid}`}>
                <div className="muted small">
                  {q.id} · {DIFFICULTY_LABEL[q.difficulty]}
                </div>
                <p>{q.prompt}</p>
                <StatusBadge status={problemStatus(p, pid)} />
              </a>
            );
          })}
        </div>
        <p className="row wrap">
          <a className="btn" href={`#/print/chapter/${c.id}`}>
            이 챕터 문제지 인쇄
          </a>
          <button className={`btn${done ? '' : ' primary'}`} onClick={toggleDone}>
            {done ? '학습 완료 표시 해제' : '이 챕터 학습 완료로 표시'}
          </button>
        </p>
      </section>

      <nav className="row between" aria-label="챕터 이동">
        {prev ? <a href={`#/lesson/${prev.id}`}>← {prev.id} {prev.title}</a> : <span />}
        {next ? <a href={`#/lesson/${next.id}`}>{next.id} {next.title} →</a> : <span />}
      </nav>
    </article>
  );
}
