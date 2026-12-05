// 선택 기능: 실제 Python(Pyodide)을 Web Worker 안에서 실행해 반환값과 타입을 검사한다.
// - 네트워크 필요: Pyodide 런타임을 CDN 에서 내려받는다(첫 실행 시 수 MB).
// - 메인 스레드에서 학생 코드를 실행하지 않는다. 시간 초과 시 Worker 를 종료하고 새로 만든다.
// - 완전한 보안 샌드박스가 아니다. 개인 학습용으로 자기 코드를 돌리는 용도.
import { useSyncExternalStore } from 'react';
import { PROBLEMS_RAW } from './content';

export const PYODIDE_VERSION = '0.26.4';
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/pyodide.js`;
const LOAD_TIMEOUT_MS = 90_000;
const RUN_TIMEOUT_MS = 6_000;

export type PyStatus = 'idle' | 'loading' | 'ready' | 'running' | 'unavailable';

export interface TestResult {
  ok: boolean;
  public: boolean;
  call: string;
  expected: string;
  got?: string;
  error?: string;
}

export interface GradeResult {
  compileError: string | null;
  results: TestResult[];
  stdout: string;
  passed: number;
  total: number;
}

const HARNESS = `
import json, math, sys

class _Cap:
    def __init__(self, limit):
        self.parts = []; self.size = 0; self.limit = limit
    def write(self, s):
        s = str(s)
        if self.size < self.limit:
            self.parts.append(s[: self.limit - self.size])
        self.size += len(s)
        return len(s)
    def flush(self):
        pass
    def value(self):
        out = ''.join(self.parts)
        return out + ('\\n...(출력이 잘렸습니다)' if self.size > self.limit else '')

def _same(got, exp):
    if isinstance(exp, float):
        return isinstance(got, (int, float)) and not isinstance(got, bool) and math.isclose(got, exp, rel_tol=1e-9, abs_tol=1e-9)
    if isinstance(exp, list):
        return type(got) is list and len(got) == len(exp) and all(_same(g, e) for g, e in zip(got, exp))
    return type(got) is type(exp) and got == exp

_BANK = None

def _grade(raw, pid, fname, code, scope):
    global _BANK
    if _BANK is None:
        _BANK = {p['id']: p for p in json.loads(raw)['problems']}
    prob = _BANK[pid]
    public = [json.dumps(e['args']) for e in prob['examples']]
    tests = prob['tests']
    if scope == 'examples':
        tests = [t for t in tests if json.dumps(t['args']) in public]
    res = {'compileError': None, 'results': [], 'stdout': ''}
    cap = _Cap(4000)
    old = sys.stdout
    sys.stdout = cap
    try:
        ns = {'__name__': '__answer__'}
        try:
            exec(compile(code, '<answer>', 'exec'), ns)
            f = ns.get(fname)
            if not callable(f):
                res['compileError'] = '함수 ' + fname + ' 의 정의를 찾을 수 없습니다. 시그니처를 그대로 사용했는지 확인하세요.'
        except BaseException as e:
            line = getattr(e, 'lineno', None)
            res['compileError'] = type(e).__name__ + ': ' + str(e) + ((' (line ' + str(line) + ')') if line else '')
            f = None
        if res['compileError'] is None:
            for t in tests:
                args = json.loads(json.dumps(t['args']))
                item = {
                    'public': json.dumps(t['args']) in public,
                    'call': fname + '(' + ', '.join(repr(a) for a in t['args']) + ')',
                    'expected': repr(t['expected']),
                }
                try:
                    got = f(*args)
                    item['ok'] = bool(_same(got, t['expected']))
                    item['got'] = repr(got)[:300]
                except BaseException as e:
                    item['ok'] = False
                    item['error'] = type(e).__name__ + ': ' + str(e)[:300]
                res['results'].append(item)
    finally:
        sys.stdout = old
    res['stdout'] = cap.value()
    return json.dumps(res)
