export interface GradeGrid {
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  unitsPerSemester: number;
  totalUnits: number;
  students: StudentGrade[];
}

export interface StudentGrade {
  studentId: string;
  studentName: string;
  registrationNumber: string;
  unitGrades: { [unit: string]: number | null };
  semester1Average: number | null;
  semester2Average: number | null;
  annualAverage: number | null;
  recoveryGrade: number | null;
  finalGrade: number | null;
}

export interface SaveGradeEntry {
  studentId: string;
  unitGrades: { [unit: string]: number };
  recoveryGrade?: number;
}

export interface SaveGradesRequest {
  entries: SaveGradeEntry[];
}
