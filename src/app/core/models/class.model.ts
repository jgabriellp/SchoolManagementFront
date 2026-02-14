export type ClassType = 'Infantil' | 'Fundamental';

export interface TeacherAssignment {
  teacherId: string;
  subjectId: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  type: ClassType;
  academicYearId: string;
  gradeLevel: string;
  shift: string;
  teacherAssignments: TeacherAssignment[];
  students: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateClassRequest {
  name: string;
  type: ClassType;
  academicYearId: string;
  gradeLevel: string;
  shift: string;
}

export interface AssignTeacherRequest {
  teacherId: string;
  subjectId: string;
}

export interface EnrollStudentsRequest {
  studentIds: string[];
}
