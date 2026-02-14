import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DevelopmentReport, CreateReportRequest, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly API = `${environment.apiUrl}/classes`;

  constructor(private http: HttpClient) {}

  getReports(classId: string, bimester: number): Observable<DevelopmentReport[]> {
    const params = new HttpParams().set('bimester', bimester);
    return this.http.get<ApiResponse<DevelopmentReport[]>>(`${this.API}/${classId}/reports`, { params }).pipe(map(res => res.data));
  }

  createOrUpdate(classId: string, data: CreateReportRequest): Observable<DevelopmentReport> {
    return this.http.post<ApiResponse<DevelopmentReport>>(`${this.API}/${classId}/reports`, data).pipe(map(res => res.data));
  }

  sign(classId: string, reportId: string): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${this.API}/${classId}/reports/${reportId}/sign`, {}).pipe(map(() => void 0));
  }
}
