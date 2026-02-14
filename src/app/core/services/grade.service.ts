import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GradeGrid, SaveGradesRequest, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class GradeService {
  private readonly API = `${environment.apiUrl}/classes`;

  constructor(private http: HttpClient) {}

  getGrades(classId: string, subjectId: string): Observable<GradeGrid> {
    const params = new HttpParams().set('subjectId', subjectId);
    return this.http.get<ApiResponse<GradeGrid>>(`${this.API}/${classId}/grades`, { params }).pipe(map(res => res.data));
  }

  saveGrades(classId: string, subjectId: string, data: SaveGradesRequest): Observable<void> {
    const params = new HttpParams().set('subjectId', subjectId);
    return this.http.post<void>(`${this.API}/${classId}/grades`, data, { params });
  }
}
