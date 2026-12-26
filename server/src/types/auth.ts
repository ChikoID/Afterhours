export interface PublicUser {
  id: number;
  username: string;
  avatar: string | null;
}

export interface UserWithPassword extends PublicUser {
  password: string;
}

export interface Credentials {
  username: string;
  password: string;
}
