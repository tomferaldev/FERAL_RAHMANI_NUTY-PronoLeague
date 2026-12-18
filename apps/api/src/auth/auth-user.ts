/** L'utilisateur connecté tel que le voient les controllers (@CurrentUser()) : jamais de hash. */
export interface AuthUser {
  id: number;
  username: string;
  isAdmin: boolean;
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
    refreshTokens: false;
  }
}
