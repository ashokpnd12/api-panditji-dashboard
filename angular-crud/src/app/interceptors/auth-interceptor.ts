import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Panditji } from '../core/services/panditji';

@Injectable()
export class authInterceptor implements HttpInterceptor {
  constructor(private apiService: Panditji) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Skip token for login endpoint
    if (request.url.includes('/Auth/login')) {
      return next.handle(request);
    }

    // Add token to headers
    const token = this.apiService.getToken();
    if (token) {
      console.log('AuthInterceptor attaching token:', token);
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    } else {
      console.log('AuthInterceptor no token found');
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Token expired or invalid
          this.apiService.logout();
          // Redirect to login if needed
          // this.router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
}