import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LoginRequest, LoginResponse, ApiResponse } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class Panditji {
  private baseUrl = 'http://52.71.203.176:5000/api';
  private tokenKey = 'auth_token';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());

  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) {
    this.checkToken();
  }

  /**
   * Login API call - stores token automatically
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    const url = `${this.baseUrl}/Auth/login`;

    return this.http.post<LoginResponse>(url, {
      username: credentials.username,
      password: credentials.password
    }).pipe(
      tap(response => {
        // Automatically store token after successful login
        const token = response.token
          || response.accessToken
          || response.data?.token
          || response.data?.accessToken
          || (response as any).accessToken;

        if (token) {
          this.setToken(token);
        }
      }),
      catchError(error => {
        console.error('Login failed:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Helper method to get authorization headers
   */
  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  /**
   * Get all data
   */
  getData<T>(): Observable<ApiResponse<T>> {
    const headers = this.getAuthHeaders();
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}/Panditji`, { headers });
  }

  /**
   * Get data by ID
   */
  getDataById<T>(id: string | number): Observable<ApiResponse<T>> {
    const headers = this.getAuthHeaders();
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}/Panditji/${id}`, { headers });
  }

  /**
   * Create/Post data
   */
  postData<T>(payload: any): Observable<ApiResponse<T>> {
    const headers = this.getAuthHeaders();
    return this.http.post<ApiResponse<T>>(`${this.baseUrl}/Panditji`, payload, { headers });
  }

  /**
   * Update data
   */
  updateData<T>(id: string | number, payload: any): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.patch<any>(`${this.baseUrl}/Panditji/${id}`, payload, {
      headers,
      responseType: 'text' as 'json'
    });
  }

  /**
   * Delete data
   */
  deleteData(id: string | number): Observable<ApiResponse<any>> {
    const headers = this.getAuthHeaders();
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/Panditji/${id}`, { headers });
  }

  /**
   * Token Management
   */
  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
    this.isAuthenticatedSubject.next(true);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
    this.isAuthenticatedSubject.next(false);
  }

  private hasToken(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  private checkToken(): void {
    this.isAuthenticatedSubject.next(this.hasToken());
  }

  logout(): void {
    this.removeToken();
  }
}