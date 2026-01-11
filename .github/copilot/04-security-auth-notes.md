# 04 — Security & Auth notes (Keycloak / OIDC) for Angular 18+ + PWA + Capacitor

Cel:
- spisać zasady i “miny” integracji Keycloak/OIDC w aplikacji Angular,
- zadbać, żeby działało stabilnie w:
  - przeglądarce (web),
  - PWA,
  - WebView (Capacitor) i później w sklepie (Google Play),
- utrzymać spójność z `01–03` (porty/adaptery, gateway jako jedyny backend entrypoint).

To nie jest instrukcja “jak skonfigurować Keycloak krok po kroku”, tylko **checklista projektowa i testowa**.

---

## 1) Podstawowa zasada: auth jako moduł, nie “wpleciona logika”

### 1.1 Auth przez port + adapter
- `AuthPort` w `domain/ports/`
- implementacje w `core/auth/`:
  - web adapter
  - mobile adapter (docelowo pod Capacitor)
- UI i feature’y nie wiedzą, jak działa login (tylko wołają port)

**Powód:** różnice między web/PWA/WebView są realne — architektura musi je amortyzować.

### 1.2 Jeden globalny “source of truth”
Stan auth powinien być w jednym miejscu (store/service):
- `isAuthenticated`
- `user`
- `roles/permissions`
- `accessToken` (jeśli w ogóle trzymasz w pamięci, a nie tylko pobierasz “na żądanie”)

Komponenty:
- tylko subskrybują i renderują.

---

## 2) OIDC flow: stabilność dla web + WebView

### 2.1 PKCE jako domyślny standard
- unikamy rozwiązań wymagających “client secret” w kliencie
- flow powinien być zgodny z aplikacją publiczną (SPA)

### 2.2 Redirect URIs i środowiska
Zasady:
- redirect URIs muszą być zaplanowane dla:
  - localhost (dev)
  - staging
  - prod
  - mobile scheme/app link (kiedy dojdzie Capacitor)
- nie kodujemy redirectów na stałe w aplikacji — idą z konfiguracji środowiska

**Mina:** “działa w dev, pada w mobile” zwykle wynika z redirect URI / scheme / cookies.

### 2.3 WebView ≠ przeglądarka
WebView może mieć inne zachowanie w:
- cookies (w tym SSO),
- blokowaniu 3rd-party cookies,
- przechowywaniu sesji,
- otwieraniu okien/popupów.

**Wniosek projektowy:** auth adapter musi pozwalać na zmianę metody logowania bez ruszania feature’ów.

---

## 3) Tokeny i przechowywanie: zasady bezpieczeństwa i migracji

### 3.1 Dostęp tokena tylko przez jedną warstwę
- `AuthStorage` / `TokenProvider` w `core/auth/`
- reszta aplikacji nie dotyka storage

### 3.2 Krótkie życie access token + refresh strategy
- access tokeny zwykle krótkie (to normalne)
- odświeżanie:
  - automatyczne, ale kontrolowane
  - bez pętli odświeżania przy 401

**Mina:** w WebView błędny refresh potrafi zabić UX (pętle, “wieczne logowanie”).

### 3.3 Co trzymamy w pamięci, a co w storage
Rekomendacja (high-level):
- minimum w persistent storage
- tokeny i dane wrażliwe: plan na secure storage w mobile (patrz `03`)
- w web: jeśli trzymasz cokolwiek persistently, rób to świadomie i minimalnie

**Zakaz:** rozrzucania tokenów po localStorage w wielu miejscach.

---

## 4) Interceptory, 401/403 i odporność na sieć

### 4.1 Jeden interceptor do auth
- dołącza `Authorization: Bearer ...`
- omija endpointy publiczne i zasoby statyczne
- nie dołącza tokena “wszędzie na ślepo”

### 4.2 Jedna polityka obsługi 401
Ustal jedno zachowanie:
- 401 -> spróbuj odświeżyć (jeśli masz mechanizm)
- jeśli odświeżenie nie możliwe/nieudane -> wyloguj i przekieruj na login

