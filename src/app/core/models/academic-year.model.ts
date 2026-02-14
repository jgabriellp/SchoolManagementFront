export interface AcademicYear {
  id: string;
  year: number;
  totalSchoolDays: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAcademicYearRequest {
  year: number;
  totalSchoolDays: number;
  startDate: string;
  endDate: string;
}
