import { describe, expect, it } from 'vitest';
import { findReview, parseReviews } from '../src/lib/review';

const ok = { examId: 'E01', sessionSubmittedAt: 100, writtenAt: '2026-12-05', summary: 's', strengths: [], weaknesses: [], next: [], items: {} };

describe('리뷰', () => {
  it('형식이 맞지 않는 리뷰는 버린다', () => {
    expect(parseReviews([ok, { examId: 'E01' }, null, 'x'])).toEqual([ok]);
    expect(parseReviews({ not: 'array' })).toEqual([]);
  });
  it('시험과 제출 시각이 모두 같은 응시 기록에만 붙는다', () => {
    expect(findReview([ok], 'E01', 100)).toBe(ok);
    expect(findReview([ok], 'E01', 101)).toBeUndefined();
    expect(findReview([ok], 'E02', 100)).toBeUndefined();
    expect(findReview([ok], 'E01', null)).toBeUndefined();
  });
});
