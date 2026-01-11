# 02 — Architecture & folder structure (Angular 18+) for PWA + Mobile + Microservices

Cel:
- spójna architektura od startu,
- łatwa migracja do mobile (Capacitor),
- czytelny podział: UI / domena / infrastruktura,
- integracja z API Gateway + Keycloak bez “spaghetti”.

---

## 1) Proponowana struktura katalogów
src/
app/
core/ # singletony, interceptory, konfiguracja, bootstrap
config/
http/
auth/
platform/
logging/
guards/
resolvers/
shared/ # współdzielone elementy UI i narzędzia (bez stanu globalnego)
ui/
pipes/
directives/
validators/
utils/
features/ # feature-first (każdy feature izolowany)
<feature-a>/
pages/
components/
services/
state/
routes.ts
feature-a.module.ts (jeśli używasz)
<feature-b>/
...
domain/ # czysta domena (TS): modele, kontrakty, use-cases (bez Angulara jeśli się da)
models/
ports/ # interfejsy do infrastruktury (np. AuthPort, ApiPort)
use-cases/
assets/
environments/



**Zasada importów**:
- `features/*` może importować `shared/*` i `core/*` i `domain/*`,
- `shared/*` nie importuje `features/*`,
- `domain/*` nie importuje Angulara (o ile możliwe).

---

## 2) Warstwy i odpowiedzialności

### 2.1 `domain/`
- modele, typy, walidacje,
- porty/interfejsy do świata zewnętrznego (np. `AuthPort`, `UserProfilePort`, `OrdersPort`),
- use-cases (np. `LoadUserProfile`, `SubmitOrder`).

### 2.2 `core/`
- integracje: HTTP, auth, konfiguracja środowisk, interceptory,
- adaptery platformowe: web vs mobile,
- globalne error handling.

### 2.3 `features/`
- UI konkretnego obszaru,
- routing feature’u,
- feature store/state (jeśli używasz).

### 2.4 `shared/`
- komponenty UI (Button, Modal, Table),
- pipe’y, dyrektywy,
- utilsy bez zależności od konkretnego feature’u.

---

## 3) HTTP: zasady komunikacji z mikroserwisami

### 3.1 Jedna baza API: Gateway
- wszystkie endpointy przez `/api/...` albo `environment.apiBaseUrl`,
- brak bezpośrednich adresów mikroserwisów.

### 3.2 Serwisy API jako “klienci”
W `core/http/clients/` trzymaj klienty:
- `UsersClient`, `OrdersClient`, ...
  Każdy:
- ma spójne typy request/response,
- nie zna UI,
- jest łatwy do mockowania.

### 3.3 Interceptor stack
Minimum:
- `AuthInterceptor` (Bearer token),
- `CorrelationIdInterceptor` (opcjonalnie),
- `ErrorMappingInterceptor` (mapowanie błędów na czytelne kody),
- globalny handler 401/403.

---

## 4) Auth (Keycloak/OIDC): adaptery i storage

### 4.1 Kontrakt domenowy
`domain/ports/auth.port.ts`:
- `login()`, `logout()`,
- `getAccessToken()`,
- `getUser()`.

### 4.2 Implementacje w core
- `core/auth/web-auth.adapter.ts`
- `core/auth/mobile-auth.adapter.ts` (docelowo pod Capacitor)
- `core/auth/auth-storage.ts` (abstrakcja przechowywania)

**Reguła:** komponenty nie wiedzą “gdzie” i “jak” jest token.

---

## 5) PWA / offline: gdzie trzymać cache

- `core/offline/`:
  - cache strategia,
  - repozytoria offline (IndexedDB),
  - kolejka akcji (opcjonalnie, tylko jeśli potrzebujesz).

---

## 6) Routing i feature boundaries

- `app.routes.ts` zawiera tylko lazy routes do `features/*`,
- każdy feature ma własny `routes.ts`,
- guards/resolvers w `core/` jeśli cross-feature, w feature jeśli lokalne.

---

## 7) Konwencje plików i nazewnictwa

- komponenty: `*.component.ts`
- serwisy: `*.service.ts`
- adaptery: `*.adapter.ts`
- porty: `*.port.ts`
- klient API: `*.client.ts`
- modele: `*.model.ts`
- use-case: `*.use-case.ts`

---

## 8) Minimalne zasady “przed merge”

- brak hardcoded URL,
- brak `window/document/localStorage` w logice,
- lazy loading dla większych feature’ów,
- testy smoke dla kluczowych przepływów,
- spójne typowanie API.

---

## 9) TL;DR

Trzymamy czyste granice:
- domena (TS) -> porty -> core adaptery (HTTP/auth/storage) -> features (UI).
  Gateway jest jedyną bramą do backendu, a auth i storage są abstrakcjami od startu.
  To minimalizuje ból przy Capacitor/Play.

