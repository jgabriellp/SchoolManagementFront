import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, AuthUser, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = `${environment.apiUrl}/auth`;

  private currentUserSignal = signal<AuthUser | null>(this.loadUser());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.currentUserSignal());
  readonly userRole = computed(() => this.currentUserSignal()?.role);
  readonly schoolId = computed(() => this.currentUserSignal()?.schoolId);

  constructor(private http: HttpClient, private router: Router) {}

  loginSuperAdmin(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.API}/super-admin/login`, credentials)
      .pipe(
        map(res => res.data),
        tap(data => this.handleLogin(data))
      );
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.API}/login`, credentials)
      .pipe(
        map(res => res.data),
        tap(data => this.handleLogin(data))
      );
  }

  refreshToken(): Observable<LoginResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<ApiResponse<LoginResponse>>(`${this.API}/refresh`, { refreshToken })
      .pipe(
        map(res => res.data),
        tap(data => this.handleLogin(data))
      );
  }

  getMe(): Observable<AuthUser> {
    return this.http.get<ApiResponse<AuthUser>>(`${this.API}/me`)
      .pipe(map(res => res.data));
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  getSchoolId(): string | null {
    const user = this.currentUserSignal();
    return user?.schoolId || localStorage.getItem('selectedSchoolId');
  }

  setSelectedSchoolId(schoolId: string): void {
    localStorage.setItem('selectedSchoolId', schoolId);
  }

  isSuperAdmin(): boolean {
    return this.userRole() === 'SuperAdmin';
  }

  hasRole(...roles: string[]): boolean {
    const role = this.userRole();
    return role ? roles.includes(role) : false;
  }

  private handleLogin(data: LoginResponse): void {
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));
    this.currentUserSignal.set(data.user);
  }

  private loadUser(): AuthUser | null {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  }
}
