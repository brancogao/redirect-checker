# Redirect Checker

> HTTP redirect chain analyzer for developers - API-first design

## Development

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Run tests
npm test

# Type check
npm run cf-typegen
```

## Deployment

```bash
# Deploy to Cloudflare Workers
npm run deploy
```

## API

### `GET /api/check`

Check the redirect chain for a URL.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string | Yes | URL to check |
| `user_agent` | string | No | User-Agent preset (default, googlebot, bingbot, mobile, curl, apiclient) |
| `max_redirects` | number | No | Maximum redirects to follow (default: 20, max: 50) |
| `timeout` | number | No | Request timeout in ms (default: 10000) |

**Example:**

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://bit.ly/example"
```

**Response:**

```json
{
  "status": "success",
  "input_url": "https://bit.ly/example",
  "final_url": "https://example.com/page",
  "redirect_count": 2,
  "total_time_ms": 342,
  "chain": [...],
  "meta": {
    "checked_at": "2026-02-18T10:23:45.000Z",
    "user_agent": "RedirectChecker/1.0"
  }
}
```

### `GET /api/user-agents`

List available User-Agent presets.

### `GET /health`

Health check endpoint.

## Tech Stack

- **Runtime:** Cloudflare Workers
- **Language:** TypeScript
- **Test Framework:** Vitest with Workers pool
