// 선택 기능: Supabase + Google 로그인으로 학습 기록을 기기 간에 동기화한다.
// 환경변수(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)가 없으면 꺼진 상태로, 앱은 기기 저장만으로 동작한다.
// 기록은 로그인한 사용자 본인의 행(progress 테이블, RLS)에만 저장된다.
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import { mergeProgress, sameProgress } from './merge';
import { getProgress, parseProgress, replaceProgress, subscribeProgress, type Progress } from './progress';
import { setRemoteReviews } from './review';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const TABLE = 'progress';
const DEBOUNCE_MS = 2500;

export const cloudConfigured = !!(URL_ && KEY);

export type CloudStatus = 'off' | 'signedOut' | 'syncing' | 'synced' | 'error';

export interface CloudState {
  status: CloudStatus;
  email: string | null;
  lastSync: number | null;
  error: string | null;
}

let state: CloudState = { status: cloudConfigured ? 'signedOut' : 'off', email: null, lastSync: null, error: null };
const listeners = new Set<() => void>();
const setState = (patch: Partial<CloudState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

// PKCE 흐름: 로그인 후 돌아올 때 인증 코드가 ?code= 로 오므로 해시 라우팅(#/...)과 충돌하지 않는다.
const client: SupabaseClient | null = cloudConfigured ? createClient(URL_!, KEY!, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } }) : null;

let session: Session | null = null;
let running = false;
let again = false;
let applying = false;
let timer: ReturnType<typeof setTimeout> | undefined;

async function syncNow(): Promise<void> {
  if (!client || !session) return;
  if (running) {
    again = true;
    return;
  }
  running = true;
  clearTimeout(timer);
  timer = undefined;
  setState({ status: 'syncing', error: null });
  try {
    const uid = session.user.id;
    const { data: row, error } = await client.from(TABLE).select('data').eq('user_id', uid).maybeSingle();
    if (error) throw new Error(error.message);
    let remote: Progress | null = null;
    if (row?.data) {
      try {
        remote = parseProgress(row.data);
      } catch {
        remote = null; // 형식이 맞지 않는 클라우드 기록은 무시하고 이 기기의 기록으로 덮어쓴다
      }
    }
    const local = getProgress();
    const merged = remote ? mergeProgress(local, remote) : local;
    if (!sameProgress(merged, local)) {
      applying = true;
      replaceProgress(merged);
      applying = false;
    }
    if (!remote || !sameProgress(merged, remote)) {
      const { error: upErr } = await client.from(TABLE).upsert({ user_id: uid, data: merged, updated_at: new Date().toISOString() });
      if (upErr) throw new Error(upErr.message);
    }
    setState({ status: 'synced', lastSync: Date.now() });
    void loadReviews();
  } catch (e) {
    setState({ status: 'error', error: (e as Error).message });
  } finally {
    applying = false;
    running = false;
    if (again) {
      again = false;
      schedule();
    }
  }
}

/** 본인에게 달린 모의고사 리뷰를 읽어 온다. 실패해도 동기화 상태에는 영향을 주지 않는다. */
async function loadReviews(): Promise<void> {
  if (!client || !session) return;
  const { data, error } = await client.from('reviews').select('data').eq('user_id', session.user.id);
  if (!error && data) setRemoteReviews(data.map((r) => r.data));
}

function schedule(): void {
  if (!session) return;
  clearTimeout(timer);
  timer = setTimeout(() => void syncNow(), DEBOUNCE_MS);
}

function setSession(s: Session | null): void {
  const was = session?.user.id;
  session = s;
  if (!s) {
    setState({ status: 'signedOut', email: null, lastSync: null, error: null });
    // 로그아웃하면 이 기기에 보관한 리뷰도 지운다. 처음 열 때의 "세션 없음" 에서는 지우지 않는다.
    if (was) setRemoteReviews(null);
    return;
  }
  setState({ email: s.user.email ?? null });
  // onAuthStateChange 콜백 안에서 바로 Supabase 를 호출하면 안 되므로 다음 틱으로 미룬다.
  if (was !== s.user.id) setTimeout(() => void syncNow(), 0);
}

/** 앱 시작 시 한 번 호출. 설정이 없으면 아무 일도 하지 않는다. */
export function initCloud(): void {
  if (!client) return;
  client.auth.onAuthStateChange((_event, s) => setSession(s));
  subscribeProgress(() => {
    if (!applying) schedule();
  });
  document.addEventListener('visibilitychange', () => {
    // 다른 기기에서 푼 기록을 화면에 돌아올 때 받아 오고, 화면을 떠날 때 밀린 변경을 올린다.
    if (document.visibilityState === 'visible' || timer !== undefined) void syncNow();
  });
  window.addEventListener('online', () => void syncNow());
}

export async function signInWithGoogle(): Promise<void> {
  if (!client) return;
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname },
  });
  if (error) setState({ status: 'error', error: error.message });
}

export async function signOut(): Promise<void> {
  if (!client) return;
  await syncNow();
  await client.auth.signOut();
}

export const syncCloud = (): void => void syncNow();

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function useCloud(): CloudState {
  return useSyncExternalStore(subscribe, () => state);
}

export function cloudStatusText(s: CloudState): string {
  switch (s.status) {
    case 'off':
      return '클라우드 동기화 꺼짐 (이 기기에만 저장)';
    case 'signedOut':
      return '로그인하지 않음 — 기록이 이 기기에만 저장됩니다';
    case 'syncing':
      return '동기화 중…';
    case 'synced':
      return `동기화됨 ${s.lastSync ? new Date(s.lastSync).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : ''}`;
    case 'error':
      return `동기화 실패: ${s.error ?? '알 수 없는 오류'} — 기록은 이 기기에 남아 있습니다`;
  }
}
