import { chapters, getChapter, problems, type Problem } from './content';
import { attemptCorrect, attemptJudged, problemStatus, type Progress } from './progress';

const DIFF_ORDER = { basic: 0, medium: 1, hard: 2 } as const;

/** 오늘 추천 문제: 재도전일이 된 문제 → 틀린 문제 → 우선순위 높은 챕터의 미시도 문제. */
export function recommend(p: Progress, today: string, n = 3): Problem[] {
  const scored = problems
    .map((q) => {
      const status = problemStatus(p, q.id);
      if (status === 'independent' && !(p.retry[q.id] && p.retry[q.id] <= today)) return null;
      let score = 0;
      const due = p.retry[q.id];
      if (due && due <= today) score += 100;
      if (status === 'attempted') score += 40;
      if (status === 'helped') score += 30;
      if (getChapter(q.chapter)?.priority === 'high') score += 20;
      score -= DIFF_ORDER[q.difficulty] * 5;
      return { q, score };
    })
    .filter((x): x is { q: Problem; score: number } => x !== null)
    .sort((a, b) => b.score - a.score || a.q.id.localeCompare(b.q.id));
  const out: Problem[] = [];
  const usedChapters = new Set<string>();
  for (const { q } of scored) {
    if (usedChapters.has(q.chapter)) continue;
    out.push(q);
    usedChapters.add(q.chapter);
    if (out.length === n) return out;
  }
  for (const { q } of scored) {
    if (out.length === n) break;
    if (!out.includes(q)) out.push(q);
  }
  return out;
}

export interface Weakness {
  tags: { tag: string; count: number }[];
  chapters: { id: string; title: string; wrong: number; judged: number }[];
}

export function weakness(p: Progress): Weakness {
  const tagCount = new Map<string, number>();
  for (const a of p.attempts) for (const t of a.errorTags) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
  const tags = [...tagCount.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count);
  const ch = chapters
    .map((c) => {
      const list = p.attempts.filter((a) => c.problem_ids.includes(a.problemId) && attemptJudged(a));
      return { id: c.id, title: c.title, wrong: list.filter((a) => !attemptCorrect(a)).length, judged: list.length };
    })
    .filter((x) => x.wrong > 0)
    .sort((a, b) => b.wrong / b.judged - a.wrong / a.judged || b.wrong - a.wrong);
  return { tags, chapters: ch.slice(0, 4) };
}
