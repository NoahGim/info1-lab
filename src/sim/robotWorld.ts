// Toy Robot 격자 모델. 좌표: x 는 오른쪽으로, y 는 위로 증가. 방향: E=0, N=1, W=2, S=3.
// 학교에서 실제로 쓰는 로봇 API 는 확인되지 않았다. 여기의 함수 이름은 예시 API 다.

export interface World {
  w: number;
  h: number;
  x: number;
  y: number;
  dir: 0 | 1 | 2 | 3;
  /** 들어갈 수 없는 칸 "x,y" */
  walls: string[];
  /** 칸 "x,y" 에 놓인 beeper 수 */
  beepers: Record<string, number>;
  /** 로봇이 주운 beeper 수 */
  bag: number;
}

export class RobotError extends Error {}

export const DIR_NAME = ['E(동)', 'N(북)', 'W(서)', 'S(남)'] as const;
export const DIR_ARROW = ['▶', '▲', '◀', '▼'] as const;
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

export const cellKey = (x: number, y: number) => `${x},${y}`;

export function makeWorld(init: Partial<World> = {}): World {
  return { w: 5, h: 5, x: 0, y: 0, dir: 0, walls: [], beepers: {}, bag: 0, ...init };
}

export function frontCell(w: World): [number, number] {
  return [w.x + DX[w.dir], w.y + DY[w.dir]];
}

export function frontIsClear(w: World): boolean {
  const [nx, ny] = frontCell(w);
  if (nx < 0 || ny < 0 || nx >= w.w || ny >= w.h) return false;
  return !w.walls.includes(cellKey(nx, ny));
}

export function move(w: World): World {
  if (!frontIsClear(w)) throw new RobotError('move(): 앞이 벽 또는 격자 밖이라 이동할 수 없다.');
  const [x, y] = frontCell(w);
  return { ...w, x, y };
}

export function turnLeft(w: World): World {
  return { ...w, dir: ((w.dir + 1) % 4) as World['dir'] };
}

export function onBeeper(w: World): boolean {
  return (w.beepers[cellKey(w.x, w.y)] ?? 0) > 0;
}

export function pickBeeper(w: World): World {
  if (!onBeeper(w)) throw new RobotError('pick_beeper(): 현재 칸에 beeper 가 없다.');
  const k = cellKey(w.x, w.y);
  const beepers = { ...w.beepers, [k]: w.beepers[k] - 1 };
  if (beepers[k] === 0) delete beepers[k];
  return { ...w, beepers, bag: w.bag + 1 };
}

export function describe(w: World): string {
  return `위치 (${w.x}, ${w.y}), 방향 ${DIR_NAME[w.dir]}, 주운 beeper ${w.bag}개`;
}
