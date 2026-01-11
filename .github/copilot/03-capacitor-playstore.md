# 03 — Capacitor + Google Play readiness (Angular 18+ + Keycloak + Gateway)

Cel:
- przygotować Angular app tak, żeby dało się ją łatwo opakować w Android (Capacitor),
- uniknąć typowych pułapek: routing, auth OIDC, deep links, sieć, release.

---

## 1) Zasady “żeby mobile build był prosty”

### 1.1 Aplikacja musi działać jako statyczne pliki
Warunek: build Angular (`dist/`) działa po hostowaniu jako pliki (bez dev server).

### 1.2 Routing i deep linki
- upewnij się, że odświeżenie strony na route nie psuje aplikacji,
- rozważ standardową konfigurację dla SPA + fallback na `index.html` po stronie hosta (web),
- dla mobile: deep linki wymagają później konfiguracji w Android.

### 1.3 Jeden API endpoint (Gateway)
- mobile ma łączyć się z `https://<twoj-host>/api/...`
- żadnych “lokalnych” adresów mikroserwisów.

---

## 2) Auth Keycloak w WebView: najważniejsze ryzyka

### 2.1 Dlaczego to bywa trudne
- OIDC redirecty w WebView potrafią być inne niż w przeglądarce,
- cookies/3rd-party cookies i SSO mogą działać inaczej,
- w mobile zwykle lepiej użyć systemowej przeglądarki do logowania (zależnie od podejścia).

### 2.2 Jak się zabezpieczyć architektonicznie (od startu)
- `AuthPort` + adaptery (web/mobile),
- brak logiki auth w komponentach,
- globalna obsługa 401 + retry/refresh (bez pętli),
- token storage przez abstrakcję (web vs secure storage w mobile).

**Uwaga:** konkretne detale integracji (np. PKCE, redirect URI, app links)
doprecyzujesz przy wdrożeniu Capacitor, ale struktura kodu ma to umożliwiać.

---

## 3) Minimalny plan wdrożenia Capacitor (kiedy przyjdzie czas)

Przygotowanie:
- build Angular do `dist/`,
- dodanie Capacitor do projektu i konfiguracja “webDir” na `dist/<app-name>/browser` (lub zgodnie z Twoim buildem).

Kroki (high-level):
1. zbuduj web: `ng build`
2. zsynchronizuj do Capacitor (np. `cap sync`)
3. uruchom Android Studio i odpal na emulatorze/telefonie
4. sprawdź:
  - logowanie,
  - routing,
  - API calls przez gateway,
  - offline zachowanie,
  - back button (Android).

---

## 4) Checklist: co musi być gotowe przed Play

### 4.1 Stabilność i sieć
- czytelne błędy sieci,
- retry tam gdzie bezpieczne,
- brak “wiszących” loaderów bez timeoutów.

### 4.2 Prywatność i bezpieczeństwo
- brak sekretów w aplikacji,
- tokeny i dane wrażliwe: plan secure storage na mobile,
- polityka prywatności (Play tego wymaga),
- uprawnienia tylko gdy konieczne.

### 4.3 Wersjonowanie release
- versionCode/versionName (Android),
- changelog,
- podpisywanie (keystore) i backup.

---

## 5) Build do Google Play (high-level)

Docelowo dla Play:
- budujemy **AAB (Android App Bundle)**,
- podpisujemy aplikację,
- publikujemy przez Play Console (najpierw testy wewnętrzne).

---

## 6) Testy pod mobile

Minimum:
- smoke e2e dla:
  - start aplikacji,
  - login/logout,
  - 1–2 kluczowe flow,
- test manualny na 2–3 urządzeniach (Android low/mid/high),
- test słabej sieci (throttling).

---

## 7) TL;DR

Klucz do “prawie jednym kliknięciem”:
- statyczny build działa,
- routing/deep links są ogarnięte,
- komunikacja tylko przez gateway,
- auth jest port+adapter i ma plan dla WebView,
- storage ma abstrakcję (web/mobile).
