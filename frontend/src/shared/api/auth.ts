import type { Credentials, Profile } from '@/shared/types';

import { http } from './client';

export const AUTH_API = {
  login(credentials: Pick<Credentials, 'email' | 'password'>) {
    return http<Profile>('login', 'POST', credentials);
  },
  register(credentials: Credentials) {
    return http<Profile>('register', 'POST', credentials);
  },
  logout() {
    return http<null>('logout', 'POST');
  },
  demo() {
    return http<Profile>('demo', 'POST');
  },
};
