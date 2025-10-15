import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

const apiBaseUrl = environment.apiUrl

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
      `${apiBaseUrl}/token/refresh/`,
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
  private decodeJwt<T = any>(token: string): T | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

private getTokenExp(token: string): number | null {
  const payload = this.decodeJwt<{ exp?: number }>(token);
  return payload?.exp ?? null;
}

isLoggedIn(): boolean {
  const token = this.getAccessToken();
  if (!token) return false;
  const exp = this.getTokenExp(token);
  // se não tiver exp, considere inválido
  if (!exp) return false;
  const now = Math.floor(Date.now() / 1000);
  return now < exp;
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
    window.location.href = `${apiBaseUrl}/auth/google/login/`;
   // return this.http.get(/auth/google/login/)

  }

  handleAuthResponse(response: any) {
    if (response.access && response.refresh) {
      // Armazena os tokens e o email no localStorage
      localStorage.setItem('access_token', response.access);
      localStorage.setItem('refresh_token', response.refresh);
      localStorage.setItem('user_email', response.email);
      console.log(response.access, response.refresh, response.email)

 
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

  getUserPerm(): string | null {
    const profile = this.profile();
    if (profile && profile.perm) {
      return profile.perm;
    }

    const storedProfile = localStorage.getItem('userProfile');
    if (storedProfile) {
      try {
        const parsed = JSON.parse(storedProfile);
        return parsed.perm || null;
      } catch {
        return null;
      }
    }

    return null;
  }

}
