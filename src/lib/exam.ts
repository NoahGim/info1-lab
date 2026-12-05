// ExamEngine: 시작 시각/마감 저장, 새로고침 후 복원, 만료 처리. 순수 함수 + 저장소 갱신.
import type { Exam } from './content';
import { getProblem } from './content';
import { newId, updateProgress, type ExamSession, type Progress } from './progress';

export function createSession(exam: Exam, minutes: number, now: number): ExamSession {
  return {
    id: newId(),
    examId: exam.id,
    minutes,
    startedAt: now,
    deadline: now + minutes * 60_000,
    submittedAt: null,
    current: 0,
    answers: Object.fromEntries(
      exam.items.map((i) => [i.problem_id, (getProblem(i.problem_id)?.signature ?? '') + '\n    ']),
    ),
    flags: {},
    attemptIds: {},
  };
}

export function remainingMs(s: ExamSession, now: number): number {
  return Math.max(0, s.deadline - now);
}

export function isExpired(s: ExamSession, now: number): boolean {
  return s.submittedAt === null && now >= s.deadline;
}

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function activeSession(p: Progress): ExamSession | undefined {
  return p.examSessions.find((s) => s.submittedAt === null);
}

/** 제출: 세션을 닫고 문항별 시도 기록을 만든다. 만료 시에는 마감 시각으로 제출 처리. */
export function submitSession(sessionId: string, exam: Exam, now: number): void {
  updateProgress((d) => {
    const s = d.examSessions.find((x) => x.id === sessionId);
    if (!s || s.submittedAt !== null) return;
    s.submittedAt = Math.min(now, s.deadline);
    for (const item of exam.items) {
      const id = newId();
      s.attemptIds[item.problem_id] = id;
      d.attempts.push({
        id,
        problemId: item.problem_id,
        mode: 'exam',
        answer: s.answers[item.problem_id] ?? '',
        plan: '',
        startedAt: s.startedAt,
        submittedAt: s.submittedAt,
        hintsUsed: 0,
        solutionViewed: false,
        auto: null,
        selfCorrect: null,
        score: null,
        maxScore: item.points,
        errorTags: [],
        independent: false,
        examSessionId: s.id,
      });
    }
  });
}

export function sessionScore(p: Progress, s: ExamSession): { score: number; graded: number; total: number } {
  let score = 0;
  let graded = 0;
  const ids = Object.values(s.attemptIds);
  for (const a of p.attempts) {
    if (ids.includes(a.id) && a.score !== null) {
      score += a.score;
      graded += 1;
    }
  }
  return { score, graded, total: ids.length };
}
