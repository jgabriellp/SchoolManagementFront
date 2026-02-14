export interface CurriculumArea {
  id: string;
  name: string;
  displayOrder: number;
  isActive: boolean;
}

export interface CreateCurriculumAreaRequest {
  name: string;
  displayOrder: number;
}

export interface Subject {
  id: string;
  name: string;
  curriculumAreaId: string;
  curriculumAreaName: string;
  annualWorkloadHours: number;
  displayOrder: number;
  isActive: boolean;
}

export interface CreateSubjectRequest {
  name: string;
  curriculumAreaId: string;
  annualWorkloadHours: number;
  displayOrder: number;
}
