import { useState } from 'react';
import { DIFFICULTY_LABEL, callText, expectedText, getChapter, isPublicTest, type Problem } from './lib/content';
import { ERROR_TAGS, STATUS_LABEL, updateProgress, type Attempt, type ErrorTag, type ProblemStatus } from './lib/progress';
import type { GradeResult } from './lib/py';

export function StatusBadge({ status }: { status: ProblemStatus }) {
  const mark = { new: '○', attempted: '△', helped: '◐', independent: '●' }[status];
  return (
    <span className={`tag st-${status}`}>
      {mark} {STATUS_LABEL[status]}
    </span>
  );
}

export function CodeEditor({ value, onChange, rows = 14, label, readOnly }: { value: string; onChange: (v: string) => void; rows?: number; label: string; readOnly?: boolean }) {
  return (
    <textarea
      className="editor mono"
      aria-label={label}
      value={value}
      rows={rows}
      readOnly={readOnly}
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        const el = e.currentTarget;
        const { selectionStart: a, selectionEnd: b } = el;
        const set = (text: string, pos: number) => {
          onChange(text);
          requestAnimationFrame(() => el.setSelectionRange(pos, pos));
        };
        if (e.key === 'Tab' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          set(value.slice(0, a) + '    ' + value.slice(b), a + 4);
        } else if (e.key === 'Enter' && a === b) {
          // 직전 줄의 들여쓰기를 유지하고, 콜론으로 끝나면 한 단계 더 들여쓴다.
          const line = value.slice(value.lastIndexOf('\n', a - 1) + 1, a);
          const indent = /^ */.exec(line)?.[0] ?? '';
          const extra = line.trimEnd().endsWith(':') ? '    ' : '';
          e.preventDefault();
          set(value.slice(0, a) + '\n' + indent + extra + value.slice(b), a + 1 + indent.length + extra.length);
        } else if (e.key === 'Backspace' && a === b && a >= 4 && /^ +$/.test(value.slice(value.lastIndexOf('\n', a - 1) + 1, a)) && value.slice(a - 4, a) === '    ') {
          e.preventDefault();
          set(value.slice(0, a - 4) + value.slice(a), a - 4);
        }
      }}
    />
  );
}

/** 문제 본문: 정의·제약·시그니처·예시. 풀이·숨은 테스트는 포함하지 않는다. */
export function ProblemStatement({ p, points }: { p: Problem; points?: number }) {
  const ch = getChapter(p.chapter);
  return (
    <div className="statement">
      <p className="muted small">
        {p.id} · {ch?.title} · 난이도 {DIFFICULTY_LABEL[p.difficulty]}
        {points !== undefined && <> · 배점 {points}점</>}
      </p>
      <p className="prompt">{p.prompt}</p>
      <dl className="spec">
        <dt>함수 시그니처</dt>
        <dd>
          <code>{p.signature}</code>
        </dd>
        <dt>입력 조건 · 제한</dt>
        <dd>{p.constraints}</dd>
        <dt>반환</dt>
        <dd>문제에서 정의한 값을 return 한다 (print 가 아님).</dd>
        <dt>예시</dt>
        <dd>
          {p.examples.map((e, i) => (
            <div key={i} className="mono">
              {callText(p, e)} → {expectedText(p, e)}
            </div>
          ))}
        </dd>
      </dl>
    </div>
  );
}

