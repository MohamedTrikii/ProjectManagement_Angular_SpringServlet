import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly api = '/api/auth';

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  login(data: any): Observable<any> {
    return this.http.post(`${this.api}/login`, data);
  }

  register(data: any): Observable<any> {
    return this.http.post(`${this.api}/register`, data);
  }

  saveToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  saveRole(role: string) {
    localStorage.setItem('role', role);
  }

  getRole(): string | null {
    return localStorage.getItem('role');
  }

  hasRole(role: string): boolean {
    const currentRole = (this.getRole() || '').toUpperCase();
    return currentRole === role.toUpperCase();
  }

  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    // Vérifie que le token existe, n'est pas vide, ni 'undefined', ni 'null'
    return !!token && token !== 'undefined' && token !== 'null';
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}