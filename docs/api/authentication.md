# Authentication & Profile API

## Base URL

`http://localhost:3001/api` mengikuti [contoh konfigurasi](../../README.md#konfigurasi-environment). Jika `PORT=3000`, gunakan `http://localhost:3000/api` saat menguji endpoint. Client menambahkan path `/api` sendiri.

Selesaikan [migrasi](../../README.md#database) sebelum registrasi. Setelah login, periksa `GET /api/auth/me` di browser yang sama. [Moonlit Commons](../commons.md) memeriksa cookie sesi dan origin saat membuka namespace `/commons`.

## Authentication Method

- Server-side session
- MySQL session storage
- HttpOnly cookie
- Cookie name: afterhours.sid
- Session lifetime: 7 days
- Password hashing: Scrypt

## Endpoints

| Method | Endpoint       | Session  |
| ------ | -------------- | -------- |
| POST   | /auth/register | No       |
| POST   | /auth/login    | No       |
| GET    | /auth/me       | Yes      |
| POST   | /auth/logout   | Optional |
| GET    | /profile/me    | Yes      |
| PUT    | /profile/me    | Yes      |

## Registration Rules

- Username: 3–40 ASCII letters, numbers or underscores
- Username is normalized to lowercase
- Password: 8–128 characters
- Username must be unique

## Profile Update

Contoh permintaan

```json
{
  "username": "midnight_soul",
  "avatar": "cat"
}
```

Available avatars:

- moon
- cat
- fox
- star
- cloud
- frog
- null (default)

## HTTP Status Codes

| Status | Description                      |
| ------ | -------------------------------- |
| 200    | Request successful               |
| 201    | Account created                  |
| 400    | Invalid input                    |
| 401    | Invalid or expired session       |
| 403    | Origin not allowed               |
| 404    | User not found                   |
| 409    | Username already taken           |
| 429    | Too many authentication attempts |
| 500    | Internal server error            |

## Security

- Passwords are hashed before database storage.
- Session tokens are stored as hashes.
- Protected API endpoints validate sessions.
- Profile changes use the authenticated user ID.
- Authentication cookies are HttpOnly.
- Secure cookies are enabled in production.

## Development Limitations

- Rate limiting uses an in-memory store.
- Private Socket.IO events require separate authorization.
- Expired session cleanup is not yet automated.
