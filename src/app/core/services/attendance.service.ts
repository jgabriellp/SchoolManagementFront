import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AttendanceGrid, SaveAttendanceRequest, AnnualAttendanceSummary, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private readonly API = `${environment.apiUrl}/classes`;

  constructor(private http: HttpClient) {}

  getMonthly(classId: string, month: number, year: number): Observable<AttendanceGrid> {
    const params = new HttpParams().set('month', month).set('year', year);
    return this.http.get<ApiResponse<AttendanceGrid>>(`${this.API}/${classId}/attendance`, { params }).pipe(map(res => res.data));
  }

  save(classId: string, data: SaveAttendanceRequest): Observable<void> {
    return this.http.post<void>(`${this.API}/${classId}/attendance`, data);
  }

  getAnnualSummary(classId: string, year: number): Observable<AnnualAttendanceSummary[]> {
    const params = new HttpParams().set('year', year);
    return this.http.get<ApiResponse<AnnualAttendanceSummary[]>>(`${this.API}/${classId}/attendance/annual-summary`, { params }).pipe(map(res => res.data));
  }
}
