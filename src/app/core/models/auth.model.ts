export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: AuthUser;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  schoolId?: string;
  schoolSlug?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export type UserRole = 'SuperAdmin' | 'Admin' | 'Coordinator' | 'Teacher' | 'Student';
