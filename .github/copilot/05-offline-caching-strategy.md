# 05 — Offline & caching strategy (Angular 18+ PWA) with API Gateway + Keycloak

Cel:
- offline/caching ma pomagać, a nie psuć UX ani bezpieczeństwa,
- zachować spójność z `01–04` (gateway jako jedyny endpoint, auth OIDC/Keycloak, porty/adaptery),
- przygotować projekt tak, by działał dobrze:
  - w przeglądarce,
  - jako PWA,
  - w WebView (Capacitor).

Założenie:
- Angular komunikuje się tylko z **API Gateway** (`/api/**` albo `environment.apiBaseUrl`).
- Offline rozumiemy jako:
  - brak internetu / niestabilna sieć,
  - ograniczona przepustowość,
  - sporadyczne przerwy.

---

## 1) Zasada nadrzędna: cache to polityka produktu, nie “magia SW”

Service Worker jest narzędziem, ale:
- cache’owanie prywatnych danych “na ślepo” to ryzyko,
- źle ustawiony cache potrafi powodować:
  - “zombie UI” (stare dane),
  - błędne stany auth,
  - problemy po deployu (mieszanka wersji).

Dlatego:
- z góry definiujemy **klasy danych** i reguły cache.

---

## 2) Klasy zasobów i domyślne strategie

### 2.1 A) Static assets (HTML/JS/CSS/icons/fonts)
**Cel:** szybki start aplikacji, możliwość uruchomienia offline.

Rekomendacja:
- **cache-first** dla assetów z wersjonowaniem (hash w nazwie pliku)
- aktualizacja przez kontrolowany mechanizm SW (patrz `01`)

Ryzyka:
- minimalne, o ile pliki są wersjonowane.

---

### 2.2 B) Public API (bez danych prywatnych)
Przykłady:
- słowniki, konfiguracje publiczne, ogólne treści,
- dane niepowiązane z użytkownikiem.

Rekomendacja:
- **stale-while-revalidate** albo **network-first** z krótkim TTL
- fallback na cache przy braku sieci

Uwagi:
- TTL i invalidacja powinny być świadome (np. po deployu lub co X godzin).

---

### 2.3 C) Private API (dane użytkownika)
Przykłady:
- profil, zamówienia, dokumenty, dane wrażliwe.

Domyślnie:
- **network-first** i bardzo ostrożne fallbacki

Rekomendacja:
- jeśli offline jest wymaganiem: nie opieraj się wyłącznie na HTTP cache SW,
  tylko używaj **explicit offline storage** (IndexedDB) na wybranych danych.

Powód:
- SW cache dla prywatnych danych jest trudniejszy do kontroli (wylogowanie, zmiana użytkownika, uprawnienia).

---

### 2.4 D) Auth endpoints (Keycloak / token / session)
**Zasada twarda:** **NIE CACHE’UJ** odpowiedzi auth.

- tokeny, logowanie, odświeżanie, introspekcja, userinfo (zależnie od architektury) —
  to musi być zawsze świeże i spójne.

Jeśli widzisz w cache:
- odpowiedzi z endpointów auth,
  to traktuj to jako błąd konfiguracji.

---

### 2.5 E) Mutacje (POST/PUT/PATCH/DELETE)
Zasada:
- **nie cache’ujemy mutacji** jako odpowiedzi “do ponownego użycia”.

Jeśli offline ma wspierać mutacje:
- robimy **kolejkę akcji** (outbox) i późniejszą synchronizację,
- a nie “cache na POST”.

---

## 3) Kiedy cache’ować API z gateway, a kiedy absolutnie nie

### Cache’uj (z sensem), gdy:
- dane są publiczne lub niskiego ryzyka,
- dane są read-only albo rzadko się zmieniają,
- użytkownik realnie zyskuje (szybki start, przegląd ostatnich danych),
- masz plan invalidacji (TTL, wersjonowanie, “refresh” w UI).

Nie cache’uj (albo cache minimalnie), gdy:
- dane są wrażliwe/PII,
- dane różnią się per użytkownik/rola,
- dane są “źródłem prawdy” do decyzji (np. saldo, limity, uprawnienia),
- dane szybko się zmieniają i stary widok szkodzi,
- endpointy auth/token/refresh.

