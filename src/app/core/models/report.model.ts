export interface DevelopmentReport {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  bimester: string;
  reportText: string;
  signatures: ReportSignature[];
  createdAt: string;
  updatedAt: string;
}

export interface ReportSignature {
  signedBy: string;
  role: string;
  signedAt: string;
}

export interface CreateReportRequest {
  studentId: string;
  bimester: number;
  reportText: string;
}
