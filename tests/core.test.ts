import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/content/lessons';
import { PROBLEMS_RAW, chapters, exams, findFloatProblems, getExam, getProblem, problems, pyRepr, validateContent, expectedText, isPublicTest } from '../src/lib/content';
import { createSession, formatClock, isExpired, remainingMs, submitSession } from '../src/lib/exam';
import { addDays, daysBetween, emptyProgress, getProgress, kstDate, parseProgress, problemStatus, replaceProgress, type Attempt } from '../src/lib/progress';
import { recommend } from '../src/lib/recommend';
import { enumeratePairs, enumerateTriples, pairsByFormula } from '../src/sim/combos';
import type { Trace } from '../src/sim/core';
import { RobotError, frontIsClear, makeWorld, move, onBeeper, pickBeeper, turnLeft } from '../src/sim/robotWorld';
import { SIM_IDS, TRACE_SIMS } from '../src/sim/registry';

const build = (sim: string, scenario: string, values: Record<string, string> = {}): Trace => {
  const sc = TRACE_SIMS[sim].scenarios.find((s) => s.id === scenario)!;
  return sc.build({ ...Object.fromEntries(sc.fields.map((f) => [f.key, f.def])), ...values });
};
const lastNote = (t: Trace) => t.steps[t.steps.length - 1];

describe('content', () => {
  it('데이터 무결성: 15챕터 / 60문제 / 3시험, ID 참조 일치', () => {
    expect(validateContent()).toEqual([]);
    expect(chapters).toHaveLength(15);
    expect(problems).toHaveLength(60);
    expect(exams).toHaveLength(3);
    for (const e of exams) expect(e.items.reduce((s, i) => s + i.points, 0)).toBe(100);
  });
  it('모든 문제의 출처는 자체 제작으로 표기되어 있다', () => {
    expect(problems.every((p) => p.source === 'original_practice')).toBe(true);
    expect(exams.every((e) => e.source === 'original_mock_not_official')).toBe(true);
  });
  it('float 기대값을 원문에서 구분한다', () => {
    const f = findFloatProblems(PROBLEMS_RAW);
    expect(f.has('P02-01')).toBe(true);
    expect(f.has('P13-02')).toBe(true);
    expect(f.has('P01-01')).toBe(false);
    const p = getProblem('P02-01')!;
    expect(expectedText(p, p.examples[0])).toBe('9.0');
  });
  it('Python 리터럴 표기', () => {
    expect(pyRepr([1, [true, null], false])).toBe('[1, [True, None], False]');
  });
  it('모든 문제의 예시는 테스트에 포함된다(공개 테스트)', () => {
    for (const p of problems) expect(p.tests.some((t) => isPublicTest(p, t))).toBe(true);
  });
  it('모든 챕터에 수업 내용과 구현된 시뮬레이터가 있다', () => {
    for (const c of chapters) {
      expect(LESSONS[c.id], c.id).toBeDefined();
      if (c.simulator) expect(SIM_IDS, c.id).toContain(c.simulator);
    }
    expect(SIM_IDS.length).toBeGreaterThanOrEqual(10);
  });
});

