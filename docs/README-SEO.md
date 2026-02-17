# Redirect Checker - HTTP Redirect Chain Analyzer

> Analyze HTTP redirect chains, detect redirect loops, measure performance - free online tool for SEO professionals and developers

## What is a Redirect Checker?

A **redirect checker** is a tool that traces the complete path of HTTP redirects from a starting URL to its final destination. It helps you understand how URLs are being redirected and identify potential issues like redirect chains, redirect loops, or slow redirects.

## Why Check Redirect Chains?

### For SEO Professionals

- **Preserve link equity**: Each redirect can dilute page authority
- **Identify redirect chains**: Multiple hops slow down crawlers and users
- **Verify 301 vs 302**: Ensure permanent redirects are correctly configured
- **Check mobile redirects**: Verify proper mobile user agent handling

### For Developers

- **Debug URL routing**: Understand where redirects are happening
- **Detect redirect loops**: Find infinite redirect cycles
- **Measure performance**: Track response times at each hop
- **Test different user agents**: Verify behavior for bots vs browsers

## Features

- **Complete redirect chain tracing** - Follow 301, 302, 307, 308 redirects
- **Redirect loop detection** - Automatically identify circular redirects
- **Multiple User-Agent presets** - Test as Googlebot, Bingbot, Mobile, curl
- **Response time measurement** - Track latency at each hop
- **API-first design** - Integrate into your workflow

## Quick Start

### Web Interface

Visit [redirect-checker.autocompany.workers.dev](https://redirect-checker.autocompany.workers.dev) and enter any URL.

### API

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
  "chain": [
    {
      "url": "https://bit.ly/example",
      "status": 301,
      "location": "https://intermediate.com",
      "time_ms": 120
    },
    {
      "url": "https://intermediate.com",
      "status": 302,
      "location": "https://example.com/page",
      "time_ms": 98
    },
    {
      "url": "https://example.com/page",
      "status": 200,
      "time_ms": 124
    }
  ],
  "meta": {
    "checked_at": "2026-02-18T10:23:45.000Z",
    "user_agent": "RedirectChecker/1.0"
  }
}
```

## API Reference

### `GET /api/check`

Check the redirect chain for a URL.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string | Yes | URL to check |
| `user_agent` | string | No | User-Agent preset |
| `max_redirects` | number | No | Max redirects (default: 20, max: 50) |
| `timeout` | number | No | Timeout in ms (default: 10000) |

**User-Agent Presets:**

| Preset | Use Case |
|--------|----------|
| `default` | Standard browser-like requests |
| `googlebot` | Simulate Google's crawler |
| `bingbot` | Simulate Bing's crawler |
| `mobile` | Mobile device user agent |
| `curl` | Command-line tool |
| `apiclient` | API client |

**Example - Check as Googlebot:**

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://example.com&user_agent=googlebot"
```

### `GET /api/user-agents`

List all available User-Agent presets.

### `GET /health`

Health check endpoint.

## Common Use Cases

### 1. Verify 301 Redirects After Site Migration

After migrating a website, verify that old URLs properly redirect to new ones:

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://oldsite.com/old-page"
```

### 2. Detect Redirect Chains

Find URLs that go through multiple redirects:

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://bit.ly/example"
```

Look for `redirect_count > 1` to identify chains.

### 3. Check Googlebot Experience

Verify how Google sees your redirects:

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://yoursite.com&user_agent=googlebot"
```

### 4. Debug Shortened URLs

Uncover the final destination of shortened links:

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://t.co/xyz"
```

## HTTP Redirect Types

| Status Code | Type | Description |
|-------------|------|-------------|
| 301 | Permanent | Resource permanently moved |
| 302 | Found | Resource temporarily at different URL |
| 307 | Temporary | Temporary redirect, preserve method |
| 308 | Permanent | Permanent redirect, preserve method |

## Self-Hosting

Deploy your own instance on Cloudflare Workers:

```bash
# Clone the repository
git clone https://github.com/brancogao/redirect-checker.git
cd redirect-checker

# Install dependencies
npm install

# Deploy to Cloudflare Workers
npm run deploy
```

## Open Source

Redirect Checker is open source and available on [GitHub](https://github.com/brancogao/redirect-checker).

**License:** MIT

## Related Tools

- [Webhook Debugger](https://github.com/brancogao/webhook-debugger) - Inspect and debug webhooks

---

**Keywords**: redirect checker, http redirect analyzer, url redirect checker, 301 redirect checker, redirect chain checker, redirect loop detector, seo redirect tool
