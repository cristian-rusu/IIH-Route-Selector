import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { throwError, TimeoutError, timeout } from 'rxjs';
import { catchError } from 'rxjs/operators';

const REQUEST_TIMEOUT_MS = 10_000;

export const httpTimeoutInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    timeout(REQUEST_TIMEOUT_MS),
    catchError((error: unknown) => {
      if (error instanceof TimeoutError) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 408,
              statusText: 'Request Timeout',
              url: req.url,
              error: { message: `Request exceeded ${REQUEST_TIMEOUT_MS / 1000}s timeout.` }
            })
        );
      }

      return throwError(() => error);
    })
  );
};
