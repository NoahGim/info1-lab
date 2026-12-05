import { useEffect, useMemo, useState } from 'react';
import { cloudConfigured, cloudStatusText, signInWithGoogle, useCloud } from './lib/cloud';
import { CHAPTER_GROUPS, getChapter, validateContent } from './lib/content';
import { activeSession } from './lib/exam';
import { daysBetween, kstDate, problemStatus, updateProgress, useProgress, useSaveError } from './lib/progress';
import { usePath } from './lib/router';
import { ExamList, ExamPage } from './pages/Exam';
import { Curriculum, Dashboard, ProblemList } from './pages/Home';
import { LessonPage } from './pages/Lesson';
import { PrintPage } from './pages/Print';
import { ProblemPage } from './pages/Problem';
import { ReviewPage, SettingsPage } from './pages/Review';

const NAV: [string, string][] = [
  ['/', '대시보드'],
  ['/curriculum', '커리큘럼'],
  ['/problems', '문제은행'],
  ['/exams', '모의고사'],
  ['/review', '오답노트'],
  ['/settings', '설정'],
];

function AccountBox() {
  const c = useCloud();
  if (!cloudConfigured) return null;
  if (c.status === 'signedOut')
    return (
      <button className="btn" onClick={() => void signInWithGoogle()}>
        Google 로그인
      </button>
    );
  const mark = c.status === 'synced' ? '✓ 동기화됨' : c.status === 'syncing' ? '… 동기화 중' : '⚠ 동기화 실패';
  return (
    <a className={`tag${c.status === 'error' ? ' bad' : c.status === 'synced' ? ' ok' : ''}`} href="#/settings" title={`${c.email ?? ''} · ${cloudStatusText(c)}`}>
      {mark}
    </a>
  );
}

function Page({ parts }: { parts: string[] }) {
  switch (parts[0]) {
    case undefined:
      return <Dashboard />;
    case 'curriculum':
      return <Curriculum />;
    case 'lesson':
      return <LessonPage id={parts[1] ?? ''} />;
    case 'problems':
      return <ProblemList />;
    case 'problem':
      return <ProblemPage id={parts[1] ?? ''} />;
    case 'exams':
      return <ExamList />;
    case 'exam':
      return <ExamPage examId={parts[1] ?? ''} sessionId={parts[2]} />;
    case 'review':
      return <ReviewPage />;
    case 'settings':
      return <SettingsPage />;
    case 'print':
      return <PrintPage kind={parts[1] ?? ''} id={parts[2] ?? ''} answerKey={parts[3] === 'key'} />;
    default:
      return (
        <p className="alert warn">
          없는 화면입니다. <a href="#/">대시보드로</a>
        </p>
      );
  }
}

export function App() {
  const path = usePath();
  const parts = useMemo(() => path.split('/').filter(Boolean), [path]);
  const p = useProgress();
  const saveError = useSaveError();
  const [menu, setMenu] = useState(false);
  const contentErrors = useMemo(() => validateContent(), []);
  const active = activeSession(p);
  const section = parts[0] ?? '';
  // 시험 중에는 학습·문제·해설 화면을 잠근다.
  const locked = !!active && !['exam', 'exams', 'settings'].includes(section) && !(section === 'print' && parts[3] !== 'key' && parts[1] === 'exam' && parts[2] === active.examId);

  useEffect(() => {
    const t = p.settings.theme;
    if (t === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = t;
  }, [p.settings.theme]);

  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
    if ((section === 'lesson' || section === 'problem') && !locked)
      updateProgress((d) => {
        d.lastVisited = path;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const dday = daysBetween(kstDate(), p.settings.examDate);

  return (
    <div className="app">
      <header className="topbar no-print">
        <button className="btn ghost menu-btn" aria-expanded={menu} aria-controls="sidebar" onClick={() => setMenu((m) => !m)}>
          ☰ 메뉴
        </button>
        <a className="brand" href="#/">
          정보과학1 Interactive Lab <span className="muted small">비공식 개인 학습용</span>
        </a>
        <AccountBox />
        <span className="muted small">{dday >= 0 ? `D-${dday}` : `D+${-dday}`}</span>
      </header>
      <nav id="sidebar" className={`sidebar no-print${menu ? ' open' : ''}`} aria-label="주 메뉴">
        <ul>
          {NAV.map(([href, label]) => {
            const on = href === '/' ? section === '' : path.startsWith(href) || (href === '/exams' && section === 'exam') || (href === '/problems' && section === 'problem');
            return (
              <li key={href}>
                <a href={`#${href}`} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
        {active && (
          <a className="alert warn small" href={`#/exam/${active.examId}`}>
            시험 진행 중 → 돌아가기
          </a>
        )}
        {CHAPTER_GROUPS.map((g) => (
          <div key={g.title}>
            <div className="nav-group">{g.title}</div>
            <ul>
              {g.ids.map((id) => {
                const c = getChapter(id)!;
                const solved = c.problem_ids.filter((pid) => problemStatus(p, pid) === 'independent').length;
                const on = section === 'lesson' && parts[1] === id;
                return (
                  <li key={id}>
                    <a href={`#/lesson/${id}`} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>
                      <span>
                        {id.slice(2)} {c.title}
                      </span>
                      <span className="muted small" title="독립 해결한 문제 수">
                        {p.completedLessons.includes(id) ? '✓ ' : ''}
                        {solved}/{c.problem_ids.length}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <main className="main" id="main">
        {contentErrors.length > 0 && (
          <div className="alert warn no-print" role="alert">
            <strong>데이터 검증 오류</strong>
            <ul>
              {contentErrors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}
        {saveError && (
          <p className="alert warn no-print" role="alert">
            {saveError}
          </p>
        )}
        {locked ? (
          <div className="card">
            <h1>시험 진행 중</h1>
            <p>시험 중에는 수업 · 문제 · 해설 화면이 잠깁니다. 시험을 제출하면 다시 열립니다.</p>
            <a className="btn primary" href={`#/exam/${active!.examId}`}>
              시험으로 돌아가기
            </a>
          </div>
        ) : (
          <Page parts={parts} />
        )}
        <footer className="foot no-print muted small">비공식 자체 제작 학습 자료 · 문제는 학교 기출이 아님 · 학습 기록은 이 브라우저(로그인 시 본인 계정의 클라우드)에 저장됨</footer>
      </main>
    </div>
  );
}
