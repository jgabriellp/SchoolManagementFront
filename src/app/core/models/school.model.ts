export interface School {
  id: string;
  name: string;
  slug: string;
  cnpj: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  databaseName: string;
  isActive: boolean;
  plan: string;
  gradingConfig: GradingConfig;
  createdAt: string;
  updatedAt: string;
}

export interface GradingConfig {
  totalUnits: number;
  unitsPerSemester: number;
  minimumPassingGrade: number;
}

export interface CreateSchoolRequest {
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  adminEmail: string;
  adminPassword: string;
  adminFullName: string;
}

export interface UpdateSchoolRequest {
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  city: string;
  state: string;
}
