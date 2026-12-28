# AFTERHOURS — Regression Testing

Dokumentasi ini menjelaskan urutan pengujian yang digunakan untuk memvalidasi
perubahan aplikasi dari development build hingga production smoke testing.

## 1. Automated Validation

```bash
npm run validate
```

Perintah ini menjalankan:

- type checking shared/server;
- ESLint frontend;
- shared matrix tests;
- server unit/API tests;
- frontend tests;
- production build.

## 2. Database Connectivity

```bash
npm run db:test
```

Pastikan `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`
konfigurasi server sudah benar.

## 3. Database Integration Testing

Wrapper npm menyiapkan database khusus `afterhours_test` secara otomatis:
database di-reset, schema/migration/seed dijalankan, lalu suite dipilih.
Konfigurasi MySQL dibaca dari `server/.env`; akun database memerlukan hak
CREATE/DROP database dan akses TCP.

### Lantern interactions

```bash
npm --prefix server run test:integration
```

### Story sessions

```bash
npm --prefix server run test:story-sessions
```

### Midnight Square

```bash
npm --prefix server run test:midnight-square
```

### Personal Room

```bash
npm --prefix server run test:personal-room
```

## 4. Production Build

```bash
npm run build
```

Untuk menjalankan hasil build pada port 3001:

```powershell
$env:NODE_ENV="demo"
$env:SERVE_CLIENT="true"
$env:CLIENT_ORIGIN="http://localhost:3001"
$env:PORT="3001"

npm start
```

## 5. Production Smoke Testing

Dengan production server aktif:

```bash
npm run test:smoke
```

Jika server dijalankan pada URL lain, set `SMOKE_BASE_URL` sebelum menjalankan
smoke test, misalnya:

```powershell
$env:SMOKE_BASE_URL="http://localhost:3001"
npm run test:smoke
```

Smoke test memvalidasi health/API, frontend shell dan routing fallback,
asset production, response 404, autentikasi anonim, security headers,
serta handshake Socket.IO.

## Release Checklist

- `npm run validate` berhasil.
- Database connectivity dan integration suite yang relevan berhasil.
- Production build berhasil dan dapat dilayani pada port 3001.
- Smoke test berhasil.
- Tidak ada error kritis pada browser console.
- API dan Socket.IO berfungsi.
- Ownership dan privacy data diverifikasi.
- Semua Matrix Lens menampilkan hasil yang valid.
- Environment scene dan decoration sprite termuat.

## Known Environment-dependent Tests

Integration suites MySQL tidak dijalankan pada `npm run validate`.
Suite tersebut memerlukan database test aktif dan environment/flag yang sesuai.
