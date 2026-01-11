# 🔐 MLOFA - Keycloak OAuth2 Login (GOTOWE!)

## ✅ Co zostało zaimplementowane:

### **1. Keycloak Configuration**
- ✅ Klient `mlofa-frontend` (publicClient, PKCE)
- ✅ Klient `mlofa-api-gateway-client` (confidential, backend)
- ✅ Redirect URIs: `http://localhost:4200/*`
- ✅ User: `test.user` / `test.user`

### **2. Angular Auth (BEZ zewnętrznych bibliotek!)**
- ✅ `AuthService` - OAuth2 PKCE flow
- ✅ `authInterceptor` - dodaje Bearer token
- ✅ `authGuard` - chroni /home route

### **3. Backend**
- ✅ API Gateway - OAuth2 Resource Server
- ✅ Home Service - weryfikuje JWT token
- ✅ CORS - pozwala localhost:4200

---

## 🚀 JAK TO URUCHOMIĆ:

### **Krok 1: Uruchom backend**

```bash
# Terminal 1: API Gateway
cd /home/boruta93/Programowanie/Projekty/mlofa/backend/api-gateway
export MLOFA_OIDC_CLIENT_SECRET='Ggx7aqKEAhC7y4hzGiFgSo9HAcLXvADn'
mvn spring-boot:run

# Terminal 2: Home Service
cd /home/boruta93/Programowanie/Projekty/mlofa/backend/home-service
mvn spring-boot:run
```

### **Krok 2: Uruchom frontend**

```bash
cd /home/boruta93/Programowanie/Projekty/mlofa-angular
npm start
```

### **Krok 3: Otwórz przeglądarkę**

```
http://localhost:4200
```

---

## 🎯 CO SIĘ STANIE:

```
1. Wchodzisz na: http://localhost:4200
   ↓
2. Angular przekierowuje na: /home (app.routes.ts)
   ↓
3. authGuard sprawdza czy zalogowany
   ↓
4. NIE - przekierowuje na Keycloak:
   http://localhost:9090/realms/mlofa-realm/protocol/openid-connect/auth?...
   ↓
5. Logujesz się: test.user / test.user
   ↓
6. Keycloak przekierowuje z powrotem:
   http://localhost:4200?code=ABC123...
   ↓
7. authGuard wykrywa ?code= i wywołuje authService.handleCallback()
   ↓
8. authService wymienia code na access_token (PKCE)
   ↓
9. Token zapisany w sessionStorage
   ↓
10. Przekierowanie na: http://localhost:4200/home
   ↓
11. HomeComponent ładuje się i wywołuje:
    GET /api/home/tiles
   ↓
12. authInterceptor dodaje:
    Authorization: Bearer <token>
   ↓
13. Proxy przekierowuje na: http://localhost:8080/api/home/tiles
   ↓
14. API Gateway weryfikuje token z Keycloak
   ↓
15. Routuje do home-service:8083
   ↓
16. home-service weryfikuje JWT i zwraca kafelki
   ↓
17. ✅ KAFELKI SIĘ WYŚWIETLAJĄ!
```

---

## 🔍 Debugging:

### **Sprawdź token w DevTools:**
```javascript
// Console (F12)
sessionStorage.getItem('access_token')
```

### **Sprawdź czy backend działa:**
```bash
# Health check
curl http://localhost:8080/actuator/health

# API (wymaga tokenu - będzie 401)
curl http://localhost:8080/api/home/tiles
```

### **Sprawdź czy Keycloak działa:**
```
http://localhost:9090
Login: admin / admin
Realm: mlofa-realm
Clients: mlofa-frontend, mlofa-api-gateway-client
```

---

## 📝 Pliki które zostały utworzone/zmienione:

### **Angular:**
```
src/app/core/
├── auth/
│   └── auth.service.ts          ✅ NOWY - OAuth2 PKCE
├── guards/
│   └── auth.guard.ts            ✅ NOWY - Chroni /home
└── interceptors/
    └── auth.interceptor.ts      ✅ NOWY - Dodaje Bearer token

src/app/
├── app.config.ts                ✅ ZMIENIONY - dodany interceptor
└── app.routes.ts                ✅ ZMIENIONY - dodany guard
```

### **Backend:**
```
infra/keycloak/
└── realm-export.json            ✅ ZMIENIONY - dodany klient mlofa-frontend
```

---

## ✅ TO WSZYSTKO!

**ZERO zewnętrznych bibliotek.**  
**Zgodne z Angular 18 + Keycloak 26.**  
**Best practices OAuth2 PKCE flow.**

**Uruchom teraz i ciesz się działającym logowaniem!** 🎉

---

## 🐛 Troubleshooting:

### Problem: "Nie udało się załadować kafelków"
✅ Sprawdź czy backend jest uruchomiony: `curl http://localhost:8080/actuator/health`

### Problem: Infinite redirect loop
✅ Wyczyść sessionStorage: `sessionStorage.clear()` i odśwież stronę

### Problem: 401 Unauthorized
✅ Sprawdź czy token jest w sessionStorage
✅ Sprawdź czy home-service ma poprawny `issuer-uri` w config

### Problem: CORS error
✅ Sprawdź czy `CorsConfig.java` w API Gateway ma `localhost:4200`

---

**Koniec dokumentacji. Gotowe do użycia!** ✅