export function TestTable({ p }: { p: Problem }) {
  return (
    <div className="table-wrap">
      <table className="tbl mono">
        <thead>
          <tr>
            <th>구분</th>
            <th>호출</th>
            <th>기대 반환값</th>
          </tr>
        </thead>
        <tbody>
          {p.tests.map((t, i) => (
            <tr key={i}>
              <td>{isPublicTest(p, t) ? '공개 예시' : '추가 테스트'}</td>
              <td>{callText(p, t)}</td>
              <td>{expectedText(p, t)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GradeView({ result }: { result: GradeResult }) {
  if (result.compileError)
    return (
      <div className="alert warn" role="alert">
        <strong>코드를 실행할 수 없습니다.</strong>
        <pre className="out">{result.compileError}</pre>
      </div>
    );
  return (
    <div>
      <p>
        <span className={result.passed === result.total ? 'tag ok' : 'tag bad'}>
          테스트 {result.passed} / {result.total} 통과
        </span>
      </p>
      <div className="table-wrap">
        <table className="tbl mono">
          <thead>
            <tr>
              <th>결과</th>
              <th>구분</th>
              <th>호출</th>
              <th>기대값</th>
              <th>실제 반환값</th>
            </tr>
          </thead>
          <tbody>
            {result.results.map((r, i) => (
              <tr key={i} className={r.ok ? '' : 'bad'}>
                <td>{r.ok ? '통과' : '실패'}</td>
                <td>{r.public ? '공개 예시' : '추가 테스트'}</td>
                <td>{r.call}</td>
                <td>{r.expected}</td>
                <td>{r.error ? r.error : r.got}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result.stdout && (
        <details>
          <summary>print 출력</summary>
          <pre className="out">{result.stdout}</pre>
        </details>
      )}
      <p className="muted small">반환값과 타입을 실제 Python 으로 검사했습니다 (float 는 허용 오차 1e-9). 금지 조건(max, sort, 문자열 등) 준수 여부는 자동으로 검사하지 않습니다.</p>
    </div>
  );
}

export const RUBRIC = [
  { key: 'io', label: '입출력 계약 · 초기화', weight: 20 },
  { key: 'core', label: '핵심 알고리즘', weight: 45 },
  { key: 'edge', label: '조건 · 경계 · 반환', weight: 25 },
  { key: 'syntax', label: '문법 · 명료성', weight: 10 },
] as const;

/** 제출 후 자기평가 / 교사 채점: 오답 유형 태그 + 부분점수 (자체 제안 기준). */
export function ReviewPanel({ attempt }: { attempt: Attempt }) {
  const [parts, setParts] = useState<Record<string, number>>({});
  const set = (fn: (a: Attempt) => void) =>
    updateProgress((d) => {
      const a = d.attempts.find((x) => x.id === attempt.id);
      if (a) fn(a);
    });
  const toggle = (t: ErrorTag) =>
    set((a) => {
      a.errorTags = a.errorTags.includes(t) ? a.errorTags.filter((x) => x !== t) : [...a.errorTags, t];
    });
  const applyRubric = (next: Record<string, number>) => {
    setParts(next);
    if (RUBRIC.every((r) => next[r.key] !== undefined)) {
      const ratio = RUBRIC.reduce((s, r) => s + (r.weight * next[r.key]) / 100, 0) / 100;
      set((a) => {
        a.score = Math.round(a.maxScore * ratio * 10) / 10;
      });
    }
  };
  return (
    <div className="card">
      <h3>자기평가 · 교사 채점</h3>
      <fieldset>
        <legend>틀렸거나 막힌 원인 (해당하는 것 모두)</legend>
        <div className="row wrap">
          {ERROR_TAGS.map((t) => (
            <label key={t} className="check">
              <input type="checkbox" checked={attempt.errorTags.includes(t)} onChange={() => toggle(t)} /> {t}
            </label>
          ))}
        </div>
        <p className="muted small">정의: 문제를 잘못 이해 · 설계: 방법을 못 떠올림 · 문법: Python 표기 오류 · 경계: 끝값·빈 입력 · 추적: dry run 실수 · 시간: 시간 부족</p>
      </fieldset>
      <fieldset>
        <legend>부분점수 (자체 제안 기준, 만점 {attempt.maxScore}점)</legend>
        <div className="rubric">
          {RUBRIC.map((r) => (
            <label key={r.key} className="field">
              <span>
                {r.label} ({r.weight}%)
              </span>
              <select value={parts[r.key] ?? ''} onChange={(e) => applyRubric({ ...parts, [r.key]: Number(e.target.value) })}>
                <option value="" disabled>
                  선택
                </option>
                <option value={100}>충족</option>
                <option value={50}>부분</option>
                <option value={0}>미충족</option>
              </select>
            </label>
          ))}
          <label className="field">
            <span>점수 직접 입력</span>
            <input
              className="mono"
              type="number"
              min={0}
              max={attempt.maxScore}
              step={0.5}
              value={attempt.score ?? ''}
              onChange={(e) => {
                const v = e.target.value === '' ? null : Math.max(0, Math.min(attempt.maxScore, Number(e.target.value)));
                set((a) => {
                  a.score = v;
                });
              }}
            />
          </label>
        </div>
        <p className="muted small">네 항목을 모두 고르면 점수가 계산됩니다. 이 배분은 학교 기준이 아닌 연습용 제안입니다.</p>
      </fieldset>
    </div>
  );
}

export function SolutionView({ p }: { p: Problem }) {
  return (
    <div className="card solution">
      <h3>해설 (참고 풀이)</h3>
      <pre className="code plain">{p.solution}</pre>
      <p>
        <strong>핵심</strong> {p.rationale}
      </p>
      <p className="muted small">같은 값을 반환하는 다른 풀이도 정답입니다. 아래 테스트를 모두 통과하는지로 판단하세요.</p>
      <TestTable p={p} />
    </div>
  );
}
