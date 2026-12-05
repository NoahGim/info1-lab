// 두 기기의 학습 기록을 하나로 합친다 (패드에서 풀다가 컴퓨터에서 이어 푸는 경우).
// 원칙: 제출·시험 기록은 어느 쪽에서 만들었든 잃지 않는다(합집합).
//       같은 항목이 양쪽에 있으면 더 최근에 바뀐 기기의 것을 따른다.
import type { Progress } from './progress';

export function mergeProgress(a: Progress, b: Progress): Progress {
  const [newer, older] = a.updatedAt >= b.updatedAt ? [a, b] : [b, a];
  const resetAt = Math.max(a.resetAt, b.resetAt);
  const out = JSON.parse(JSON.stringify(newer)) as Progress;
  out.resetAt = resetAt;
  out.updatedAt = Math.max(a.updatedAt, b.updatedAt);

  // 초기화 이전 상태에 머물러 있는 쪽의 진도·임시 답안은 버린다.
  const olderAlive = older.updatedAt > resetAt;

  const attemptIds = new Set(out.attempts.map((x) => x.id));
  for (const x of older.attempts) if (!attemptIds.has(x.id)) out.attempts.push(x);
  out.attempts = out.attempts.filter((x) => x.submittedAt > resetAt).sort((x, y) => x.submittedAt - y.submittedAt);

  const sessionIds = new Set(out.examSessions.map((x) => x.id));
  for (const s of older.examSessions) if (!sessionIds.has(s.id)) out.examSessions.push(s);
  out.examSessions = out.examSessions.filter((s) => s.startedAt > resetAt).sort((x, y) => x.startedAt - y.startedAt);

  if (olderAlive) {
    out.completedLessons = [...new Set([...out.completedLessons, ...older.completedLessons])].sort();
    for (const [pid, d] of Object.entries(older.drafts)) if (!(pid in out.drafts)) out.drafts[pid] = d;
    const solved = new Set(out.attempts.filter((x) => x.independent).map((x) => x.problemId));
    for (const [pid, date] of Object.entries(older.retry)) if (!(pid in out.retry) && !solved.has(pid)) out.retry[pid] = date;
  }
  return out;
}

export const sameProgress = (a: Progress, b: Progress): boolean => JSON.stringify(a) === JSON.stringify(b);
