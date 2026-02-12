# Bitwarden TOTP API

A TypeScript Express API that retrieves Bitwarden TOTP tokens via CLI.

## Features

- 🔒 Type-safe TypeScript implementation
- 🛡️ Security improvements (input sanitization, command injection prevention)
- ⚙️ Environment variable configuration
- 🐳 Docker support with multi-stage build
- 🎯 CORS support with origin validation
- 💚 Health check endpoint
- 📝 Structured error responses

## Prerequisites

- Node.js >= 20.0.0
- Bitwarden CLI installed and logged in
- Bitwarden vault unlocked

## Installation

```bash
npm install
```

## Configuration

Configure via environment variables:

```bash
# Port (default: 80)
PORT=80

# Bitwarden CLI path (default: /Users/ondrej.maxa/.local/bin/bw)
BITWARDEN_CLI_PATH=/usr/local/bin/bw

# Bitwarden session token (required for CLI authentication)
BW_SESSION=your-session-token-here

# Allowed origins (comma-separated, optional)
# If not set, all origins are allowed
ALLOWED_ORIGINS=https://example.com,https://app.example.com

# Node environment (default: development)
NODE_ENV=production
```

## Development

Start development server with hot reload:

```bash
npm run dev
```

## Build

Build TypeScript to JavaScript:

```bash
npm run build
```

## Production

Start production server:

```bash
npm run build
npm start
```

## Docker

Build and run with Docker:

```bash
docker build -t bitwarden-api .
docker run -p 80:80 bitwarden-api
```

Run with custom port:

```bash
docker run -p 8080:8080 -e PORT=8080 bitwarden-api
```

Run with Bitwarden login credentials:

```bash
docker run -p 80:80 \
  -e BW_EMAIL=your@email.com \
  -e BW_PASSWORD=your-master-password \
  -e ALLOWED_ORIGINS=https://example.com \
  bitwarden-api
```

Or mount your local Bitwarden config directory:

```bash
docker run -p 80:80 \
  -v ~/.config/Bitwarden\ CLI:/root/.config/Bitwarden\ CLI:ro \
  -e BW_SESSION=your-local-session-token \
  bitwarden-api
```

**Note:** The container will automatically log in and sync your vault on startup if `BW_EMAIL` and `BW_PASSWORD` are provided.

## API Endpoints

### `GET /`

Retrieve TOTP token for domain extracted from Origin header.

**Headers:**
- `Origin` (required): The origin requesting the TOTP token

**Response:**
```
123456
```

**Error Response:**
```json
{
  "error": "Bad Request",
  "message": "Origin header is required",
  "statusCode": 400
}
```

### `GET /health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok"
}
```

## Code Quality

Type checking:
```bash
npm run type-check
```

Check code (lint + format):
```bash
npm run check
```

Fix issues automatically:
```bash
npm run check:fix
```

Lint only:
```bash
npm run lint
```

Format code:
```bash
npm run format
```

Check formatting:
```bash
npm run format:check
```

## Project Structure

```
src/
├── index.ts          # Main Express app
├── config.ts         # Configuration with env vars
├── types.ts          # TypeScript type definitions
└── utils/
    └── shell.ts      # Shell execution utilities
```

## Security

- Input sanitization prevents command injection
- Domain extraction from origin header
- Configurable allowed origins
- Command timeouts (10s default)
- Buffer limits to prevent memory issues
- Error message hiding in production

## Migration from JavaScript

This project was migrated from JavaScript to TypeScript with the following improvements:

- ✅ Type safety with strict TypeScript
- ✅ Environment variable configuration (no hardcoded values)
- ✅ Input validation and sanitization
- ✅ Proper error handling with JSON responses
- ✅ OPTIONS preflight handling
- ✅ Health check endpoint
- ✅ Modern tooling (tsx, Biome)
- ✅ Docker optimization (Alpine-based)
