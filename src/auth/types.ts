export type CurrentUser = {
  authenticated: boolean;
  registrationPending: boolean;
  userId: number | null;
  nickname: string | null;
  isAdmin: boolean;
  adsEnabled: boolean;
  oauthProvider: 'GOOGLE' | 'APPLE' | 'GITHUB' | null;
  githubLogin: string | null;
  githubAvatarUrl: string | null;
  onboardingCompleted: boolean;
};
