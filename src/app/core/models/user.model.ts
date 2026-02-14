import { UserRole } from './auth.model';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  cpf?: string;
  phone?: string;
  dateOfBirth?: string;
  registrationNumber?: string;
  parentName?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  cpf?: string;
  phone?: string;
  dateOfBirth?: string;
  registrationNumber?: string;
  parentName?: string;
}
