# 01 — General PWA & Mobile-ready rules (Angular 18+) + Spring Cloud / Keycloak

Cel projektu:
- większa aplikacja webowa w Angular 18+,
- od początku standardy pod **PWA** i **łatwe opakowanie mobilne (Capacitor)**,
- docelowo publikacja w **Google Play**,
- backend: **Spring Cloud microservices** (API Gateway, Eureka) + **Keycloak** (OIDC).

Założenie: **jeden kod aplikacji Angular**, mobilka to “shell” (Capacitor) + WebView.

---

## 1) Strategia: PWA + Capacitor (najmniej ryzyka)

**PWA**:
- instalacja z przeglądarki,
- offline/cache,
- jeden build web.

**Capacitor**:
- opakowuje build web w natywną apkę,
- natywne funkcje przez pluginy,
- prosta ścieżka do sklepu.

W praktyce:
- Angular buduje `dist/`,
- PWA zapewnia SW/manifest,
- Capacitor ładuje `dist/` i buduje Android/iOS.

---

## 2) Architektura: “browser-agnostic” (krytyczne)

### 2.1 Zero bezpośrednich odwołań do `window/document/localStorage` w logice
Powód: WebView / testy / środowiska hybrydowe / stabilność.

✅ Dobre:
- `PlatformService`, `StorageService`,
- adaptery, DI, `isPlatformBrowser`.

❌ Złe:
- `window.location`, `document.querySelector`, `localStorage.*` w serwisach domenowych.

### 2.2 Komponenty są cienkie, logika w serwisach/store
Komponent:
- renderuje,
- mapuje dane do widoku,
- emituje eventy.

Serwis/store:
- pobiera/zmienia dane,
- waliduje,
- decyduje.

### 2.3 “Core domeny” w czystym TypeScript
- modele, walidacje, utilsy bez zależności od Angulara (o ile możliwe),
- łatwiej testować i migrować.

---

## 3) UI/UX: mobile-first od 1 dnia

- projektujemy od 360–430px,
- hit-area min. ~44px,
- brak “hover-only”,
- modale/sticky nie blokują scrolla,
- safe-area (notch) + test z klawiaturą mobilną.

---

## 4) Routing i ładowanie

- struktura feature-first,
- **lazy loading** dla większych feature’ów,
- ciężkie elementy (mapy, wykresy, tabele) tylko na żądanie.

---

## 5) Backend microservices: co to zmienia w Angularze (ważne)

### 5.1 Zawsze komunikujemy się z jednym “publicznym” endpointem: API Gateway
**Reguła:** Front nigdy nie “zna” adresów mikroserwisów.
- Angular -> Gateway (np. `/api/**`)
- Gateway -> microservices (service discovery przez Eureka)

Korzyści:
- prostsze CORS,
- jeden host do whitelisty,
- mniej konfiguracji per środowisko,
- łatwiejszy mobile wrapper (jedna baza URL).

### 5.2 CORS i środowiska
- CORS konfigurujemy na gateway (nie w każdym serwisie),
- środowiska: `dev/stage/prod` przez config (nie przez “ręczne zmiany w kodzie”),
- nie hardcodujemy URL.

### 5.3 Idempotencja i retry
Na mobile sieć bywa słaba:
- zaprojektuj requesty tak, żeby retry było bezpieczne tam gdzie trzeba,
- wyraźne błędy sieci i fallbacki.

---

## 6) Keycloak / OIDC: zasady od startu (bardzo ważne)

### 6.1 Jeden spójny sposób logowania dla web + mobile
Wybieramy OIDC flow, który:
- działa w przeglądarce,
- działa w WebView (Capacitor),
- ma sensowne odświeżanie sesji.

**Reguła:** logowanie nie może być “przyklejone” do konkretnej przeglądarki/redirect-hacków.

### 6.2 Tokeny i storage
- Angular nie trzyma sekretów,
- tokeny przechowujemy przez abstrakcję `AuthStorage`:
  - web: bezpieczny kompromis (zależnie od decyzji projektowej),
  - mobile: docelowo secure storage plugin (gdy przyjdzie czas).

**Zakaz:** rozrzucania tokenów po `localStorage` bez warstwy abstrakcji.

### 6.3 Interceptory i globalna obsługa 401/403
- jeden interceptor do dołączania `Authorization`,
- globalne obsłużenie:
  - 401 -> re-auth/refresh,
  - 403 -> komunikat + brak pętli.

### 6.4 “Single source of truth” dla sesji
- stan auth (zalogowany/użytkownik/role) w jednym miejscu (store),
- komponenty tylko subskrybują.

---

## 7) PWA: service worker, cache i API gateway

### 7.1 Strategie cache
- assety: cache-first,
- API: network-first + fallback (opcjonalnie),
- offline: czytelny ekran/komunikat.

### 7.2 Aktualizacje SW
- nie robimy “silent upgrade” psującego UI,
- komunikat: “Nowa wersja dostępna — odświeżyć?”

### 7.3 Offline a mikroserwisy
Offline zwykle dotyczy:
- danych ostatnio pobranych (cache/IndexedDB),
- formularzy kolejkujących akcje (opcjonalnie).

**Reguła:** offline jest świadomie zaprojektowany, nie “przypadkowy”.

---

## 8) Mobile wrapper (Capacitor): zasady

- build web musi działać jako statyczne pliki (bez dev server magic),
- deep linki i odświeżenia routingu muszą działać,
- natywne funkcje (kamera/push) tylko przez adaptery, bez kodu natywnego w komponentach,
- plan obsługi Android back button.

---

## 9) Jakość: standardy repo

Minimalny standard:
- TS strict,
- ESLint + Prettier,
- testy unit + e2e smoke,
- CI: build + test + lint na PR,
- małe PR-y, bez sekretów.

---

## 10) Definition of Done (DoD)

Feature jest “done”, jeśli:
- działa w desktop i mobile viewport,
- (jeśli większy) jest lazy-loaded,
- ma loading/error/empty,
- nie używa `window/document/localStorage` w logice,
- nie psuje PWA/offline fallback,
- ma testy minimum smoke.

---

## 11) Anti-patterns (zakazane)

- front komunikuje się z mikroserwisami bezpośrednio (pomijając gateway),
- hardcoded URL-e,
- tokeny porozrzucane po localStorage,
- logowanie zależne od “sprytnych” redirectów bez planu dla WebView,
- UI tylko pod desktop,
- brak globalnych handlerów 401/403 i błędów sieci.

---

## 12) TL;DR

Angular traktujemy jak porządne SPA/PWA:
- mobile-first,
- platform-agnostic logika,
- lazy loading,
- świadomy storage,
- jakość (lint/test/CI),
+ backend zawsze przez API Gateway,
+ auth OIDC/Keycloak z podejściem web+mobile.

To daje realnie “prawie jednym kliknięciem” ścieżkę do Capacitor i Google Play.
