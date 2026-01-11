# MLOFA Angular Frontend

Aplikacja frontendowa platformy MLOFA zbudowana w Angular 18+ zgodnie z zasadami PWA i gotowa do migracji na Capacitor/mobile.

## Wymagania

- Node.js 18+
- npm lub pnpm
- Backend uruchomiony na `http://localhost:8080` (API Gateway)

## Instalacja

```bash
npm install
```

## Uruchomienie w trybie deweloperskim

```bash
npm start
```

Aplikacja będzie dostępna pod adresem: `http://localhost:4200`

## Testy

### Testy jednostkowe
```bash
npm test
```

### Testy jednostkowe (single run)
```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

## Build

### Development
```bash
npm run build
```

### Production
```bash
npm run build -- --configuration production
```

## Struktura projektu

Zgodnie z `02-architecture-and-folders.md`:

```
src/app/
├── core/                    # Singletony, interceptory, konfiguracja
│   └── http/
│       └── clients/        # Klienci HTTP do mikroserwisów
├── domain/                 # Modele domenowe (bez zależności od Angulara)
│   └── models/
├── features/               # Feature-first (lazy loading)
│   └── home/
│       ├── pages/
│       ├── services/
│       └── routes.ts
├── shared/                 # Współdzielone komponenty UI
└── environments/           # Konfiguracja środowisk
```

## Połączenie z backendem

Frontend komunikuje się **wyłącznie** z API Gateway (`http://localhost:8080`).

Konfiguracja URL-i w plikach:
- Development: `src/environments/environment.development.ts`
- Production: `src/environments/environment.ts`

## Zasady commitów

Używamy Conventional Commits:
- `feat(feature): opis` - nowa funkcja
- `fix(feature): opis` - poprawka
- `refactor(feature): opis` - refaktor
- `test(feature): opis` - testy
- `docs: opis` - dokumentacja

## Definition of Done

Każdy PR musi spełniać:
- ✅ Działa na desktop i mobile viewport
- ✅ Ma obsługę loading/error/empty
- ✅ Nie używa `window/localStorage` bezpośrednio w logice
- ✅ API tylko przez Gateway (brak hardcoded URL)
- ✅ Testy jednostkowe przechodzą
- ✅ Build produkcyjny działa

## Dokumentacja architektury

Zobacz `.github/copilot/`:
- `01-general-pwa.md` - Zasady PWA/mobile
- `02-architecture-and-folders.md` - Struktura projektu
- `03-capacitor-playstore.md` - Przygotowanie pod mobile
- `04-security-auth-notes.md` - Auth i bezpieczeństwo
- `05-offline-caching-strategy.md` - Strategia offline

## Troubleshooting

### Backend nie odpowiada
Upewnij się, że API Gateway działa na `http://localhost:8080`:
```bash
curl http://localhost:8080/actuator/health
```

### CORS errors
Backend (API Gateway) musi mieć skonfigurowane CORS dla `http://localhost:4200`

