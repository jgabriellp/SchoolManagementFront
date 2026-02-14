import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

let isRefreshing = false;

function addAuthHeaders(req: HttpRequest<unknown>, authService: AuthService): HttpRequest<unknown> {
  const token = authService.getToken();
  const schoolId = authService.getSchoolId();

  let headers = req.headers;

  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  if (schoolId && !headers.has('X-School-Id') && authService.isSuperAdmin()) {
    headers = headers.set('X-School-Id', schoolId);
  }

  return req.clone({ headers });
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  const isAuthRequest = req.url.includes('/auth/login') ||
                        req.url.includes('/auth/super-admin/login') ||
                        req.url.includes('/auth/refresh');

  if (isAuthRequest) {
    return next(req);
  }

  const cloned = addAuthHeaders(req, authService);

  return next(cloned).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isRefreshing) {
        isRefreshing = true;
        return authService.refreshToken().pipe(
          switchMap(() => {
            isRefreshing = false;
            const retried = addAuthHeaders(req, authService);
            return next(retried);
          }),
          catchError((refreshError) => {
            isRefreshing = false;
            authService.logout();
            return throwError(() => refreshError);
          })
        );
      }
      return throwError(() => error);
    })
  );
};
