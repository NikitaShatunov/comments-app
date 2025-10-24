import { profile } from 'console';
import { selectProfile } from './select-profile';

export const selectUser = {
  id: true,
  name: true,
  email: true,
  profile: selectProfile,
};
