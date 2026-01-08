import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { LoginDto, RegisterDto, TokenDto } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly API_URL = 'http://localhost:5000/api/auth';
  private readonly TOKEN_KEY = 'auth_token';

  // Reactive state using signals
  private readonly _isAuthenticated = signal<boolean>(this.hasToken());
  private readonly _currentUser = signal<DecodedToken | null>(this.decodeStoredToken());

  // Public readonly signals
  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();

  // Computed values
  readonly userId = computed(() => this._currentUser()?.sub ?? null);

  /**
   * Register a new user
   */
  register(registerDto: RegisterDto): Observable<RegisterDto> {
    return this.http.post<RegisterDto>(`${this.API_URL}/register`, registerDto).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Login with email/username and password
   */
  login(loginDto: LoginDto): Observable<TokenDto> {
    return this.http.post<TokenDto>(`${this.API_URL}/login`, loginDto).pipe(
      tap(response => {
        this.setToken(response.token);
        this._isAuthenticated.set(true);
        this._currentUser.set(this.decodeToken(response.token));
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Logout the current user
   */
  logout(): void {
    this.removeToken();
    this._isAuthenticated.set(false);
    this._currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  /**
   * Get the stored JWT token
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Check if user has a valid token
   */
  hasToken(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    // Check if token is expired
    const decoded = this.decodeToken(token);
    if (!decoded) return false;
    
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp > currentTime;
  }

  /**
   * Check if the token is expired
   */
  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    const decoded = this.decodeToken(token);
    if (!decoded) return true;

    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp <= currentTime;
  }

  /**
   * Store the JWT token
   */
  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Remove the stored token
   */
  private removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  /**
   * Decode the stored token
   */
  private decodeStoredToken(): DecodedToken | null {
    const token = this.getToken();
    return token ? this.decodeToken(token) : null;
  }

  /**
   * Decode a JWT token
   */
  private decodeToken(token: string): DecodedToken | null {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded as DecodedToken;
    } catch {
      return null;
    }
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      if (error.status === 0) {
        errorMessage = 'Unable to connect to server. Please check your connection.';
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else {
        errorMessage = `Error ${error.status}: ${error.statusText}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}

/**
 * Decoded JWT token structure
 */
export interface DecodedToken {
  sub: string;        // Auth ID
  userId: string;     // User ID
  firstName: string;  // User's first name
  lastName: string;   // User's last name
  username: string;   // Username
  iat: number;        // Issued at timestamp
  exp: number;        // Expiration timestamp
}
