import type { Viz } from './core';
import { DIR_ARROW, DIR_NAME, cellKey, type World } from './robotWorld';

export function RobotGrid({ world }: { world: World }) {
  const rows = [];
  for (let y = world.h - 1; y >= 0; y--) {
    const cells = [];
    for (let x = 0; x < world.w; x++) {
      const k = cellKey(x, y);
      const wall = world.walls.includes(k);
      const beepers = world.beepers[k] ?? 0;
      const here = world.x === x && world.y === y;
      const label = `(${x}, ${y})` + (wall ? ' 벽' : '') + (beepers ? ` beeper ${beepers}개` : '') + (here ? ` 로봇, 방향 ${DIR_NAME[world.dir]}` : '');
      cells.push(
        <div key={k} className={`rcell${wall ? ' wall' : ''}${here ? ' here' : ''}`} role="gridcell" aria-label={label} title={label}>
          {wall && <span className="rwall">벽</span>}
          {beepers > 0 && <span className="rbeeper">●{beepers}</span>}
          {here && <span className="rbot">{DIR_ARROW[world.dir]}</span>}
        </div>,
      );
    }
    rows.push(
      <div key={y} className="rrow" role="row">
        <span className="raxis">{y}</span>
        {cells}
      </div>,
    );
  }
  return (
    <div className="robot">
      <div className="rgrid" role="grid" aria-label="로봇 격자">
        {rows}
        <div className="rrow">
          <span className="raxis">y/x</span>
          {Array.from({ length: world.w }, (_, x) => (
            <span key={x} className="raxis rx">
              {x}
            </span>
          ))}
        </div>
      </div>
      <p className="muted small">
        로봇 ({world.x}, {world.y}) · 방향 {DIR_NAME[world.dir]} · 주운 beeper {world.bag}개
      </p>
    </div>
  );
}

export function VizView({ viz }: { viz: Viz }) {
  switch (viz.kind) {
    case 'array': {
      const ptr = new Map<number, string[]>();
      Object.entries(viz.pointers ?? {}).forEach(([name, idx]) => ptr.set(idx, [...(ptr.get(idx) ?? []), name]));
      return (
        <div className="viz">
          <div className="viz-title">{viz.name}{viz.values.length === 0 ? ' = [] (빈 리스트)' : ''}</div>
          <div className="arr">
            {viz.values.map((v, i) => (
              <div key={i} className={`acell${ptr.has(i) ? ' cur' : ''}${viz.hl?.includes(i) ? ' hit' : ''}`}>
                <span className="aidx">{i}</span>
                <span className="aval">{v}</span>
                <span className="aptr">{ptr.get(i)?.join(', ') ?? ' '}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    case 'frames':
      return (
        <div className="viz">
          <div className="viz-title">call stack (아래가 먼저 호출됨)</div>
          <div className="frames">
            {[...viz.frames].reverse().map((f, i) => (
              <div key={viz.frames.length - i} className={`frame${i === 0 ? ' top' : ''}`}>
                <div className="frame-name">
                  {f.name} frame{i === 0 ? ' ← 실행 중' : ''}
                </div>
                {f.locals.length === 0 ? (
                  <div className="muted small">(이름 없음)</div>
                ) : (
                  f.locals.map(([k, v]) => (
                    <div key={k} className="kv">
                      <code>{k}</code>
                      <code>{v}</code>
                    </div>
                  ))
                )}
              </div>
            ))}
          </div>
        </div>
      );
    case 'bindings':
      return (
        <div className="viz">
          <div className="viz-title">name → object</div>
          <div className="bindings">
            {viz.objects.map((o) => (
              <div key={o.id} className="bobj">
                <div className="bnames">
                  {viz.names.filter(([, id]) => id === o.id).map(([n]) => (
                    <code key={n} className="bname">
                      {n}
                    </code>
                  ))}
                  {viz.names.every(([, id]) => id !== o.id) && <span className="muted small">(가리키는 이름 없음)</span>}
                </div>
                <span aria-hidden="true">→</span>
                <div className="bbox">
                  <span className="muted small">
                    객체 #{o.id} · {o.type}
                  </span>
                  <code>{o.value}</code>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    case 'table':
      return (
        <div className="viz">
          {viz.title && <div className="viz-title">{viz.title}</div>}
          <div className="table-wrap">
            <table className="tbl mono">
              <thead>
                <tr>
                  {viz.head.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {viz.rows.length === 0 && (
                  <tr>
                    <td colSpan={viz.head.length} className="muted">
                      (아직 없음)
                    </td>
                  </tr>
                )}
                {viz.rows.map((r, i) => (
                  <tr key={i} className={i === viz.hlRow ? 'hl' : ''}>
                    {r.map((c, j) => (
                      <td key={j}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case 'robot':
      return (
        <div className="viz">
          <RobotGrid world={viz.world} />
        </div>
      );
  }
}
