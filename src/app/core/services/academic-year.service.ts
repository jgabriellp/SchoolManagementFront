import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AcademicYear, CreateAcademicYearRequest, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AcademicYearService {
  private readonly API = `${environment.apiUrl}/academic-years`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<AcademicYear[]> {
    return this.http.get<ApiResponse<AcademicYear[]>>(this.API).pipe(map(res => res.data));
  }

  getById(id: string): Observable<AcademicYear> {
    return this.http.get<ApiResponse<AcademicYear>>(`${this.API}/${id}`).pipe(map(res => res.data));
  }

  create(data: CreateAcademicYearRequest): Observable<AcademicYear> {
    return this.http.post<ApiResponse<AcademicYear>>(this.API, data).pipe(map(res => res.data));
  }

  update(id: string, data: CreateAcademicYearRequest): Observable<AcademicYear> {
    return this.http.put<ApiResponse<AcademicYear>>(`${this.API}/${id}`, data).pipe(map(res => res.data));
  }

  setActive(id: string): Observable<void> {
    return this.http.patch<void>(`${this.API}/${id}/set-active`, {});
  }
}
