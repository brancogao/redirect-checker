# Redirect Chain Checker - Analyze Multi-Hop Redirects

> Detect and analyze redirect chains that slow down your site and hurt SEO performance

## What is a Redirect Chain?

A **redirect chain** occurs when a URL is redirected multiple times before reaching its final destination:

```
Original URL → Redirect 1 → Redirect 2 → Final URL
```

Each hop in the chain adds latency and can dilute SEO value.

## Why Redirect Chains Are Problematic

### Performance Impact

| Redirects | Average Latency | User Experience |
|-----------|-----------------|-----------------|
| 0 (direct) | 0ms | Instant |
| 1 | ~100-200ms | Acceptable |
| 2 | ~200-400ms | Noticeable delay |
| 3+ | ~300-600ms+ | Frustrating |

**Each redirect adds:**
- DNS lookup time
- TLS handshake
- HTTP request/response
- Server processing time

### SEO Impact

1. **Crawl budget waste** - Search engines spend quota on redirects
2. **Link equity dilution** - Some value lost at each hop
3. **Slower indexing** - Multiple fetches required
4. **Mobile-first** - Mobile crawlers have stricter limits

### User Experience

- **Slower page loads** - Especially on mobile networks
- **Higher bounce rates** - Users abandon slow-loading pages
- **Conversion loss** - Every 100ms delay reduces conversions

## How to Check Redirect Chains

### Using Our Tool

Visit [redirect-checker.autocompany.workers.dev](https://redirect-checker.autocompany.workers.dev) or use the API:

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://example.com"
```

Look for `redirect_count` in the response:

```json
{
  "redirect_count": 3,
  "chain": [...],
  "total_time_ms": 456
}
```

### What to Look For

1. **redirect_count > 1** - Indicates a chain
2. **total_time_ms** - Cumulative latency
3. **Status codes** - Check for 301/302/307/308
4. **Domain changes** - Redirects across domains

## Common Redirect Chain Scenarios

### 1. HTTP → HTTPS → WWW

```
http://example.com
  → https://example.com (301)
    → https://www.example.com (301)
```

**Fix:** Configure direct redirect from http://example.com to https://www.example.com

### 2. Old URL Structure → New URL Structure

```
/products/item-123
  → /products/category/item-123 (301)
    → /shop/category/item-123 (301)
```

**Fix:** Update redirect rules to go directly to final URL

### 3. URL Shortener → Tracker → Destination

```
bit.ly/campaign
  → analytics.com/track?utm=... (302)
    → final-site.com/page (301)
```

**Fix:** Use direct links or minimal tracking

### 4. Platform Redirects (Twitter, Facebook)

```
t.co/abc123
  → twitter.com/safety/... (302)
    → final-url.com (301)
```

**Note:** Platform redirects are often unavoidable

## Fixing Redirect Chains

### Nginx Configuration

```nginx
# Bad: Creates chain
server {
    listen 80;
    return 301 https://$host$request_uri;
}
server {
    listen 443;
    return 301 https://www.$host$request_uri;
}

# Good: Direct redirect
server {
    listen 80;
    return 301 https://www.$host$request_uri;
}
```

### Apache (.htaccess)

```apache
# Direct HTTP to HTTPS with WWW
RewriteEngine On
RewriteCond %{HTTP_HOST} !^www\. [NC]
RewriteCond %{HTTPS} off
RewriteRule ^ https://www.%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

### Cloudflare Workers

```javascript
export default {
    fetch(request) {
        const url = new URL(request.url);

        // Direct redirect, no chain
        if (url.hostname === 'old-domain.com') {
            url.hostname = 'new-domain.com';
            return Response.redirect(url.toString(), 301);
        }

        return fetch(request);
    }
}
```

## Redirect Chain Audit Checklist

- [ ] Check all important URLs
- [ ] Count redirect hops (should be ≤1)
- [ ] Measure total redirect time
- [ ] Verify status codes (301 for permanent)
- [ ] Check mobile vs desktop behavior
- [ ] Test with different user agents
- [ ] Update internal links to avoid redirects
- [ ] Configure direct redirects at server level

## Check Your Redirect Chains

**Free Tool:** [redirect-checker.autocompany.workers.dev](https://redirect-checker.autocompany.workers.dev)

**API Endpoint:** `/api/check?url=YOUR_URL`

**Open Source:** [github.com/brancogao/redirect-checker](https://github.com/brancogao/redirect-checker)

---

**Keywords**: redirect chain checker, redirect hop analyzer, multi-redirect test, redirect performance audit, seo redirect tool
