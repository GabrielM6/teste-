// auth.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor, HttpErrorResponse 
} from '@angular/common/http';
import { Observable, throwError, switchMap } from 'rxjs';
import { AuthService } from '../services/authgoogle.service';
import { catchError } from 'rxjs/operators';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const authToken = this.authService.getAccessToken();

    if (authToken) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${authToken}`
        }
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // tenta refresh
          const refresh = this.authService.getRefreshToken();
          if (refresh) {
            return this.authService.refreshAccessToken().pipe(
              switchMap(res => {
                localStorage.setItem('access_token', res.access);
                // repete a requisição original com o novo token
                const retryReq = request.clone({
                  setHeaders: { Authorization: `Bearer ${res.access}` }
                });
                return next.handle(retryReq);
              })
            );
          } else {
            this.authService.logout();
          }
        }
        return throwError(() => error);
      })
    );
  }
}