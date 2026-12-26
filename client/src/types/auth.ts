export interface AuthUser {
  id: number;
  username: string;
  avatar: string | null;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  user: AuthUser;
}
