import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { School, CreateSchoolRequest, UpdateSchoolRequest, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class SchoolService {
  private readonly API = `${environment.apiUrl}/schools`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<School[]> {
    return this.http.get<ApiResponse<School[]>>(this.API).pipe(map(res => res.data));
  }

  getById(id: string): Observable<School> {
    return this.http.get<ApiResponse<School>>(`${this.API}/${id}`).pipe(map(res => res.data));
  }

  create(school: CreateSchoolRequest): Observable<School> {
    return this.http.post<ApiResponse<School>>(this.API, school).pipe(map(res => res.data));
  }

  update(id: string, school: UpdateSchoolRequest): Observable<School> {
    return this.http.put<ApiResponse<School>>(`${this.API}/${id}`, school).pipe(map(res => res.data));
  }

  toggleActive(id: string): Observable<void> {
    return this.http.patch<void>(`${this.API}/${id}/toggle-active`, {});
  }
}
