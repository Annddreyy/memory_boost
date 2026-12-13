import type { Profile, Settings } from '@/shared/types';

import { http } from './client';

export const PROFILE_API = {
  get() {
    return http<Profile | null>('profile', 'GET');
  },
  updateSettings(settings: Settings) {
    return http<Profile>('settings', 'POST', settings);
  },
};
