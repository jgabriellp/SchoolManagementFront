import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CurriculumArea, Subject, CreateSubjectRequest, CreateCurriculumAreaRequest, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class CurriculumService {
  private readonly API = `${environment.apiUrl}/curriculum`;

  constructor(private http: HttpClient) {}

  getAreas(): Observable<CurriculumArea[]> {
    return this.http.get<ApiResponse<CurriculumArea[]>>(`${this.API}/areas`).pipe(map(res => res.data));
  }

  createArea(data: CreateCurriculumAreaRequest): Observable<CurriculumArea> {
    return this.http.post<ApiResponse<CurriculumArea>>(`${this.API}/areas`, data).pipe(map(res => res.data));
  }

  updateArea(id: string, data: CreateCurriculumAreaRequest): Observable<CurriculumArea> {
    return this.http.put<ApiResponse<CurriculumArea>>(`${this.API}/areas/${id}`, data).pipe(map(res => res.data));
  }

  getSubjects(curriculumAreaId?: string): Observable<Subject[]> {
    let params = new HttpParams();
    if (curriculumAreaId) params = params.set('curriculumAreaId', curriculumAreaId);
    return this.http.get<ApiResponse<Subject[]>>(`${this.API}/subjects`, { params }).pipe(map(res => res.data));
  }

  createSubject(data: CreateSubjectRequest): Observable<Subject> {
    return this.http.post<ApiResponse<Subject>>(`${this.API}/subjects`, data).pipe(map(res => res.data));
  }

  updateSubject(id: string, data: CreateSubjectRequest): Observable<Subject> {
    return this.http.put<ApiResponse<Subject>>(`${this.API}/subjects/${id}`, data).pipe(map(res => res.data));
  }
}
