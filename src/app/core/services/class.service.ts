import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SchoolClass, CreateClassRequest, AssignTeacherRequest, EnrollStudentsRequest, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class ClassService {
  private readonly API = `${environment.apiUrl}/classes`;

  constructor(private http: HttpClient) {}

  getAll(academicYearId?: string): Observable<SchoolClass[]> {
    let params = new HttpParams();
    if (academicYearId) params = params.set('academicYearId', academicYearId);
    return this.http.get<ApiResponse<SchoolClass[]>>(this.API, { params }).pipe(map(res => res.data));
  }

  getById(id: string): Observable<SchoolClass> {
    return this.http.get<ApiResponse<SchoolClass>>(`${this.API}/${id}`).pipe(map(res => res.data));
  }

  create(data: CreateClassRequest): Observable<SchoolClass> {
    return this.http.post<ApiResponse<SchoolClass>>(this.API, data).pipe(map(res => res.data));
  }

  assignTeacher(classId: string, data: AssignTeacherRequest): Observable<void> {
    return this.http.post<void>(`${this.API}/${classId}/teachers`, data);
  }

  removeTeacher(classId: string, teacherId: string, subjectId: string): Observable<void> {
    const params = new HttpParams().set('teacherId', teacherId).set('subjectId', subjectId);
    return this.http.delete<void>(`${this.API}/${classId}/teachers`, { params });
  }

  enrollStudents(classId: string, data: EnrollStudentsRequest): Observable<void> {
    return this.http.post<void>(`${this.API}/${classId}/students`, data);
  }

  removeStudent(classId: string, studentId: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${classId}/students/${studentId}`);
  }
}
