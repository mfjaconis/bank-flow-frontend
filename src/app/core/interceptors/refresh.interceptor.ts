import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (
    req.url.includes('/auth/login') ||
    req.url.includes('/auth/register') ||
    req.url.includes('/auth/refresh') ||
    req.url.includes('/auth/logout')
  ) {
    return next(req);
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || authService.isRefreshInProgress()) {
        return throwError(() => error);
      }

      authService.setRefreshInProgress(true);

      return authService.refresh().pipe(
        switchMap(() => {
          authService.setRefreshInProgress(false);
          const token = authService.getAccessToken();
          return next(
            req.clone({
              setHeaders: { Authorization: `Bearer ${token}` },
            })
          );
        }),
        catchError((refreshError) => {
          authService.setRefreshInProgress(false);
          authService.clearSession();
          router.navigate(['/login']);
          return throwError(() => refreshError);
        })
      );
    })
  );
};
