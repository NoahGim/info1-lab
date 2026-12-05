// ContentRepository: curriculum / problems / exams 로드, 스키마·ID 참조 검증.
import curriculumJson from '../data/curriculum.json';
import examsJson from '../data/exams.json';
// problems.json 은 원문 텍스트로 가져온다. Python 채점기가 9.0 과 9 를 구분해야 하므로
// 원문을 그대로 넘기고, 화면 표시용으로만 JSON.parse 한다.
import problemsRaw from '../data/problems.json?raw';

export type Json = null | boolean | number | string | Json[];

export interface Chapter {
  id: string;
  title: string;
  source_scope: 'official_aligned' | 'pt_extension';
  source_ref: string;
  goal: string;
  concepts: string[];
  simulator: string | null;
  priority: 'review' | 'high';
  problem_ids: string[];
}

export interface TestCase {
  args: Json[];
  expected: Json;
}

export interface Problem {
  id: string;
  chapter: string;
  difficulty: 'basic' | 'medium' | 'hard';
  prompt: string;
  signature: string;
  constraints: string;
  examples: TestCase[];
  tests: TestCase[];
  solution: string;
  hints: string[];
  rationale: string;
  source: string;
}

export interface ExamItem {
  problem_id: string;
  points: number;
}

export interface Exam {
  id: string;
  title: string;
  minutes: number;
  source: string;
  items: ExamItem[];
}

export const PROBLEMS_RAW: string = problemsRaw;
export const chapters = (curriculumJson as { chapters: Chapter[] }).chapters;
export const problems = (JSON.parse(problemsRaw) as { problems: Problem[] }).problems;
export const exams = (examsJson as { exams: Exam[] }).exams;

const chapterMap = new Map(chapters.map((c) => [c.id, c]));
const problemMap = new Map(problems.map((p) => [p.id, p]));
const examMap = new Map(exams.map((e) => [e.id, e]));

export const getChapter = (id: string) => chapterMap.get(id);
export const getProblem = (id: string) => problemMap.get(id);
export const getExam = (id: string) => examMap.get(id);

export const DIFFICULTY_LABEL: Record<Problem['difficulty'], string> = {
  basic: '기본',
  medium: '보통',
  hard: '어려움',
};

export const SCOPE_LABEL: Record<Chapter['source_scope'], string> = {
  official_aligned: '공식 범위 대응',
  pt_extension: 'PT 보강',
};

export const CHAPTER_GROUPS: { title: string; ids: string[] }[] = [
  { title: '기초', ids: ['CH01', 'CH02', 'CH03', 'CH04', 'CH05'] },
  { title: '반복 패턴', ids: ['CH06', 'CH07', 'CH08', 'CH09'] },
  { title: '로봇', ids: ['CH10'] },
  { title: '수학', ids: ['CH11', 'CH12', 'CH13'] },
  { title: 'PT 훈련', ids: ['CH14', 'CH15'] },
];

export function functionName(p: Problem): string {
  const m = /def\s+([A-Za-z_]\w*)/.exec(p.signature);
  return m ? m[1] : '';
}

/** expected 가 원문에서 float 리터럴(예: 9.0)로 적힌 문제 ID 집합. */
export function findFloatProblems(raw: string): Set<string> {
  const out = new Set<string>();
  const re = /"id":\s*"(P\d\d-\d\d)"|"expected":\s*-?\d+\.\d+/g;
  let cur = '';
  for (let m = re.exec(raw); m; m = re.exec(raw)) {
    if (m[1]) cur = m[1];
    else if (cur) out.add(cur);
  }
  return out;
}

const floatProblems = findFloatProblems(problemsRaw);

/** JSON 값을 Python 리터럴 표기로. */
export function pyRepr(v: Json, asFloat = false): string {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return asFloat && Number.isInteger(v) ? v.toFixed(1) : String(v);
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  return `[${v.map((x) => pyRepr(x, asFloat)).join(', ')}]`;
}

export function callText(p: Problem, t: TestCase): string {
  return `${functionName(p)}(${t.args.map((a) => pyRepr(a)).join(', ')})`;
}

export function expectedText(p: Problem, t: TestCase): string {
  return pyRepr(t.expected, floatProblems.has(p.id));
}

export function isPublicTest(p: Problem, t: TestCase): boolean {
  const key = JSON.stringify(t.args);
  return p.examples.some((e) => JSON.stringify(e.args) === key);
}

/** 데이터 무결성 검사. 문제가 없으면 빈 배열. */
export function validateContent(
  cs: Chapter[] = chapters,
  ps: Problem[] = problems,
  es: Exam[] = exams,
): string[] {
  const errors: string[] = [];
  const pids = new Set(ps.map((p) => p.id));
  const cids = new Set(cs.map((c) => c.id));
  if (pids.size !== ps.length) errors.push('문제 ID가 중복되었습니다.');
  if (cids.size !== cs.length) errors.push('챕터 ID가 중복되었습니다.');
  const listed = new Set<string>();
  for (const c of cs) {
    for (const id of c.problem_ids) {
      if (!pids.has(id)) errors.push(`${c.id}: 존재하지 않는 문제 ${id}`);
      if (listed.has(id)) errors.push(`${id}: 두 챕터에 중복 등록`);
      listed.add(id);
    }
  }
  for (const p of ps) {
    if (!cids.has(p.chapter)) errors.push(`${p.id}: 존재하지 않는 챕터 ${p.chapter}`);
    if (!listed.has(p.id)) errors.push(`${p.id}: 어느 챕터에도 등록되지 않음`);
    if (!/def\s+[A-Za-z_]\w*\s*\(/.test(p.signature)) errors.push(`${p.id}: 함수 시그니처 형식 오류`);
    if (p.hints.length !== 3) errors.push(`${p.id}: 힌트는 3단계여야 함`);
    if (p.tests.length === 0) errors.push(`${p.id}: 테스트 없음`);
    if (!p.solution.includes(functionName(p))) errors.push(`${p.id}: 풀이와 시그니처 불일치`);
  }
  for (const e of es) {
    const sum = e.items.reduce((s, i) => s + i.points, 0);
    if (sum !== 100) errors.push(`${e.id}: 배점 합계 ${sum} (100이어야 함)`);
    const seen = new Set<string>();
    for (const i of e.items) {
      if (!pids.has(i.problem_id)) errors.push(`${e.id}: 존재하지 않는 문제 ${i.problem_id}`);
      if (seen.has(i.problem_id)) errors.push(`${e.id}: 문제 ${i.problem_id} 중복`);
      seen.add(i.problem_id);
    }
  }
  return errors;
}
