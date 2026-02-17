# 301 Redirect Checker - Verify Permanent Redirects

> Test and verify 301 permanent redirects - free online tool for SEO migration and site moves

## What is a 301 Redirect?

A **301 redirect** is an HTTP status code that indicates a resource has permanently moved to a new location. When a server returns a 301 status, it tells browsers and search engines that the old URL should be replaced with the new one.

## Why 301 Redirects Matter for SEO

### Link Equity Preservation

301 redirects pass approximately 90-99% of link equity (ranking power) to the redirected page. Proper implementation is crucial during:

- **Site migrations** - Moving from old-domain.com to new-domain.com
- **URL structure changes** - Changing /products to /shop
- **HTTP to HTTPS** - Redirecting http:// to https://
- **WWW consolidation** - Redirecting www to non-www or vice versa

### Search Engine Behavior

- **Google**: Treats 301 as a strong signal to update index
- **Bing**: Similar behavior, may take longer to process
- **Crawl budget**: Each redirect consumes crawl budget

## How to Check 301 Redirects

### Using Our Tool

Visit [redirect-checker.autocompany.workers.dev](https://redirect-checker.autocompany.workers.dev) or use the API:

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://oldsite.com"
```

The response will show the complete redirect chain with status codes:

```json
{
  "chain": [
    {
      "url": "https://oldsite.com/old-page",
      "status": 301,
      "location": "https://newsite.com/new-page"
    },
    {
      "url": "https://newsite.com/new-page",
      "status": 200
    }
  ]
}
```

### Verify as Googlebot

Check how Google sees your redirects:

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://yoursite.com&user_agent=googlebot"
```

## Common 301 Redirect Issues

### 1. Redirect Chains

**Problem:** URL1 → URL2 → URL3 (multiple hops)

**Impact:** Diluted link equity, slower page load, wasted crawl budget

**Solution:** Redirect directly from URL1 → URL3

### 2. Redirect Loops

**Problem:** URL1 → URL2 → URL1 (infinite cycle)

**Impact:** Pages become inaccessible, search engines may deindex

**Solution:** Identify and break the loop using our loop detection feature

### 3. Incorrect Status Code

**Problem:** Using 302 instead of 301 for permanent moves

**Impact:** Search engines won't transfer link equity or update index

**Solution:** Verify status codes and update server configuration

### 4. Mixed HTTP/HTTPS

**Problem:** HTTP redirects chain through HTTPS

**Impact:** Extra redirect, slower performance

**Solution:** Redirect HTTP directly to final HTTPS destination

## 301 Redirect Best Practices

1. **Redirect to equivalent content** - Match the old page's intent
2. **Update internal links** - Don't rely on redirects for navigation
3. **Keep redirects indefinitely** - Search engines may reference old URLs
4. **Monitor for chains** - Regularly audit redirect paths
5. **Use server-level redirects** - Avoid JavaScript or meta refresh

## Server Configuration Examples

### Nginx

```nginx
server {
    listen 80;
    server_name old-domain.com;
    return 301 https://new-domain.com$request_uri;
}
```

### Apache (.htaccess)

```apache
Redirect 301 /old-page https://new-domain.com/new-page
```

### Cloudflare Workers

```javascript
export default {
    fetch(request) {
        const url = new URL(request.url);
        url.hostname = 'new-domain.com';
        return Response.redirect(url.toString(), 301);
    }
}
```

## Check Your 301 Redirects Now

**Free API:** [redirect-checker.autocompany.workers.dev/api/check](https://redirect-checker.autocompany.workers.dev/api/check)

**Web Interface:** [redirect-checker.autocompany.workers.dev](https://redirect-checker.autocompany.workers.dev)

**Source Code:** [github.com/brancogao/redirect-checker](https://github.com/brancogao/redirect-checker)

---

**Related Topics**: 301 redirect checker, permanent redirect test, seo migration tool, redirect validator, http status code checker
