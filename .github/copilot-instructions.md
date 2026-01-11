# 00 — Project rules & repo checklist (Angular 18+ / PWA / Capacitor-ready / Spring Cloud + Keycloak)

Cel:
- utrzymać wysoką jakość kodu i przewidywalny proces zmian,
- nie blokować migracji do PWA/mobilki (Capacitor) i publikacji w Google Play,
- spójnie wspierać backend microservices (API Gateway) + Keycloak (OIDC).

Ten dokument **nie zmienia** zasad z `01–03`, tylko je operacjonalizuje (workflow + CI).

---

## 1) Zasady repo (must-have)

### 1.1 Jedno źródło prawdy konfiguracji
- URL-e i konfiguracje środowisk w `src/environments/*`
- brak hardcoded endpointów w kodzie
- front komunikuje się **wyłącznie** z API Gateway (patrz `01`)

### 1.2 Brak sekretów w repo i w kliencie
- żadnych: client secret, haseł, tokenów, prywatnych kluczy
- stosuj `.env` tylko lokalnie (i dodaj do `.gitignore`)
- rozważ pre-commit skan secretów (np. gitleaks) – opcjonalnie

### 1.3 Feature-first + granice importów
- trzymamy strukturę z `02` i nie łamiemy zależności (shared nie importuje features, itd.)
- logika domenowa bez zależności od Angulara (o ile możliwe)

---

## 2) Branching i strategia pracy

Rekomendacja (prosta i skuteczna):
- `main` — zawsze releasable (zielone CI)
- `develop` (opcjonalnie) — jeśli wolisz bufor przed main
- feature branche: `feat/<krótki-opis>`
- bugfix: `fix/<krótki-opis>`
- chore/infra: `chore/<krótki-opis>`

Zasady:
- PR-y małe (łatwe review)
- PR ma opis: **co** + **dlaczego** + (opcjonalnie) screeny/gify
- squash merge (albo rebase) — ważna jest spójna historia

---

## 3) Konwencje commitów (Commitlint / Conventional Commits)

Format:

Dozwolone typy:
- `feat` — nowa funkcja
- `fix` — poprawka błędu
- `refactor` — refaktor bez zmiany funkcji
- `perf` — optymalizacja
- `test` — testy
- `docs` — dokumentacja
- `build` — build narzędzia/deps
- `ci` — pipeline
- `chore` — porządki

Przykłady:
- `feat(auth): add auth port + web adapter`
- `fix(api): handle 401 refresh loop`
- `docs(pwa): add update strategy section`

---

## 4) Definition of Done (DoD) – spójne z 01

Każdy PR (feature/bugfix) spełnia:
- działa w desktop i mobile viewport (przynajmniej podstawowe ekrany)
- ma loading/error/empty (jeśli dotyczy danych)
- nie używa `window/document/localStorage` w logice (patrz `01`)
- API tylko przez gateway (patrz `01`)
- auth przez port/adapter + interceptor (patrz `01–03`)
- nie psuje builda produkcyjnego
- testy przechodzą (unit + minimum e2e smoke, jeśli dotyczy krytycznego flow)

---

## 5) Lint/format i standardy TypeScript

Must-have:
- TypeScript strict
- ESLint jako bramka jakości
- Prettier jako jedyny formatter

Zasady:
- formatowanie automatyczne, nie “ręczne style”
- brak wyciszania lintów “bo przeszkadza”
- jeżeli musisz wyciszyć regułę, uzasadnij komentarzem

---

## 6) Testy: minimalny standard

### 6.1 Unit
- testujemy logikę w serwisach / store / use-cases (nie w DOM)
- dla krytycznych przypadków: walidacje, mapowania błędów, auth flow, retry

### 6.2 E2E smoke (minimum)
Co najmniej:
- start aplikacji
- login (jeśli jest już wpięty) lub mock flow auth
- 1 kluczowy scenariusz biznesowy

**Uwaga praktyczna:** jeśli Keycloak nie jest dostępny w CI, testy e2e mogą używać:
- mock auth (feature flag / test env), albo
- testowego realm + test user w pipeline (bez sekretów w repo)

---

## 7) CI/CD – pipeline jakości (propozycja)

Minimalny pipeline na PR i na main:
1. **Install**
2. **Lint**
3. **Unit tests**
4. **Build (prod)** — weryfikacja tree-shaking i configów
5. *(opcjonalnie)* **E2E smoke**
6. *(opcjonalnie)* **Dependency audit**

Dodatkowo:
- pipeline powinien failować na:
  - błędach lint
  - błędach testów
  - błędzie builda
- cache node_modules/pnpm/yarn dla szybkości (w zależności od menedżera)

---

## 8) Kontrola zależności (ważne dla mobile performance)

Zasady:
- każda większa biblioteka wymaga uzasadnienia (rozmiar + alternatywy)
- preferuj importy selektywne (tree-shaking)
- ciężkie moduły ładowane dynamicznie (lazy import)
- aktualizacje Angulara i deps regularnie (małe kroki)

---

## 9) Bezpieczeństwo i zgodność (przygotowanie pod Play)

Must-have:
- brak sekretów i danych wrażliwych w logach
- token storage przez abstrakcję (web/mobile) – zgodnie z `01–03`
- uprawnienia mobilne tylko gdy konieczne (docelowo)

---

## 10) Release i tagowanie

Rekomendacja:
- release’y tagowane semver: `vMAJOR.MINOR.PATCH`
- changelog generowany z commitów (Conventional Commits ułatwia)

---

## 11) Checklist PR (krótka)

Przed merge:
- [ ] API tylko przez gateway / brak hardcode URL
- [ ] brak `window/document/localStorage` w logice
- [ ] responsywność sprawdzona (min. mobile viewport)
- [ ] loading/error/empty (jeśli dotyczy)
- [ ] unit testy dodane/uzupełnione
- [ ] build prod przechodzi
- [ ] brak nowych ciężkich zależności bez uzasadnienia
- [ ] brak sekretów, brak wrażliwych danych w logach

---

## 12) Spójność z pozostałymi dokumentami

- `01-general-pwa.md` — zasady ogólne PWA/mobile + gateway + Keycloak
- `02-architecture-and-folders.md` — warstwy i granice importów
- `03-capacitor-playstore.md` — gotowość pod Capacitor i Play

Ten plik opisuje proces (repo + CI), tak aby **nie łamać** zasad z 01–03.
