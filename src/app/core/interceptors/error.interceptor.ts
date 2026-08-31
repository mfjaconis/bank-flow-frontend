import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/api-error.model';

const SKIP_ERROR_SNACKBAR = 'X-Skip-Error-Snackbar';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!req.headers.has(SKIP_ERROR_SNACKBAR) && error.status !== 401) {
        const apiError = error.error as ApiError | null;
        const message = apiError?.message ?? getDefaultMessage(error.status);
        snackBar.open(message, 'Fechar', { duration: 5000 });
      }
      return throwError(() => error);
    })
  );
};

function getDefaultMessage(status: number): string {
  switch (status) {
    case 400:
      return 'Dados inválidos. Verifique os campos.';
    case 403:
      return 'Sem permissão para esta operação.';
    case 404:
      return 'Recurso não encontrado.';
    case 409:
      return 'Conflito na operação.';
    case 429:
      return 'Muitas tentativas. Aguarde e tente novamente.';
    case 503:
      return 'Serviço indisponível. Tente mais tarde.';
    default:
      return 'Ocorreu um erro inesperado.';
  }
}
