import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { User } from '../models/models';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;

  readonly currentUser = signal<User | null>(null);
  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly isManager = computed(() => this.currentUser()?.role === 'MANAGER');

  constructor() {
    this.checkSession();
  }

  checkSession(): void {
    this.http.get<User>(`${this.apiUrl}/me`).subscribe({
      next: (user) => this.currentUser.set(user),
      error: () => this.currentUser.set(null)
    });
  }

  loginWithGoogle(idToken: string): void {
    this.http.post<User>(`${this.apiUrl}/google`, { idToken }).subscribe({
      next: (user) => this.currentUser.set(user),
      error: (err) => console.error('Google auth failed:', err)
    });
  }

  devLogin(email: string): void {
    this.http.post<User>(`${this.apiUrl}/dev-login`, null, {
      params: { email }
    }).subscribe({
      next: (user) => this.currentUser.set(user),
      error: (err) => console.error('Dev login failed:', err)
    });
  }

  login(credentials: any) {
    return this.http.post<User>(`${this.apiUrl}/login`, credentials).pipe(
      tap((user) => this.currentUser.set(user))
    );
  }

  managerLogin(credentials: any) {
    return this.http.post<User>(`${this.apiUrl}/manager`, credentials).pipe(
      tap((user) => this.currentUser.set(user))
    );
  }

  signup(userData: any) {
    return this.http.post<User>(`${this.apiUrl}/signup`, userData).pipe(
      tap((user) => this.currentUser.set(user))
    );
  }

  logout(): void {
    this.http.post<void>(`${this.apiUrl}/logout`, null).subscribe({
      next: () => {
        this.currentUser.set(null);
        sessionStorage.clear();
      },
      error: () => {
        this.currentUser.set(null);
        sessionStorage.clear();
      }
    });
  }
}
