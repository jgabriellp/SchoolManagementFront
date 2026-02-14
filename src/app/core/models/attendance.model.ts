export type AttendanceStatus = 'Present' | 'Absent' | 'Justified';

export interface AttendanceGrid {
  classId: string;
  className: string;
  month: number;
  year: number;
  students: StudentAttendance[];
}

export interface StudentAttendance {
  studentId: string;
  studentName: string;
  registrationNumber: string;
  days: { [day: string]: AttendanceStatus };
  totalPresences: number;
  totalAbsences: number;
  totalJustified: number;
}

export interface SaveAttendanceEntry {
  studentId: string;
  status: AttendanceStatus;
}

export interface SaveAttendanceRequest {
  day: number;
  month: number;
  year: number;
  entries: SaveAttendanceEntry[];
}

export interface AnnualAttendanceSummary {
  studentId: string;
  studentName: string;
  totalPresences: number;
  totalAbsences: number;
  totalJustified: number;
  totalSchoolDays: number;
  attendancePercentage: number;
}