`;

const WORKER_SRC = `
let pyReady = null;
let raw = '';
function boot() {
  importScripts(${JSON.stringify(PYODIDE_URL)});
  return self.loadPyodide().then((py) => {
    py.runPython(${JSON.stringify(HARNESS)});
    // 학생 코드가 네트워크에 접근할 통로를 최소화한다(완전한 차단은 아님).
    try { self.fetch = undefined; self.XMLHttpRequest = undefined; self.WebSocket = undefined; } catch (e) {}
    return py;
  });
}
self.onmessage = async (ev) => {
  const m = ev.data;
  if (m.type === 'init') {
    raw = m.raw;
    try { pyReady = boot(); await pyReady; self.postMessage({ type: 'ready' }); }
    catch (e) { self.postMessage({ type: 'loaderror', message: String(e && e.message || e) }); }
    return;
  }
  if (m.type === 'grade') {
    try {
      const py = await pyReady;
      self.postMessage({ type: 'started', id: m.id });
      const grade = py.globals.get('_grade');
      const out = grade(raw, m.pid, m.fname, m.code, m.scope);
      self.postMessage({ type: 'done', id: m.id, json: out });
    } catch (e) {
      self.postMessage({ type: 'error', id: m.id, message: String(e && e.message || e) });
    }
  }
};
`;

let worker: Worker | null = null;
let status: PyStatus = 'idle';
let statusDetail = '';
let readyPromise: Promise<void> | null = null;
let current: { id: number; reject: (e: Error) => void } | null = null;
let seq = 0;
const listeners = new Set<() => void>();

function setStatus(s: PyStatus, detail = ''): void {
  status = s;
  statusDetail = detail;
  listeners.forEach((l) => l());
}

function dispose(): void {
  worker?.terminate();
  worker = null;
  readyPromise = null;
}

function ensureWorker(): Promise<void> {
  if (readyPromise) return readyPromise;
  setStatus('loading');
  readyPromise = new Promise<void>((resolve, reject) => {
    let w: Worker;
    try {
      const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
      w = new Worker(url);
    } catch (e) {
      setStatus('unavailable', (e as Error).message);
      reject(new Error('unavailable'));
      return;
    }
    worker = w;
    const timer = setTimeout(() => fail('Python 런타임을 내려받지 못했습니다(시간 초과).'), LOAD_TIMEOUT_MS);
    const fail = (msg: string) => {
      clearTimeout(timer);
      dispose();
      setStatus('unavailable', msg);
      reject(new Error('unavailable'));
    };
    w.addEventListener('message', (ev: MessageEvent) => {
      if (ev.data.type === 'ready') {
        clearTimeout(timer);
        setStatus('ready');
        resolve();
      } else if (ev.data.type === 'loaderror') {
        fail(`Python 런타임 로드 실패: ${ev.data.message}`);
      }
    });
    w.addEventListener('error', () => fail('Python 런타임 로드 실패(네트워크 연결을 확인하세요).'));
    w.postMessage({ type: 'init', raw: PROBLEMS_RAW });
  });
  readyPromise.catch(() => undefined);
  return readyPromise;
}

/** 답안을 실제 Python 으로 실행해 채점한다. 실패 시 Error('unavailable'|'timeout'|'cancelled'|'busy'|기타). */
export async function grade(
  pid: string,
  fname: string,
  code: string,
  scope: 'examples' | 'all',
): Promise<GradeResult> {
  if (current) throw new Error('busy');
  await ensureWorker();
  if (current) throw new Error('busy');
  const w = worker;
  if (!w) throw new Error('unavailable');
  const id = ++seq;
  return new Promise<GradeResult>((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      clearTimeout(timer);
      w.removeEventListener('message', onMsg);
      current = null;
    };
    const onMsg = (ev: MessageEvent) => {
      const m = ev.data;
      if (m.id !== id) return;
      if (m.type === 'started') {
        timer = setTimeout(() => {
          finish();
          dispose();
          setStatus('idle');
          reject(new Error('timeout'));
        }, RUN_TIMEOUT_MS);
      } else if (m.type === 'done') {
        finish();
        setStatus('ready');
        const r = JSON.parse(m.json) as Omit<GradeResult, 'passed' | 'total'>;
        resolve({ ...r, passed: r.results.filter((x) => x.ok).length, total: r.results.length });
      } else if (m.type === 'error') {
        finish();
        setStatus('ready');
        reject(new Error(m.message));
      }
    };
    current = {
      id,
      reject: (e) => {
        finish();
        reject(e);
      },
    };
    w.addEventListener('message', onMsg);
    setStatus('running');
    w.postMessage({ type: 'grade', id, pid, fname, code, scope });
  });
}

/** 실행 중인 채점을 취소한다(Worker 종료 후 다음 실행 때 새로 만든다). */
export function cancelRun(): void {
  const c = current;
  dispose();
  setStatus('idle');
  c?.reject(new Error('cancelled'));
}

export function pyErrorMessage(e: unknown): string {
  const m = (e as Error).message;
  if (m === 'timeout') return `실행이 ${RUN_TIMEOUT_MS / 1000}초 안에 끝나지 않아 중단했습니다. 반복문의 종료 조건을 확인하세요.`;
  if (m === 'cancelled') return '실행을 취소했습니다.';
  if (m === 'busy') return '다른 실행이 진행 중입니다.';
  if (m === 'unavailable') return statusDetail || 'Python 실행을 사용할 수 없습니다.';
  return `실행 오류: ${m}`;
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function usePyStatus(): { status: PyStatus; detail: string } {
  const s = useSyncExternalStore(subscribe, () => status);
  return { status: s, detail: statusDetail };
}

export const PY_STATUS_LABEL: Record<PyStatus, string> = {
  idle: 'Python 실행: 대기 (첫 실행 때 런타임을 내려받음 · 네트워크 필요)',
  loading: 'Python 런타임 내려받는 중…',
  ready: 'Python 실행: 준비됨',
  running: 'Python 실행 중…',
  unavailable: 'Python 실행: 사용 불가',
};