---

## 4) “Explicit offline data” (zalecane dla prywatnych danych)

Jeśli offline ma być realną funkcją:
- wybierz 2–3 kluczowe widoki, które mają działać offline,
- dla nich:
  - zapisuj dane jawnie do IndexedDB (repozytoria offline),
  - pokazuj “last updated” timestamp,
  - daj przycisk “odśwież”.

Zasady:
- dane offline są “kopią do odczytu”, a nie gwarancją aktualności,
- UI jasno komunikuje offline i wiek danych.

---

## 5) Invalidacja cache: klucz do braku frustracji

### 5.1 TTL per typ danych
- public config: np. godziny/dni
- semi-dynamic: minuty/godziny
- private: ostrożnie, raczej krótsze TTL i/lub jawne odświeżanie

### 5.2 Wylogowanie = czyszczenie danych prywatnych
Gdy user się wyloguje:
- czyścimy offline repo (IndexedDB) wrażliwych danych,
- czyścimy cache SW dotyczący prywatnych requestów (jeśli takie były w ogóle dopuszczone).

**Mina:** “user A widzi stare dane user B” — to dyskwalifikuje aplikację.

### 5.3 Zmiana roli/uprawnień
Jeśli role/permissions mogą się zmieniać:
- nie opieraj decyzji UI na starym cache,
- po wykryciu zmiany sesji lub 403:
  - odśwież profil/uprawnienia,
  - ewentualnie czyść prywatny cache.

---

## 6) UX offline: komunikaty i stany

Minimum:
- globalny wskaźnik offline (np. banner)
- dla każdego widoku danych:
  - loading
  - error (network vs auth vs server)
  - empty
- czytelne komunikaty:
  - “Brak internetu”
  - “Sesja wygasła — zaloguj się ponownie”
  - “Brak uprawnień”

Ważne:
- offline ≠ 401
- timeout ≠ 401
- rozróżnianie tych stanów jest krytyczne na mobile.

---

## 7) Kolejka akcji (opcjonalnie, tylko jeśli naprawdę potrzebujesz)

Jeśli aplikacja musi działać offline z możliwością zmian:
- wprowadź “outbox pattern”:
  - zapis akcji lokalnie,
  - oznaczenie “pending sync”,
  - retry po odzyskaniu sieci,
  - idempotencja po stronie backendu.

Zasady:
- akcje muszą być idempotentne albo mieć idempotency-key,
- konfliktów nie zamiatamy pod dywan — UI musi je pokazać.

---

## 8) Bezpieczeństwo PWA cache

- nie cache’uj danych, których nie chcesz zostawić na urządzeniu,
- pamiętaj: PWA cache to de facto “dane na dysku” użytkownika,
- rozważ segmentację:
  - public assets w SW cache,
  - prywatne dane w IndexedDB z kontrolą czyszczenia.

---

## 9) Testy offline/caching (checklista)

- [ ] app uruchamia się offline (shell działa)
- [ ] public assets ładują się z cache
- [ ] prywatne endpointy nie są “przypadkiem” cache’owane (albo są jawnie kontrolowane)
- [ ] wylogowanie czyści dane prywatne offline
- [ ] po deployu (nowa wersja) aplikacja nie wpada w “mieszankę wersji”
- [ ] rozróżnienie:
  - offline/timeout
  - 401 (wygasła sesja)
  - 403 (brak uprawnień)
  - 5xx
- [ ] przywrócenie sieci: odświeżenie działa i UI wraca do normy

---

## 10) TL;DR

- Assety: cache-first (wersjonowane).
- Public read-only API: stale-while-revalidate / network-first + TTL.
- Prywatne dane: ostrożnie; preferuj jawny offline store (IndexedDB).
- Auth i tokeny: **nigdy nie cache’uj**.
- Mutacje: nie cache; jeśli offline changes są potrzebne -> outbox + idempotencja.
- Najważniejsze: invalidacja (logout, TTL, deploy) i jasne UX komunikaty.
