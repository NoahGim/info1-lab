// 오답노트(Review) + 설정(Settings)
import { useRef, useState } from 'react';
import { StatusBadge } from '../components';
import { cloudConfigured, cloudStatusText, signInWithGoogle, signOut, syncCloud, useCloud } from '../lib/cloud';
import { chapters, getChapter, getProblem } from '../lib/content';
import {
  ERROR_TAGS,
  attemptCorrect,
  attemptJudged,
  emptyProgress,
  kstDate,
  parseProgress,
  problemStatus,
  replaceProgress,
  updateProgress,
  useProgress,
  type Attempt,
  type Progress,
} from '../lib/progress';
import { PYODIDE_VERSION } from '../lib/py';

const verdict = (a: Attempt) => (!attemptJudged(a) ? '판정 없음' : attemptCorrect(a) ? '정답' : '오답');

export function ReviewPage() {
  const p = useProgress();
  const [tag, setTag] = useState('all');
  const [ch, setCh] = useState('all');
  const [onlyOpen, setOnlyOpen] = useState(true);
  const today = kstDate();
  const ids = [...new Set(p.attempts.map((a) => a.problemId))];
  const rows = ids
    .map((id) => {
      const list = p.attempts.filter((a) => a.problemId === id).sort((a, b) => a.submittedAt - b.submittedAt);
      return { id, q: getProblem(id), list, status: problemStatus(p, id), tags: [...new Set(list.flatMap((a) => a.errorTags))] };
    })
    .filter((r) => r.q)
    .filter((r) => (ch === 'all' || r.q!.chapter === ch) && (tag === 'all' || r.tags.includes(tag as never)) && (!onlyOpen || r.status !== 'independent'))
    .sort((a, b) => (p.retry[a.id] ?? '9999').localeCompare(p.retry[b.id] ?? '9999') || a.id.localeCompare(b.id));

  return (
    <div>
      <h1>오답노트</h1>
      <p className="muted">문제 수보다 “도움 없이 다시 풀 수 있는가” 가 기준입니다. 재도전일이 된 문제부터 빈 답안으로 다시 풀어 보세요.</p>
      <div className="fields">
        <label className="field">
          <span>오답 원인</span>
          <select value={tag} onChange={(e) => setTag(e.target.value)}>
            <option value="all">전체</option>
            {ERROR_TAGS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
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
        <label className="check">
          <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> 독립 해결하지 못한 문제만
        </label>
      </div>
      {rows.length === 0 ? (
        <p className="muted">{p.attempts.length === 0 ? '아직 제출 기록이 없습니다.' : '조건에 맞는 문제가 없습니다.'}</p>
      ) : (
        rows.map((r) => {
          const first = r.list[0];
          const latest = r.list[r.list.length - 1];
          const due = p.retry[r.id];
          return (
            <section key={r.id} className="card">
              <div className="row wrap between">
                <h3>
                  <a href={`#/problem/${r.id}`}>{r.id}</a> <span className="muted small">{getChapter(r.q!.chapter)?.title}</span> <StatusBadge status={r.status} />
                </h3>
                <a className="btn primary" href={`#/problem/${r.id}`}>
                  재도전
                </a>
              </div>
              <p>{r.q!.prompt}</p>
              <div className="row wrap small">
                <span>제출 {r.list.length}회</span>
                <span>
                  최초 {kstDate(first.submittedAt)} {verdict(first)}
                </span>
                <span>
                  최근 {kstDate(latest.submittedAt)} {verdict(latest)}
                </span>
                <span>힌트 사용(최근) {latest.hintsUsed}개</span>
                <span>도움 없이 재해결: {r.list.some((a) => a.independent) ? '예' : '아직'}</span>
                {r.tags.length > 0 && <span>원인: {r.tags.join(', ')}</span>}
              </div>
              <label className="field inline">
                <span>재도전일{due && due <= today ? ' (오늘 대상)' : ''}</span>
                <input
                  type="date"
                  value={due ?? ''}
                  onChange={(e) =>
                    updateProgress((d) => {
                      if (e.target.value) d.retry[r.id] = e.target.value;
                      else delete d.retry[r.id];
                    })
                  }
                />
              </label>
              <details>
                <summary>최초 답안 / 최근 답안</summary>
                <div className="grid two">
                  <div>
                    <div className="muted small">최초 ({kstDate(first.submittedAt)})</div>
                    <pre className="code plain">{first.answer || '(미작성)'}</pre>
                  </div>
                  <div>
                    <div className="muted small">최근 ({kstDate(latest.submittedAt)})</div>
                    <pre className="code plain">{latest.answer || '(미작성)'}</pre>
                  </div>
                </div>
              </details>
            </section>
          );
        })
      )}
      <DataTools />
    </div>
  );
}

function DataTools() {
  const p = useProgress();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `info1-lab-progress-${kstDate()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importJson = async (f: File) => {
    try {
      const next: Progress = parseProgress(JSON.parse(await f.text()));
      if (!window.confirm(`현재 기록을 가져온 파일(제출 ${next.attempts.length}건)로 교체할까요?`)) return;
      replaceProgress({ ...next, updatedAt: Date.now() });
      setMsg({ ok: true, text: '기록을 가져왔습니다.' });
    } catch (e) {
      setMsg({ ok: false, text: `가져오기 실패: ${(e as Error).message}` });
    }
  };
  return (
    <section className="card">
      <h3>학습 기록 관리</h3>
      <p className="muted small">기록은 이 브라우저에 저장됩니다(로그인했다면 본인 계정의 클라우드에도 저장). 따로 백업해 두려면 JSON 으로 내보내세요.</p>
      <div className="row wrap">
        <button className="btn" onClick={exportJson}>
          기록 JSON 내보내기
        </button>
        <button className="btn" onClick={() => file.current?.click()}>
          기록 JSON 가져오기
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importJson(f);
            e.target.value = '';
          }}
        />
        <button
          className="btn ghost"
          onClick={() => {
            if (window.confirm('모든 학습 기록(제출·시험·진도)을 지웁니다. 되돌릴 수 없습니다. 계속할까요?')) {
              const fresh = emptyProgress();
              fresh.settings = p.settings;
              fresh.updatedAt = fresh.resetAt = Date.now(); // 다른 기기·클라우드의 이전 기록도 되살리지 않는다
              replaceProgress(fresh);
              setMsg({ ok: true, text: '기록을 초기화했습니다 (설정은 유지).' });
            }
          }}
        >
          기록 초기화
        </button>
      </div>
      {msg && (
        <p className={`alert ${msg.ok ? 'ok' : 'warn'}`} role="status">
          {msg.text}
        </p>
      )}
    </section>
  );
}

function AccountCard() {
  const c = useCloud();
  return (
    <div className="card">
      <h3>계정 · 기기 간 동기화</h3>
      {!cloudConfigured ? (
        <p className="muted small">이 배포본에는 클라우드 동기화가 설정되어 있지 않습니다. 기록은 이 기기의 브라우저에만 저장됩니다. (설정 방법은 README 의 “기기 간 동기화” 참고)</p>
      ) : c.status === 'signedOut' ? (
        <>
          <p>Google 계정으로 로그인하면 학습 기록이 클라우드에 저장되어 패드와 컴퓨터에서 이어서 공부할 수 있습니다. 로그인하지 않아도 이 기기에서는 그대로 쓸 수 있습니다.</p>
          <button className="btn primary" onClick={() => void signInWithGoogle()}>
            Google 계정으로 로그인
          </button>
          <p className="muted small">로그인하면 지금 이 기기에 있는 기록이 그 계정의 기록과 합쳐집니다.</p>
        </>
      ) : (
        <>
          <p>
            <strong>{c.email ?? '로그인됨'}</strong>
          </p>
          <p className={c.status === 'error' ? 'alert warn' : 'muted'} role="status">
            {cloudStatusText(c)}
          </p>
          <div className="row wrap">
            <button className="btn" onClick={syncCloud} disabled={c.status === 'syncing'}>
              지금 동기화
            </button>
            <button className="btn ghost" onClick={() => void signOut()}>
              로그아웃
            </button>
          </div>
          <p className="muted small">기록은 바뀐 뒤 몇 초 안에 자동으로 올라가고, 이 화면으로 돌아올 때 다른 기기의 기록을 받아 옵니다. 로그아웃해도 이 기기의 기록은 지워지지 않습니다.</p>
        </>
      )}
    </div>
  );
}

export function SettingsPage() {
  const p = useProgress();
  const s = p.settings;
  const set = (fn: (st: Progress['settings']) => void) => updateProgress((d) => fn(d.settings));
  return (
    <div>
      <h1>설정</h1>
      <AccountCard />
      <div className="card">
        <div className="fields col">
          <label className="field">
            <span>시험일 (D-day 계산, 한국 시간 기준)</span>
            <input type="date" value={s.examDate} onChange={(e) => e.target.value && set((st) => (st.examDate = e.target.value))} />
          </label>
          <label className="field">
            <span>모의고사 제한 시간 (분, 비우면 세트 기본값 90분)</span>
            <input
              type="number"
              min={5}
              max={300}
              value={s.examMinutes ?? ''}
              placeholder="90"
              onChange={(e) => {
                const v = e.target.value === '' ? null : Math.max(5, Math.min(300, Math.round(Number(e.target.value))));
                set((st) => (st.examMinutes = v));
              }}
            />
          </label>
          <label className="field">
            <span>화면 테마</span>
            <select value={s.theme} onChange={(e) => set((st) => (st.theme = e.target.value as typeof s.theme))}>
              <option value="system">시스템 설정 따름</option>
              <option value="light">라이트</option>
              <option value="dark">다크</option>
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={s.teacherMode} onChange={(e) => set((st) => (st.teacherMode = e.target.checked))} /> 교사 모드 (문제 화면에서 정답 보기, 해설지 인쇄 허용)
          </label>
        </div>
      </div>
      <DataTools />
      <div className="card">
        <h3>이 앱에 대하여</h3>
        <ul className="small">
          <li>비공식 개인 학습용입니다. 학교가 제공하거나 승인한 서비스가 아닙니다.</li>
          <li>문제 60개와 모의고사 3세트는 모두 자체 제작이며 학교 기출이 아닙니다.</li>
          <li>PT 의 시험 시간·허용 문법·합격선은 확인되지 않았습니다. 공식 안내를 받으면 시험일과 제한 시간을 여기서 고치세요.</li>
          <li>Python 실행 채점은 Pyodide {PYODIDE_VERSION} 을 CDN(jsdelivr)에서 내려받아 Web Worker 안에서 실행합니다. 네트워크가 필요하고, 완전한 보안 샌드박스는 아닙니다. 오프라인에서는 자가 채점으로 진행됩니다.</li>
          <li>학습 기록은 이 브라우저에 저장됩니다. Google 로그인을 한 경우에만 본인 계정의 클라우드 저장소(Supabase)로 올라가며, 그 밖의 곳으로는 전송되지 않습니다.</li>
        </ul>
      </div>
    </div>
  );
}
