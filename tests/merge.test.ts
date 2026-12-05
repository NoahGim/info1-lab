import { describe, expect, it } from 'vitest';
import { mergeProgress, sameProgress } from '../src/lib/merge';
import { emptyProgress, parseProgress, problemStatus, type Attempt, type Progress } from '../src/lib/progress';

const attempt = (id: string, problemId: string, submittedAt: number, over: Partial<Attempt> = {}): Attempt => ({
  id, problemId, mode: 'practice', answer: id, plan: '', startedAt: submittedAt - 1, submittedAt, hintsUsed: 0, solutionViewed: false,
  auto: { passed: 2, total: 2 }, selfCorrect: null, score: null, maxScore: 10, errorTags: [], independent: true, ...over,
});
const device = (updatedAt: number, fn: (p: Progress) => void = () => undefined): Progress => {
  const p = emptyProgress();
  p.updatedAt = updatedAt;
  fn(p);
  return p;
};

describe('기기 간 기록 병합', () => {
  it('패드와 컴퓨터에서 각각 푼 제출이 모두 남는다', () => {
    const pad = device(200, (p) => {
      p.attempts.push(attempt('a1', 'P06-01', 100));
      p.completedLessons.push('CH06');
    });
    const pc = device(300, (p) => {
      p.attempts.push(attempt('a2', 'P07-01', 250));
      p.completedLessons.push('CH07');
    });
    const m = mergeProgress(pad, pc);
    expect(m.attempts.map((a) => a.id)).toEqual(['a1', 'a2']);
    expect(m.completedLessons).toEqual(['CH06', 'CH07']);
    expect(m.updatedAt).toBe(300);
    // 순서를 바꿔 합쳐도 같은 결과
    expect(sameProgress(mergeProgress(pc, pad), m)).toBe(true);
    // 다시 합쳐도 변하지 않는다 (동기화가 끝없이 반복되지 않는다)
    expect(sameProgress(mergeProgress(m, pc), m)).toBe(true);
    expect(sameProgress(mergeProgress(m, pad), m)).toBe(true);
  });
  it('같은 제출이 양쪽에 있으면 더 최근에 바뀐 기기의 채점 내용을 따른다', () => {
    const old = device(200, (p) => p.attempts.push(attempt('a1', 'P06-01', 100)));
    const recent = device(300, (p) => p.attempts.push(attempt('a1', 'P06-01', 100, { score: 7, errorTags: ['경계'] })));
    const m = mergeProgress(old, recent);
    expect(m.attempts).toHaveLength(1);
    expect(m.attempts[0].score).toBe(7);
    expect(m.attempts[0].errorTags).toEqual(['경계']);
  });
  it('독립 해결한 문제의 재도전일은 다른 기기의 옛 기록 때문에 되살아나지 않는다', () => {
    const old = device(200, (p) => {
      p.attempts.push(attempt('a1', 'P06-01', 100, { auto: { passed: 0, total: 2 }, independent: false }));
      p.retry['P06-01'] = '2026-12-07';
      p.retry['P08-01'] = '2026-12-08';
    });
    const recent = device(300, (p) => p.attempts.push(attempt('a2', 'P06-01', 250)));
    const m = mergeProgress(old, recent);
    expect(m.retry['P06-01']).toBeUndefined();
    expect(m.retry['P08-01']).toBe('2026-12-08');
    expect(problemStatus(m, 'P06-01')).toBe('independent');
  });
  it('임시 답안은 최근 기기의 것을 쓰고, 한쪽에만 있는 것은 보존한다', () => {
    const d = (code: string) => ({ code, plan: '', hints: 0, solutionViewed: false, startedAt: 1, mode: 'practice' as const });
    const old = device(200, (p) => {
      p.drafts['P01-01'] = d('old');
      p.drafts['P01-02'] = d('only-old');
    });
    const recent = device(300, (p) => (p.drafts['P01-01'] = d('recent')));
    const m = mergeProgress(old, recent);
    expect(m.drafts['P01-01'].code).toBe('recent');
    expect(m.drafts['P01-02'].code).toBe('only-old');
  });
  it('기록 초기화 이후에는 다른 기기·클라우드의 이전 기록이 되살아나지 않는다', () => {
    const cloud = device(200, (p) => {
      p.attempts.push(attempt('a1', 'P06-01', 100));
      p.completedLessons.push('CH06');
      p.retry['P08-01'] = '2026-12-08';
    });
    const reset = device(300, (p) => (p.resetAt = 300));
    const m = mergeProgress(reset, cloud);
    expect(m.attempts).toEqual([]);
    expect(m.completedLessons).toEqual([]);
    expect(m.retry).toEqual({});
    expect(m.resetAt).toBe(300);
    // 초기화 뒤에 다른 기기에서 새로 푼 것은 남는다
    const later = device(400, (p) => p.attempts.push(attempt('a9', 'P07-01', 350)));
    expect(mergeProgress(m, later).attempts.map((a) => a.id)).toEqual(['a9']);
  });
  it('병합 결과는 저장 형식 검증을 통과한다', () => {
    const m = mergeProgress(device(1, (p) => p.attempts.push(attempt('a1', 'P06-01', 5))), device(2));
    expect(parseProgress(JSON.parse(JSON.stringify(m)))).toEqual(m);
  });
});
