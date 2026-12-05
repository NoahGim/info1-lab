import { useSyncExternalStore } from 'react';

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getPath = () => window.location.hash.replace(/^#/, '') || '/';

/** 해시 라우팅: 정적 호스팅·단일 HTML 어디서나 동작한다. */
export function usePath(): string {
  return useSyncExternalStore(subscribe, getPath);
}

export function go(path: string): void {
  window.location.hash = path;
}
