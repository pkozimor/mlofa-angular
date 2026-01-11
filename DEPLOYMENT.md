# MLOFA - Deployment Guide

## Architektura

### Development
- **Frontend**: `localhost:4200` (ng serve + proxy)
- **Backend**: `localhost:8080` (API Gateway)
- **Proxy**: Angular proxy.conf.json → `/api/**` → `:8080`

### Production
- **Frontend**: nginx container `:80` (statyczne pliki Angular)
- **Backend**: osobne kontenery (API Gateway, mikroserwisy)
- **Routing**: nginx proxy `/api/**` → API Gateway

### Mobile (Capacitor)
- **Development**: ładuje lokalne pliki z `webDir`
- **Production**: wskazuje na `https://mlofa.com` (nginx)

---

## 🚀 Deployment

### 1. Development (lokalne testowanie)

```bash
# Terminal 1: Backend
cd mlofa/backend/api-gateway
export MLOFA_OIDC_CLIENT_SECRET='Ggx7aqKEAhC7y4hzGiFgSo9HAcLXvADn'
mvn spring-boot:run

# Terminal 2: Frontend
cd mlofa-angular
npm start  # Używa proxy.conf.json
```

Otwórz: `http://localhost:4200`

---

### 2. Production (Docker Compose)

```bash
# Build Angular
cd mlofa-angular
npm run build

# Uruchom wszystko
docker-compose -f docker-compose.prod.yml up -d

# Sprawdź
curl http://localhost/health
curl http://localhost/api/home/tiles
```

Otwórz: `http://localhost`

---

### 3. Capacitor (Mobile)

#### Pierwsze uruchomienie:
```bash
cd mlofa-angular

# Zainstaluj Capacitor
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android

# Inicjalizuj
npx cap init

# Dodaj platformę Android
npx cap add android
```

#### Build i sync:
```bash
# 1. Zbuduj Angular
npm run build

# 2. Sync do Capacitor
npx cap sync android

# 3. Otwórz w Android Studio
npx cap open android
```

#### Development z live reload:
```bash
# 1. Uruchom Angular dev server
npm start

# 2. W capacitor.config.ts ustaw:
server: {
  url: 'http://192.168.1.X:4200',  # Twoje lokalne IP
  cleartext: true
}

# 3. Sync i uruchom
npx cap sync android
npx cap run android
```

---

## 🏗️ Kubernetes (przyszłość)

### Deployments:

```yaml
# frontend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mlofa-frontend
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: nginx
        image: mlofa-frontend:latest
        ports:
        - containerPort: 80
---
# api-gateway-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
spec:
  replicas: 2
  template:
    spec:
      containers:
      - name: api-gateway
        image: mlofa-api-gateway:latest
        ports:
        - containerPort: 8080
```

### Ingress:
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: mlofa-ingress
spec:
  rules:
  - host: mlofa.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: api-gateway
            port:
              number: 8080
      - path: /
        pathType: Prefix
        backend:
          service:
            name: mlofa-frontend
            port:
              number: 80
```

---

## 📱 Google Play Release

### 1. Przygotowanie:
```bash
# Build production
npm run build -- --configuration production

# Sync Capacitor
npx cap sync android
npx cap open android
```

### 2. W Android Studio:
1. Build → Generate Signed Bundle / APK
2. Wybierz: **Android App Bundle (.aab)**
3. Podpisz keystore
4. Build Release

### 3. Upload do Play Console:
- Internal testing → Upload AAB
- Wypełnij metadata (screenshots, opis)
- Submit for review

---

## ✅ Checklist deployment

### Frontend:
- [ ] `npm run build` działa bez błędów
- [ ] `dist/` zawiera index.html i chunki
- [ ] Routing działa (odświeżenie na /home)
- [ ] API calls działają przez proxy

### Backend:
- [ ] Wszystkie serwisy rejestrują się w Eureka
- [ ] API Gateway proxy działa
- [ ] Health checks OK
- [ ] Keycloak redirect działa

### Mobile:
- [ ] `capacitor.config.ts` wskazuje na właściwy URL
- [ ] Build APK/AAB działa
- [ ] Logowanie przez Keycloak działa
- [ ] Deep links skonfigurowane
- [ ] Permissions w AndroidManifest.xml

---

## 🔒 Security Checklist

- [ ] HTTPS w produkcji (Let's Encrypt)
- [ ] MLOFA_OIDC_CLIENT_SECRET w secrets (nie w repo!)
- [ ] CORS tylko dla zaufanych domen
- [ ] CSP headers w nginx
- [ ] Keystore backup (Android signing)

---

## 📊 Monitoring

- [ ] Logi z kontenerów (Docker logs)
- [ ] Metrics z Actuator
- [ ] Eureka Dashboard: http://localhost:8761
- [ ] Frontend bundle size < 500KB

---

**Status**: Architektura gotowa dla mikroserwisów + PWA + Capacitor ✅

