import type { SimDef } from './core';
import { Combinations, RobotManual } from './Extras';
import { TracePlayer } from './TracePlayer';
import { binding, boolean, branch, counter, functions, list, maxmin, quantifier } from './traces1';
import { debug, integer, mathSim, robot, whileSim } from './traces2';

/** curriculum.json 의 simulator 키 → trace 시뮬레이터 정의 */
export const TRACE_SIMS: Record<string, SimDef> = {
  binding,
  functions,
  branch,
  boolean,
  list,
  maxmin,
  counter,
  quantifier,
  while: whileSim,
  robot,
  integer,
  math: mathSim,
  debug,
};

export const SIM_IDS = [...Object.keys(TRACE_SIMS), 'combinations'];

export function SimulatorHost({ id }: { id: string }) {
  if (id === 'combinations') return <Combinations />;
  const sim = TRACE_SIMS[id];
  if (!sim) return <p className="alert warn">시뮬레이터 “{id}” 는 아직 구현되지 않았습니다.</p>;
  return (
    <>
      <TracePlayer sim={sim} />
      {id === 'robot' && <RobotManual />}
    </>
  );
}

export function simTitle(id: string): string {
  return id === 'combinations' ? '중첩 반복과 조합 탐색' : (TRACE_SIMS[id]?.title ?? id);
}
