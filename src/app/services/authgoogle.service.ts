import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {

  profile = signal<any>(null)

  constructor(private http: HttpClient) {}

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  setToken(token: string) {
    localStorage.setItem('authToken', token)
  }

  logout() {
    localStorage.removeItem('authToken');
    this.profile.set(null);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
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
}
