// Simulator 공통 계약: 미리 정의된 예제의 상태 전이를 결정적으로 생성하는 trace generator.
// 임의의 Python 을 실행하는 것이 아니라, 각 예제 코드의 의미를 TypeScript 로 그대로 옮긴 모델이다.
import type { World } from './robotWorld';

export type Cell = number | string;

export type Viz =
  | { kind: 'array'; name: string; values: Cell[]; pointers?: Record<string, number>; hl?: number[] }
  | { kind: 'frames'; frames: { name: string; locals: [string, string][] }[] }
  | { kind: 'bindings'; names: [string, number][]; objects: { id: number; type: string; value: string }[] }
  | { kind: 'table'; title?: string; head: string[]; rows: string[][]; hlRow?: number }
  | { kind: 'robot'; world: World };

export interface Step {
  /** 1부터 시작하는 현재 줄 번호 */
  line: number;
  note: string;
  vars?: [string, string][];
  viz?: Viz[];
  /** 이 단계로 넘어가기 전에 묻는 예측 질문 */
  predict?: { q: string; a: string };
  warn?: string;
  out?: string;
}

export interface Trace {
  code: string[];
  steps: Step[];
  /** 마지막 단계에서만 보여 주는 최종 결과 */
  result?: string;
  after?: { title: string; body: string; code?: string };
}

export interface Field {
  key: string;
  label: string;
  kind: 'int' | 'ints' | 'num' | 'select';
  def: string;
  options?: [string, string][];
}

export interface Scenario {
  id: string;
  title: string;
  desc: string;
  fields: Field[];
  build: (values: Record<string, string>) => Trace;
}

export interface SimDef {
  id: string;
  title: string;
  note?: string;
  scenarios: Scenario[];
}

export class InputError extends Error {}

export function parseInts(s: string, max = 12): number[] {
  const t = s.replace(/[[\]]/g, '').trim();
  if (t === '') return [];
  const parts = t.split(/[\s,]+/).filter(Boolean);
  if (parts.length > max) throw new InputError(`원소는 최대 ${max}개까지 입력할 수 있습니다.`);
  return parts.map((p) => {
    if (!/^-?\d+$/.test(p)) throw new InputError(`"${p}" 은(는) 정수가 아닙니다. 예: 4, 7, -2`);
    const n = Number(p);
    if (Math.abs(n) > 9999) throw new InputError('절댓값 9999 이하의 정수만 입력하세요.');
    return n;
  });
}

export function parseIntIn(s: string, label: string, lo: number, hi: number): number {
  if (!/^\s*-?\d+\s*$/.test(s)) throw new InputError(`${label}: 정수를 입력하세요.`);
  const n = Number(s);
  if (n < lo || n > hi) throw new InputError(`${label}: ${lo} 이상 ${hi} 이하의 정수를 입력하세요.`);
  return n;
}

export function parseNum(s: string, label: string, lo: number, hi: number): number {
  const n = Number(s);
  if (s.trim() === '' || !Number.isFinite(n)) throw new InputError(`${label}: 숫자를 입력하세요.`);
  if (n < lo || n > hi) throw new InputError(`${label}: ${lo} 이상 ${hi} 이하의 값을 입력하세요.`);
  return n;
}

/** Python 리터럴 표기 */
export function pyv(v: unknown): string {
  if (v === null || v === undefined) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (Array.isArray(v)) return `[${v.map(pyv).join(', ')}]`;
  return String(v);
}

/** float 표기: 정수값이면 .0 을 붙이고, 아니면 유효숫자를 정리한다. */
export function pyf(x: number): string {
  if (Number.isInteger(x)) return x.toFixed(1);
  return String(Number(x.toPrecision(10)));
}

export const V = (o: Record<string, unknown>): [string, string][] =>
  Object.entries(o).map(([k, v]) => [k, pyv(v)]);

export const code = (s: string): string[] => s.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n');

export class Builder {
  steps: Step[] = [];
  constructor(public code: string[]) {}
  s(line: number, note: string, extra: Partial<Step> = {}): this {
    this.steps.push({ line, note, ...extra });
    return this;
  }
  done(result?: string, after?: Trace['after']): Trace {
    return { code: this.code, steps: this.steps, result, after };
  }
}

export const STEP_GUARD = 200;
