import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';

export interface User {
  id: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<User | null>(null);
  isAuthReady = signal<boolean>(false);
  private router = inject(Router);

  constructor() {
    this.checkSession();
  }

  private checkSession() {
    const token = sessionStorage.getItem('jwt_token');
    const userStr = sessionStorage.getItem('user_data');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUser.set(user);
      } catch {
        this.clearSession();
      }
    } else {
      this.clearSession();
    }
    
    this.isAuthReady.set(true);
    
    if (!this.currentUser() && this.router.url !== '/auth') {
      this.router.navigate(['/auth']);
    } else if (this.currentUser() && this.router.url === '/auth') {
      this.router.navigate(['/']);
    }
  }

  isAuthenticated(): boolean {
    return !!this.currentUser();
  }

  getToken(): string | null {
    return sessionStorage.getItem('jwt_token');
  }

  async register(email: string, pass: string) {
    console.log('Registering with pass length', pass.length);
    // Simulate HTTP delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock successful registration
    const mockUser: User = {
      id: 'mock-user-id-' + Math.random().toString(36).substring(7),
      email: email
    };
    const mockToken = 'mock-jwt-token-for-' + email;
    
    this.setSession(mockToken, mockUser);
    this.router.navigate(['/']);
  }

  async login(email: string, pass: string) {
    console.log('Logging in with pass length', pass.length);
    // Simulate HTTP delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock successful login
    const mockUser: User = {
      id: 'mock-user-id-123',
      email: email
    };
    const mockToken = 'mock-jwt-token-for-' + email;
    
    this.setSession(mockToken, mockUser);
    this.router.navigate(['/']);
  }

  async logout() {
    // Simulate HTTP delay
    await new Promise(resolve => setTimeout(resolve, 300));
    this.clearSession();
    this.router.navigate(['/auth']);
  }

  private setSession(token: string, user: User) {
    sessionStorage.setItem('jwt_token', token);
    sessionStorage.setItem('user_data', JSON.stringify(user));
    this.currentUser.set(user);
  }

  private clearSession() {
    sessionStorage.removeItem('jwt_token');
    sessionStorage.removeItem('user_data');
    this.currentUser.set(null);
  }
}
