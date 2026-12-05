// 모의고사 리뷰: 응시 기록에 덧붙여 보여 주는 글.
// 로그인하면 Supabase 의 reviews 표에서 본인 리뷰를 읽어 와 이 기기에 보관한다(오프라인에서도 보이도록).
// src/local/reviews/*.json 은 로컬 미리보기용이며 저장소에 올리지 않는다.
import { useSyncExternalStore } from 'react';

export interface ItemReview {
  verdict: 'correct' | 'close' | 'wrong';
  /** 한 줄 요약 */
  headline: string;
  /** 틀린 곳 (또는 더 나은 방법). `code` 는 백틱으로 감싼다. */
  points?: string[];
  /** 고치는 법 설명 */
  fix?: string;
  fixCode?: string;
  chapters?: string[];
}

export interface ExamReview {
  examId: string;
  /** 어느 응시 기록에 붙는 리뷰인지: 그 기록의 제출 시각(ms) */
  sessionSubmittedAt: number;
  writtenAt: string;
  summary: string;
  strengths: string[];
  weaknesses: { area: string; items: number[]; chapters: string[] }[];
  next: string[];
  items: Record<string, ItemReview>;
}

const CACHE_KEY = 'ksa-info1-lab/reviews';
const local = Object.values(import.meta.glob('../local/reviews/*.json', { eager: true, import: 'default' }) as Record<string, ExamReview>);

/** 형식이 맞는 리뷰만 남긴다. 화면이 깨지지 않도록 필수 필드를 확인한다. */
export function parseReviews(raw: unknown): ExamReview[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (r): r is ExamReview =>
      !!r &&
      typeof r === 'object' &&
      typeof (r as ExamReview).examId === 'string' &&
      typeof (r as ExamReview).sessionSubmittedAt === 'number' &&
      typeof (r as ExamReview).summary === 'string' &&
      Array.isArray((r as ExamReview).strengths) &&
      Array.isArray((r as ExamReview).weaknesses) &&
      Array.isArray((r as ExamReview).next) &&
      !!(r as ExamReview).items &&
      typeof (r as ExamReview).items === 'object',
  );
}

function readCache(): ExamReview[] {
  try {
    return parseReviews(JSON.parse(localStorage.getItem(CACHE_KEY) ?? '[]'));
  } catch {
    return [];
  }
}

let remote: ExamReview[] = typeof localStorage === 'undefined' ? [] : readCache();
const listeners = new Set<() => void>();

/** 클라우드에서 받은 리뷰로 바꾼다. null 이면 (로그아웃) 이 기기의 보관본도 지운다. */
export function setRemoteReviews(raw: unknown | null): void {
  remote = raw === null ? [] : parseReviews(raw);
  try {
    if (raw === null) localStorage.removeItem(CACHE_KEY);
    else localStorage.setItem(CACHE_KEY, JSON.stringify(remote));
  } catch {
    // 저장 공간이 없어도 이번 화면에서는 보인다.
  }
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function useReviews(): ExamReview[] {
  const r = useSyncExternalStore(subscribe, () => remote);
  return [...r, ...local];
}

export function findReview(all: ExamReview[], examId: string, submittedAt: number | null): ExamReview | undefined {
  return all.find((r) => r.examId === examId && r.sessionSubmittedAt === submittedAt);
}
