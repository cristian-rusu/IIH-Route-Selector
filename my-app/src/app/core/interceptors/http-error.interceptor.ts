import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AppStatusService } from '../services/app-status.service';

function describeHttpError(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Network or CORS error while contacting IIH API.';
  }

  if (error.status === 404) {
    return 'Requested API endpoint was not found.';
  }

  if (error.status >= 500) {
    return 'IIH API server returned an internal error.';
  }

  return `Request failed with status ${error.status}.`;
}

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const appStatusService = inject(AppStatusService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        appStatusService.markUnhealthy(describeHttpError(error));
      }

      return throwError(() => error);
    })
  );
};
