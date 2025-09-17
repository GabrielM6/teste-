import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {

  profile = signal<any>(null)

  constructor(private http: HttpClient, private router: Router) {}


  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  refreshAccessToken(): Observable<{ access: string }> {
    const refresh = this.getRefreshToken();
    return this.http.post<{ access: string }>(
      'http://localhost:8000/api/token/refresh/',
      { refresh }
    );
  }

  
  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_email');
    this.profile.set(null);
      this.router.navigate(['/login']);

  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  setProfile(profile: any) {
    localStorage.setItem('userProfile', JSON.stringify(profile));
    this.profile.set(profile);
  }

  loadUserProfile() {
  const storedProfile = localStorage.getItem('userProfile');
  if (storedProfile) {
    this.profile.set(JSON.parse(storedProfile));
  }
}
  

  getLoggedProfile() {
    return this.profile();
  }

  loginWithGoogle() {
    window.location.href = 'http://localhost:8000/api/auth/google/login/';
   // return this.http.get('http://localhost:8000/api/auth/google/login/')

  }

  handleAuthResponse(response: any) {
    if (response.access && response.refresh) {
      // Armazena os tokens e o email no localStorage
      localStorage.setItem('access_token', response.access);
      localStorage.setItem('refresh_token', response.refresh);
      localStorage.setItem('user_email', response.email);

 
      this.router.navigate(['/dashboard']);
    }
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }
  
  setAuthTokensAndProfile(tokens: { access: string, refresh: string }, profile: any) {
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    this.setProfile(profile);
  }

}