describe('simulators', () => {
  it('모든 시나리오가 기본 입력으로 유효한 trace 를 만든다', () => {
    for (const sim of Object.values(TRACE_SIMS))
      for (const sc of sim.scenarios) {
        const t = sc.build(Object.fromEntries(sc.fields.map((f) => [f.key, f.def])));
        expect(t.steps.length, `${sim.id}/${sc.id}`).toBeGreaterThan(1);
        for (const s of t.steps) {
          expect(s.line).toBeGreaterThanOrEqual(0);
          expect(s.line).toBeLessThanOrEqual(t.code.length);
        }
      }
  });
  it('maximum: 기본 예시는 12, 음수만 있어도 옳다, 빈 리스트는 IndexError', () => {
    expect(build('maxmin', 'max').result).toBe('maximum = 12');
    expect(build('maxmin', 'max', { values: '-5, -2, -7' }).result).toBe('maximum = -2');
    expect(build('maxmin', 'max', { values: '-5, -2, -7', mode: 'min' }).result).toBe('minimum = -7');
    const empty = build('maxmin', 'max', { values: '' });
    expect(lastNote(empty).warn).toContain('IndexError');
  });
  it('quantifier: 빈 리스트에서 exists=False, forall=True, 그리고 조기 반환', () => {
    expect(build('quantifier', 'q', { kind: 'exists', values: '' }).result).toBe('exists = False');
    expect(build('quantifier', 'q', { kind: 'forall', values: '' }).result).toBe('forall = True');
    const early = build('quantifier', 'q', { kind: 'exists', pred: 'neg', values: '3, -1, 5, 6' });
    expect(early.result).toContain('인덱스 1 에서 종료');
    expect(early.steps.some((s) => s.note.includes('v = 5'))).toBe(false);
    expect(build('quantifier', 'q', { kind: 'forall', pred: 'even', values: '2, 4, 7, 8' }).result).toContain('forall = False');
  });
  it('counter / list 순회', () => {
    expect(build('counter', 'count', { values: '6, 3, 8, -4, 5, 0', pred: 'even' }).result).toBe('count = 4');
    expect(build('counter', 'count', { values: '' }).result).toBe('count = 0');
    expect(build('list', 'traverse', { values: '3, -1, 4, 1' }).result).toBe('total = 7');
    expect(lastNote(build('list', 'index', { values: '1, 2', i: '2' })).warn).toContain('IndexError');
  });
  it('while: 정상 종료와 무한 루프 가드', () => {
    expect(build('while', 'digits', { n: '4096' }).result).toBe('count = 4');
    expect(build('while', 'digits', { n: '0' }).result).toBe('count = 0');
    expect(build('while', 'halve', { n: '37' }).result).toBe('steps = 5');
    const inf = build('while', 'infinite', { n: '25' });
    expect(inf.steps.length).toBeLessThan(60);
    expect(lastNote(inf).warn).toContain('무한 루프');
  });
  it('정수 연산: 자릿수, 약수, gcd', () => {
    expect(build('integer', 'digits', { n: '5073' }).result).toContain('3, 7, 0, 5');
    expect(build('integer', 'divisors', { n: '12' }).result).toBe('[1, 2, 3, 4, 6, 12] (6개)');
    expect(build('integer', 'gcd', { a: '48', b: '18' }).result).toBe('gcd = 6');
    expect(build('integer', 'gcd', { a: '17', b: '5' }).result).toBe('gcd = 1');
  });
  it('수학 모델, 분기, Boolean', () => {
    expect(build('math', 'exact').result).toBe('x(1) = 5.0');
    expect(build('branch', 'region', { x: '-2', y: '5' }).result).toBe('region(-2, 5) = 2');
    expect(build('branch', 'region', { x: '0', y: '5' }).result).toBe('region(0, 5) = 0');
    expect(build('branch', 'short', { d: '0', order: 'unsafe' }).result).toContain('ZeroDivisionError');
    expect(build('branch', 'short', { d: '0', order: 'safe' }).result).toBe('False');
    expect(build('boolean', 'leap', { y: '1900' }).result).toBe('is_leap(1900) = False');
    expect(build('boolean', 'leap', { y: '2000' }).result).toBe('is_leap(2000) = True');
    expect(build('functions', 'nested', { x: '3' }).result).toBe('result = 15');
  });
  it('디버그: 버그 코드는 기대값과 다르고 수정 코드는 일치한다', () => {
    for (const id of ['offbyone', 'init', 'return', 'reset']) {
      expect(build('debug', id, { ver: 'bug' }).result, id).toContain('불일치');
      expect(build('debug', id, { ver: 'fix' }).result, id).toContain('— 일치');
    }
  });
  it('잘못된 입력은 오류로 거부한다', () => {
    expect(() => build('maxmin', 'max', { values: '1, a' })).toThrow();
    expect(() => build('integer', 'divisors', { n: '0' })).toThrow();
  });
});

describe('robot', () => {
  it('벽과 격자 밖으로는 이동할 수 없다', () => {
    const w = makeWorld({ x: 4, y: 0 });
    expect(frontIsClear(w)).toBe(false);
    expect(() => move(w)).toThrow(RobotError);
    const blocked = makeWorld({ walls: ['1,0'] });
    expect(frontIsClear(blocked)).toBe(false);
    expect(() => move(blocked)).toThrow(RobotError);
  });
  it('좌회전 4번이면 원래 방향, 방향에 따라 좌표가 바뀐다', () => {
    let w = makeWorld({ x: 2, y: 2 });
    w = move(turnLeft(w));
    expect([w.x, w.y, w.dir]).toEqual([2, 3, 1]);
    for (let i = 0; i < 3; i++) w = turnLeft(w);
    expect(w.dir).toBe(0);
  });
  it('beeper 수집', () => {
    let w = makeWorld({ beepers: { '0,0': 2 } });
    expect(onBeeper(w)).toBe(true);
    w = pickBeeper(pickBeeper(w));
    expect(w.bag).toBe(2);
    expect(onBeeper(w)).toBe(false);
    expect(() => pickBeeper(w)).toThrow(RobotError);
  });
  it('시나리오: 벽까지 직진, beeper 줍기, 불법 동작', () => {
    expect(build('robot', 'wall', { wall: '3' }).result).toContain('위치 (2, 2)');
    expect(build('robot', 'beeper', { cells: '1, 2, 4' }).result).toContain('주운 beeper 3개');
    expect(build('robot', 'illegal', { n: '6' }).result).toContain('오류로 중단');
    expect(build('robot', 'square', { side: '3' }).result).toContain('위치 (0, 0), 방향 E');
  });
});