**Mina:** “wielokrotne równoległe 401”:
- jeśli kilka requestów dostaje 401 naraz, tylko jeden powinien robić refresh, reszta czeka.

### 4.3 403 to nie 401
- 403 -> brak uprawnień (UI ma pokazać komunikat, nie reset sesji)
- nie próbujemy “naprawiać” 403 refresh-em

### 4.4 Błędy sieci vs błędy auth
Na mobile:
- częściej masz “offline/timeout” niż 401
- rozróżniaj:
  - brak internetu
  - timeout
  - 5xx
  - 401/403

---

## 5) Role i uprawnienia: nie ufamy frontowi

### 5.1 Front tylko ukrywa UI, backend egzekwuje
- guardy i dyrektywy w UI są pomocne, ale nie są zabezpieczeniem
- gateway/microserwisy weryfikują uprawnienia zawsze

### 5.2 Mapowanie ról z tokena
- wyodrębnij mapowanie w jednym miejscu (np. `RoleMapper`)
- UI pracuje na “permissions”, nie na surowych rolach gdy to możliwe

---

## 6) CORS, cookies i gateway: najczęstsze miny

### 6.1 Jeden host API (gateway) redukuje ból
- Angular zawsze woła gateway (patrz `01`)
- CORS ustawiasz na gateway
- mikroserwisy są “niewidzialne” dla frontu

### 6.2 Cookies vs Bearer token
Jeśli używasz cookies:
- pamiętaj o `SameSite`, `Secure`, domenach i subdomenach
- WebView może zachowywać się inaczej

Jeśli używasz bearer token:
- ryzyka przesuwają się na storage i XSS
- sanitizacja i CSP są ważniejsze

**Wniosek:** wybór powinien być świadomy i testowany w WebView.

---

## 7) PWA + auth: specyficzne tematy

### 7.1 Service Worker a sesja
- SW może cache’ować odpowiedzi — nie cache’uj odpowiedzi zależnych od auth “na ślepo”
- rozdziel strategie cache dla:
  - public assets
  - prywatne API

### 7.2 Update aplikacji a stan auth
- update SW w trakcie sesji:
  - nie może “wylogowywać losowo”
  - nie może zostawiać użytkownika w pół-stanie (stary UI + nowy API)

Rekomendacja:
- kontrolowany komunikat o nowej wersji (patrz `01`)

---

## 8) WebView / Capacitor: lista testów krytycznych

Przed wejściem w Play (i najlepiej wcześniej):
- [ ] login działa na prawdziwym urządzeniu (nie tylko emulator)
- [ ] logout czyści stan i nie zostawia “pół-sesji”
- [ ] odświeżenie tokena działa i nie wpada w pętle
- [ ] równoległe requesty po wygaśnięciu tokena nie wywalają aplikacji
- [ ] back button na Android:
  - nie cofa do “wewnątrz logowania”
  - poprawnie zamyka modale
- [ ] deep link po logowaniu wraca do właściwego route
- [ ] tryb offline:
  - czytelny komunikat
  - brak mylenia offline z 401
- [ ] zmiana wersji (update PWA / nowy build w mobilce):
  - brak “zombie sesji”
  - brak błędów wynikających z niezgodności front/back

---

## 9) Logging i observability (bez wycieku danych)

- nie logujemy tokenów ani PII
- w błędach sieci/auth logujemy:
  - typ błędu (offline/timeout/401/403/5xx)
  - correlation id (jeśli macie)
  - kontekst (feature/route)
- w mobile docelowo: crash reporting (z zachowaniem polityk prywatności)

---

## 10) TL;DR

Największe ryzyka dla “łatwej migracji do mobilki” siedzą w auth:
- WebView różni się od przeglądarki,
- redirecty/cookies/storage potrafią działać inaczej,
- dlatego auth musi być port+adapter, z jedną polityką 401/refresh i jedną warstwą token storage.
  Gateway jako jedyny endpoint upraszcza CORS i środowiska.
