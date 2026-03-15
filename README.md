# URL Shortener API

A REST API for shortening URLs with click tracking, user authentication, and custom short codes.

Built with **Node.js**, **Express**, **PostgreSQL** and **Prisma ORM**.

## Features

- Shorten any URL (no account required)
- Custom short codes (e.g. `/my-link`)
- Expiration date for short URLs
- Click tracking with logs
- User registration and authentication (JWT)
- Dashboard: list and manage your own URLs
- Stats per URL: total clicks + recent click history

## Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Runtime    | Node.js                 |
| Framework  | Express.js              |
| Database   | PostgreSQL               |
| ORM        | Prisma                  |
| Auth       | JWT (jsonwebtoken)      |
| Password   | bcryptjs                |
| Short code | nanoid                  |

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/kaduAS/url-shortener-api.git
cd url-shortener-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/urlshortener_db"
JWT_SECRET="your_secret_key"
PORT=3000
BASE_URL="http://localhost:3000"
```

### 4. Run database migrations

```bash
npm run db:migrate
```

### 5. Start the server

```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Auth

| Method | Endpoint        | Auth     | Description         |
|--------|-----------------|----------|---------------------|
| POST   | /auth/register  | No       | Register a new user |
| POST   | /auth/login     | No       | Login               |
| GET    | /auth/me        | Required | Get current user    |

### URLs

| Method | Endpoint            | Auth     | Description              |
|--------|---------------------|----------|--------------------------|
| POST   | /urls               | Optional | Create short URL         |
| GET    | /urls/my            | Required | List your URLs           |
| GET    | /urls/:code/stats   | Required | URL stats + click logs   |
| DELETE | /urls/:code         | Required | Delete a URL             |

### Redirect

| Method | Endpoint   | Auth | Description                        |
|--------|------------|------|------------------------------------|
| GET    | /:code     | No   | Redirect to original URL           |

## Example Requests

### Shorten a URL (no account needed)

```bash
POST /urls
Content-Type: application/json

{
  "originalUrl": "https://www.google.com/search?q=nodejs+tutorial",
  "customCode": "google",       # optional
  "expiresInDays": 7            # optional
}
```

Response:
```json
{
  "id": "uuid",
  "originalUrl": "https://www.google.com/...",
  "shortCode": "google",
  "shortUrl": "http://localhost:3000/google",
  "clicks": 0,
  "expiresAt": "2026-03-21T00:00:00.000Z",
  "createdAt": "2026-03-14T00:00:00.000Z"
}
```

### Register and get your token

```bash
POST /auth/register
Content-Type: application/json

{
  "name": "Carlos Eduardo",
  "email": "carlos@email.com",
  "password": "minhasenha123"
}
```

### Get stats for a URL

```bash
GET /urls/google/stats
Authorization: Bearer <your_token>
```

Response:
```json
{
  "shortCode": "google",
  "shortUrl": "http://localhost:3000/google",
  "clicks": 42,
  "recentClicks": [
    { "clickedAt": "2026-03-14T10:00:00.000Z", "userAgent": "Mozilla/5.0..." }
  ]
}
```

## Project Structure

```
url-shortener-api/
├── prisma/
│   └── schema.prisma        # Database schema (User, Url, ClickLog)
├── src/
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── url.controller.js
│   │   └── redirect.controller.js
│   ├── middlewares/
│   │   ├── auth.js          # JWT validation
│   │   └── errorHandler.js  # Centralized error handler
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── url.routes.js
│   │   └── redirect.routes.js
│   ├── utils/
│   │   └── generateCode.js  # nanoid short code generator
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
└── package.json
```

## Author

**Carlos Eduardo Amaral Silva**  
[GitHub](https://github.com/kaduAS) • [LinkedIn](https://linkedin.com/in/carlos-eduardo-amaral-silva-65a0ba34a/) • kadusilvaamaral@gmail.com
