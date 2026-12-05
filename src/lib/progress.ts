// ProgressRepository: localStorage 저장, 버전 필드, 내보내기/가져오기 검증.
import { useSyncExternalStore } from 'react';

export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'ksa-info1-lab/progress';

export const ERROR_TAGS = ['정의', '설계', '문법', '경계', '추적', '시간'] as const;
export type ErrorTag = (typeof ERROR_TAGS)[number];

export interface AutoResult {
  passed: number;
  total: number;
}

export interface Attempt {
  id: string;
  problemId: string;
  mode: 'practice' | 'paper' | 'exam';
  answer: string;
  plan: string;
  startedAt: number;
  submittedAt: number;
  hintsUsed: number;
  solutionViewed: boolean;
  /** Python 실행 채점 결과. 실행하지 않았으면 null. */
  auto: AutoResult | null;
  /** 실행 없이 스스로 판정한 정오. */
  selfCorrect: boolean | null;
  score: number | null;
  maxScore: number;
  errorTags: ErrorTag[];
  independent: boolean;
  examSessionId?: string;
}

export interface Draft {
  code: string;
  plan: string;
  hints: number;
  solutionViewed: boolean;
  startedAt: number;
  mode: 'practice' | 'paper';
}

export interface ExamSession {
  id: string;
  examId: string;
  minutes: number;
  startedAt: number;
  deadline: number;
  submittedAt: number | null;
  current: number;
  answers: Record<string, string>;
  flags: Record<string, boolean>;
  attemptIds: Record<string, string>;
}

export interface Settings {
  examDate: string;
  theme: 'system' | 'light' | 'dark';
  teacherMode: boolean;
  /** null 이면 시험 세트에 적힌 시간(자체 설정)을 그대로 쓴다. */
  examMinutes: number | null;
}

export interface Progress {
  schemaVersion: number;
  completedLessons: string[];
  attempts: Attempt[];
  drafts: Record<string, Draft>;
  retry: Record<string, string>;
  examSessions: ExamSession[];
  settings: Settings;
  lastVisited: string | null;
  /** 마지막으로 바뀐 시각(ms). 기기 간 병합에서 어느 쪽이 최신인지 판단한다. */
  updatedAt: number;
  /** 기록 초기화 시각(ms). 이보다 앞선 제출·시험은 병합할 때 되살리지 않는다. */
  resetAt: number;
}

export function emptyProgress(): Progress {
  return {
    schemaVersion: SCHEMA_VERSION,
    completedLessons: [],
    attempts: [],
    drafts: {},
    retry: {},
    examSessions: [],
    settings: { examDate: '2026-12-19', theme: 'system', teacherMode: false, examMinutes: null },
    lastVisited: null,
    updatedAt: 0,
    resetAt: 0,
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** 가져온 JSON 을 검증해 Progress 로 만든다. 형식이 틀리면 Error. */
export function parseProgress(data: unknown): Progress {
  if (!isObj(data)) throw new Error('기록 파일의 형식이 올바르지 않습니다.');
  if (data.schemaVersion !== SCHEMA_VERSION)
    throw new Error(`지원하지 않는 기록 버전입니다 (schemaVersion=${String(data.schemaVersion)}).`);
  const base = emptyProgress();
  if (!Array.isArray(data.attempts) || !Array.isArray(data.completedLessons))
    throw new Error('기록 파일에 attempts / completedLessons 배열이 없습니다.');
  for (const a of data.attempts) {
    if (!isObj(a) || typeof a.id !== 'string' || typeof a.problemId !== 'string' || typeof a.answer !== 'string')
      throw new Error('attempts 항목의 형식이 올바르지 않습니다.');
    if (typeof a.submittedAt !== 'number' || typeof a.independent !== 'boolean')
      throw new Error('attempts 항목에 submittedAt / independent 가 없습니다.');
  }
  if (data.completedLessons.some((x) => typeof x !== 'string'))
    throw new Error('completedLessons 형식이 올바르지 않습니다.');
  const sessions = Array.isArray(data.examSessions) ? data.examSessions : [];
  for (const s of sessions) {
    if (!isObj(s) || typeof s.id !== 'string' || typeof s.examId !== 'string' || typeof s.deadline !== 'number')
      throw new Error('examSessions 항목의 형식이 올바르지 않습니다.');
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    completedLessons: data.completedLessons as string[],
    attempts: (data.attempts as unknown as Attempt[]).map((a) => ({
      ...a,
      errorTags: Array.isArray(a.errorTags) ? a.errorTags : [],
      plan: typeof a.plan === 'string' ? a.plan : '',
    })),
    drafts: isObj(data.drafts) ? (data.drafts as Record<string, Draft>) : {},
    retry: isObj(data.retry) ? (data.retry as Record<string, string>) : {},
    examSessions: sessions as unknown as ExamSession[],
    settings: { ...base.settings, ...(isObj(data.settings) ? (data.settings as Partial<Settings>) : {}) },
    lastVisited: typeof data.lastVisited === 'string' ? data.lastVisited : null,
    updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : 0,
    resetAt: typeof data.resetAt === 'number' ? data.resetAt : 0,
  };
}

// ---- store ----
let state: Progress = emptyProgress();
let saveError: string | null = null;
const listeners = new Set<() => void>();

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadProgress(): void {
  const s = storage();
  if (!s) return;
  try {
    const raw = s.getItem(STORAGE_KEY);
    if (raw) state = parseProgress(JSON.parse(raw));
  } catch (e) {
    saveError = `저장된 기록을 읽지 못했습니다: ${(e as Error).message}`;
  }
}

function persist(): void {
  const s = storage();
  try {
    if (!s) throw new Error('localStorage 를 사용할 수 없습니다.');
    s.setItem(STORAGE_KEY, JSON.stringify(state));
    saveError = null;
  } catch (e) {
    saveError = `기록 저장 실패: ${(e as Error).message} — 설정에서 JSON 내보내기로 백업하세요.`;
  }
}

function emit(): void {
  listeners.forEach((l) => l());
}

export function getProgress(): Progress {
  return state;
}

export function updateProgress(fn: (draft: Progress) => void): void {
  const next = JSON.parse(JSON.stringify(state)) as Progress;
  fn(next);
  next.updatedAt = Date.now();
  state = next;
  persist();
  emit();
}

export function replaceProgress(p: Progress): void {
  state = p;
  persist();
  emit();
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
export const subscribeProgress = subscribe;

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress);
}

export function useSaveError(): string | null {
  return useSyncExternalStore(subscribe, () => saveError);
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// ---- 파생 값 ----
export function attemptCorrect(a: Attempt): boolean {
  if (a.auto) return a.auto.total > 0 && a.auto.passed === a.auto.total;
  return a.selfCorrect === true;
}

export function attemptJudged(a: Attempt): boolean {
  return a.auto !== null || a.selfCorrect !== null;
}

export type ProblemStatus = 'new' | 'attempted' | 'helped' | 'independent';

export const STATUS_LABEL: Record<ProblemStatus, string> = {
  new: '미시도',
  attempted: '시도함(미해결)',
  helped: '도움 받아 해결',
  independent: '독립 해결',
};

export function problemStatus(p: Progress, problemId: string): ProblemStatus {
  const list = p.attempts.filter((a) => a.problemId === problemId);
  if (list.length === 0) return 'new';
  if (list.some((a) => a.independent)) return 'independent';
  if (list.some(attemptCorrect)) return 'helped';
  return 'attempted';
}

/** 한국 시간 기준 YYYY-MM-DD */
export function kstDate(ms: number = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date(ms));
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  const p = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((p(to) - p(from)) / 86400000);
}
