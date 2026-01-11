import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Guard chroniący routy - wymaga logowania.
 * Implementuje Authorization Code Flow z PKCE.
 */
export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);

  // Parsuj query params z URL
  const urlParts = state.url.split('?');
  const queryParams = urlParts.length > 1 ? new URLSearchParams(urlParts[1]) : new URLSearchParams();

  // 1. Obsługa błędu z Keycloak
  if (queryParams.has('error')) {
    const error = queryParams.get('error');
    const errorDesc = queryParams.get('error_description');
    console.error('[authGuard] Keycloak error:', error, errorDesc);

    sessionStorage.clear();
    alert(`Błąd logowania Keycloak: ${errorDesc || error}`);

    window.location.replace('/');
    return false;
  }

  // 2. Obsługa callback z Keycloak (kod autoryzacyjny)
  if (queryParams.has('code')) {
    const success = await authService.handleCallback();

    if (success) {
      // Wyczyść URL (usuń ?code= i inne params) i przeładuj bez parametrów
      const cleanPath = urlParts[0] || '/';
      window.location.replace(cleanPath);
      return false; // Blokuj tę nawigację, bo przeładowujemy stronę
    } else {
      console.error('[authGuard] Token exchange failed');
      sessionStorage.clear();
      alert('Nie udało się wymienić kodu na token. Spróbuj ponownie.');
      window.location.replace('/');
      return false;
    }
  }

  // 3. Sprawdź czy użytkownik jest zalogowany
  if (authService.isAuthenticated()) {
    return true;
  }

  // 4. Nie zalogowany - przekieruj na Keycloak
  await authService.login();
  return false;
};

