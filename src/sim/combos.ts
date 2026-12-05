// 중첩 반복으로 쌍/삼중항을 세는 탐색 모델.

export type PairMode = 'neq' | 'lt';

export interface PairCell {
  a: number;
  b: number;
  /** 탐색 대상인가(모드 조건을 통과하는가) */
  candidate: boolean;
  hit: boolean;
}

export interface PairResult {
  /** 반복 순서(a 바깥, b 안쪽)대로 나열한 n×n 전체 칸 */
  cells: PairCell[];
  candidates: number;
  hits: [number, number][];
}

export function enumeratePairs(n: number, s: number, mode: PairMode): PairResult {
  const cells: PairCell[] = [];
  const hits: [number, number][] = [];
  let candidates = 0;
  for (let a = 1; a <= n; a++) {
    for (let b = 1; b <= n; b++) {
      const candidate = mode === 'lt' ? a < b : a !== b;
      const hit = candidate && a + b === s;
      if (candidate) candidates++;
      if (hit) hits.push([a, b]);
      cells.push({ a, b, candidate, hit });
    }
  }
  return { cells, candidates, hits };
}

export interface DirectRow {
  a: number;
  b: number;
  ok: boolean;
  reason: string;
}

/** b = s - a 로 안쪽 반복을 없앤 탐색: a 마다 한 번만 검사한다. */
export function pairsByFormula(n: number, s: number): { rows: DirectRow[]; count: number } {
  const rows: DirectRow[] = [];
  let count = 0;
  for (let a = 1; a <= n; a++) {
    const b = s - a;
    const ok = a < b && b <= n;
    if (ok) count++;
    rows.push({ a, b, ok, reason: ok ? 'a < b <= n 만족' : !(a < b) ? 'a < b 불만족' : 'b <= n 불만족' });
  }
  return { rows, count };
}

export function enumerateTriples(n: number, s: number): { triples: [number, number, number][]; candidates: number } {
  const triples: [number, number, number][] = [];
  let candidates = 0;
  for (let a = 1; a <= n; a++)
    for (let b = a + 1; b <= n; b++)
      for (let c = b + 1; c <= n; c++) {
        candidates++;
        if (a + b + c === s) triples.push([a, b, c]);
      }
  return { triples, candidates };
}
