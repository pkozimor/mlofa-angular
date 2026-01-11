import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Prosty serwis OAuth2/OIDC dla Keycloak.
 * Używa Authorization Code Flow z PKCE (bez zewnętrznych bibliotek).
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly KEYCLOAK_URL = 'http://localhost:9090';
  private readonly REALM = 'mlofa-realm';
  private readonly CLIENT_ID = 'mlofa-frontend';
  private readonly REDIRECT_URI = 'http://localhost:4200';

  private readonly TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';

  constructor(private router: Router) {}

  /**
   * Przekierowuje na Keycloak login.
   */
  async login(): Promise<void> {
    const codeVerifier = this.generateCodeVerifier();
    const codeChallenge = await this.generateCodeChallenge(codeVerifier);

    sessionStorage.setItem('code_verifier', codeVerifier);

    console.log('[AuthService] Login - code_verifier stored');

    const authUrl = `${this.KEYCLOAK_URL}/realms/${this.REALM}/protocol/openid-connect/auth`
      + `?client_id=${this.CLIENT_ID}`
      + `&redirect_uri=${encodeURIComponent(this.REDIRECT_URI)}`
      + `&response_type=code`
      + `&scope=openid`
      + `&code_challenge=${codeChallenge}`
      + `&code_challenge_method=S256`;

    console.log('[AuthService] Redirecting to Keycloak:', authUrl);
    window.location.href = authUrl;
  }

  /**
   * Obsługuje callback z Keycloak (wymiana kodu na token).
   */
  async handleCallback(): Promise<boolean> {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

    if (!code) {
      console.error('[AuthService] No authorization code in callback');
      return false;
    }

    const codeVerifier = sessionStorage.getItem('code_verifier');
    if (!codeVerifier) {
      console.error('[AuthService] No code_verifier in sessionStorage');
      return false;
    }

    try {
      const tokenUrl = `${this.KEYCLOAK_URL}/realms/${this.REALM}/protocol/openid-connect/token`;
      const body = new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.CLIENT_ID,
        code: code,
        redirect_uri: this.REDIRECT_URI,
        code_verifier: codeVerifier
      });

      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[AuthService] Token exchange failed:', response.status, errorText);
        return false;
      }

      const tokens = await response.json();

      sessionStorage.setItem(this.TOKEN_KEY, tokens.access_token);
      sessionStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refresh_token);
      sessionStorage.removeItem('code_verifier');


      return true;
    } catch (error) {
      console.error('[AuthService] Failed to exchange code for token:', error);
      return false;
    }
  }

  /**
   * Wylogowanie (czyści tokeny i przekierowuje na Keycloak logout).
   */
  logout(): void {
    const token = this.getAccessToken();
    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.REFRESH_TOKEN_KEY);

    if (token) {
      window.location.href = `${this.KEYCLOAK_URL}/realms/${this.REALM}/protocol/openid-connect/logout`
        + `?redirect_uri=${encodeURIComponent(this.REDIRECT_URI)}`;
    } else {
      this.router.navigate(['/']);
    }
  }

  /**
   * Zwraca access token.
   */
  getAccessToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Sprawdza czy użytkownik jest zalogowany.
   */
  isAuthenticated(): boolean {
    const token = this.getAccessToken();

    if (!token) {
      return false;
    }

    // Sprawdź czy token nie wygasł
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);
      const isValid = payload.exp > now;

      if (!isValid) {
        console.warn('[AuthService] Token expired. Exp:', payload.exp, 'Now:', now);
      }

      return isValid;
    } catch (error) {
      console.error('[AuthService] isAuthenticated: Failed to parse token:', error);
      return false;
    }
  }

  // PKCE helpers
  private generateCodeVerifier(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return this.base64URLEncode(array);
  }

  private async generateCodeChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return this.base64URLEncode(new Uint8Array(hash));
  }

  private base64URLEncode(buffer: Uint8Array): string {
    const base64 = btoa(String.fromCharCode(...buffer));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }
}