describe('combinations', () => {
  it('n=7, s=8: a<b 는 3쌍, a!=b 는 6쌍(중복 포함), 식으로 구해도 3', () => {
    const lt = enumeratePairs(7, 8, 'lt');
    expect(lt.hits).toEqual([[1, 7], [2, 6], [3, 5]]);
    expect(lt.candidates).toBe(21);
    expect(enumeratePairs(7, 8, 'neq').hits).toHaveLength(6);
    expect(pairsByFormula(7, 8).count).toBe(3);
  });
  it('삼중항은 문제은행 예시와 일치한다', () => {
    expect(enumerateTriples(6, 10).triples).toHaveLength(3);
    expect(enumerateTriples(3, 6).triples).toEqual([[1, 2, 3]]);
  });
});

describe('exam timer', () => {
  const exam = getExam('E01')!;
  it('남은 시간, 만료, 표시 형식', () => {
    const s = createSession(exam, 90, 1_000_000);
    expect(remainingMs(s, 1_000_000)).toBe(90 * 60_000);
    expect(remainingMs(s, 1_000_000 + 30 * 60_000)).toBe(60 * 60_000);
    expect(isExpired(s, s.deadline - 1)).toBe(false);
    expect(isExpired(s, s.deadline)).toBe(true);
    expect(remainingMs(s, s.deadline + 5000)).toBe(0);
    expect(formatClock(90 * 60_000)).toBe('1:30:00');
    expect(formatClock(59_500)).toBe('01:00');
  });
  it('세션은 저장소에서 복원되고, 만료 후 제출하면 마감 시각으로 닫힌다', () => {
    const s = createSession(exam, 90, 1_000_000);
    s.answers['P01-03'] = 'def ceil_div(a, b):\n    return (a + b - 1) // b';
    const p = emptyProgress();
    p.examSessions.push(s);
    // 새로고침을 흉내: 직렬화 → 검증 → 복원
    replaceProgress(parseProgress(JSON.parse(JSON.stringify(p))));
    const restored = getProgress().examSessions[0];
    expect(restored.deadline).toBe(s.deadline);
    expect(restored.answers['P01-03']).toContain('ceil_div');
    submitSession(s.id, exam, s.deadline + 60_000);
    const after = getProgress();
    expect(after.examSessions[0].submittedAt).toBe(s.deadline);
    expect(after.attempts).toHaveLength(exam.items.length);
    expect(after.attempts.every((a) => a.mode === 'exam' && a.score === null)).toBe(true);
    expect(after.attempts.find((a) => a.problemId === 'P01-03')!.answer).toContain('ceil_div');
    // 이미 제출한 세션은 다시 제출되지 않는다
    submitSession(s.id, exam, s.deadline + 120_000);
    expect(getProgress().attempts).toHaveLength(exam.items.length);
  });
});

describe('progress', () => {
  const attempt = (over: Partial<Attempt>): Attempt => ({
    id: 'a1', problemId: 'P06-01', mode: 'practice', answer: 'x', plan: '', startedAt: 1, submittedAt: 2, hintsUsed: 0, solutionViewed: false,
    auto: { passed: 2, total: 2 }, selfCorrect: null, score: null, maxScore: 10, errorTags: [], independent: true, ...over,
  });
  it('내보내기 → 가져오기 왕복', () => {
    const p = emptyProgress();
    p.attempts.push(attempt({}));
    p.completedLessons.push('CH06');
    const back = parseProgress(JSON.parse(JSON.stringify(p)));
    expect(back).toEqual(p);
  });
  it('형식이 틀린 파일은 거부한다', () => {
    expect(() => parseProgress(null)).toThrow();
    expect(() => parseProgress({ schemaVersion: 99, attempts: [], completedLessons: [] })).toThrow();
    expect(() => parseProgress({ schemaVersion: 1, attempts: [{ id: 1 }], completedLessons: [] })).toThrow();
    expect(() => parseProgress({ schemaVersion: 1, attempts: 'x', completedLessons: [] })).toThrow();
  });
  it('문제 상태: 독립 해결과 도움 받은 해결을 구분한다', () => {
    const p = emptyProgress();
    expect(problemStatus(p, 'P06-01')).toBe('new');
    p.attempts.push(attempt({ auto: { passed: 1, total: 2 }, independent: false }));
    expect(problemStatus(p, 'P06-01')).toBe('attempted');
    p.attempts.push(attempt({ id: 'a2', hintsUsed: 2, independent: false }));
    expect(problemStatus(p, 'P06-01')).toBe('helped');
    p.attempts.push(attempt({ id: 'a3' }));
    expect(problemStatus(p, 'P06-01')).toBe('independent');
  });
  it('날짜 계산과 추천', () => {
    expect(daysBetween('2026-12-05', '2026-12-19')).toBe(14);
    expect(addDays('2026-12-30', 2)).toBe('2027-01-01');
    expect(kstDate(Date.UTC(2026, 11, 18, 15, 30))).toBe('2026-12-19');
    const p = emptyProgress();
    p.attempts.push(attempt({ auto: { passed: 0, total: 2 }, independent: false }));
    p.retry['P06-01'] = '2026-12-01';
    const recs = recommend(p, '2026-12-05');
    expect(recs).toHaveLength(3);
    expect(recs[0].id).toBe('P06-01');
    expect(new Set(recs.map((r) => r.chapter)).size).toBe(3);
  });
});
