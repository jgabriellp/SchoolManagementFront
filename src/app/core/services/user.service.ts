import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, CreateUserRequest, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly API = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getAll(role?: string): Observable<User[]> {
    let params = new HttpParams();
    if (role) params = params.set('role', role);
    return this.http.get<ApiResponse<User[]>>(this.API, { params }).pipe(map(res => res.data));
  }

  getById(id: string): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.API}/${id}`).pipe(map(res => res.data));
  }

  create(user: CreateUserRequest): Observable<User> {
    return this.http.post<ApiResponse<User>>(this.API, user).pipe(map(res => res.data));
  }

  update(id: string, user: Partial<CreateUserRequest>): Observable<User> {
    return this.http.put<ApiResponse<User>>(`${this.API}/${id}`, user).pipe(map(res => res.data));
  }

  toggleActive(id: string): Observable<void> {
    return this.http.patch<void>(`${this.API}/${id}/toggle-active`, {});
  }
}
