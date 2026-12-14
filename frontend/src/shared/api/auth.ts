import type { Credentials, Profile } from '@/shared/types';

import { http } from './client';

export const AUTH_API = {
  login(credentials: Pick<Credentials, 'email' | 'password'>) {
    return http<Profile>('login', 'POST', credentials);
  },
  register(credentials: Credentials) {
    return http<Profile>('register', 'POST', credentials);
  },
  changePassword(password: string, newPassword: string) {
    return http<Profile>('password', 'POST', { password, newPassword });
  },
  deleteAccount(password: string) {
    return http<null>('delete-account', 'POST', { password });
  },
  report(message: string) {
    return http<Profile>('reports', 'POST', { message });
  },
  logout() {
    return http<null>('logout', 'POST');
  },
  demo() {
    return http<Profile>('demo', 'POST');
  },
};
