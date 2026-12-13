import type { Profile, Result, Session } from '@/shared/types';

import { http } from './client';

export const SESSIONS_API = {
  create(result: Result) {
    return http<Profile>('sessions', 'POST', result);
  },
  remove(id: Session['id']) {
    return http<Profile>(`sessions/${encodeURIComponent(id)}`, 'DELETE');
  },
};
