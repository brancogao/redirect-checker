# URL Redirect Checker - Trace Any URL's Destination

> Discover where any shortened URL leads before clicking - free URL redirect tracer

## What is a URL Redirect Checker?

A **URL redirect checker** reveals the final destination of any URL, including shortened links, tracking URLs, and redirect chains. It helps you understand where a link will take you before you click it.

## Why Use a URL Redirect Checker?

### Security

- **Avoid phishing sites** - See if a shortened link leads to a suspicious domain
- **Detect malware distribution** - Verify the destination before visiting
- **Unmask tracking URLs** - Understand what data is being collected

### Marketing & Analytics

- **Verify affiliate links** - Confirm proper attribution
- **Debug URL shorteners** - Test bit.ly, t.co, and other short links
- **Audit campaign URLs** - Verify UTM parameters are preserved

### SEO

- **Check redirect status** - Verify 301 vs 302 redirects
- **Identify redirect chains** - Find multi-hop redirects hurting performance
- **Audit backlinks** - Verify redirect status of linking domains

## Supported URL Shorteners

Our tool can trace redirects from all major URL shortening services:

| Service | Example |
|---------|---------|
| bit.ly | bit.ly/example |
| t.co (Twitter) | t.co/abc123 |
| goo.gl (deprecated) | goo.gl/maps/... |
| TinyURL | tinyurl.com/example |
| ow.ly (Hootsuite) | ow.ly/abc123 |
| is.gd | is.gd/example |
| rebrand.ly | rebrand.ly/example |
| Custom shorteners | Any domain |

## How to Use

### Web Interface

1. Visit [redirect-checker.autocompany.workers.dev](https://redirect-checker.autocompany.workers.dev)
2. Paste any URL
3. Click "Check Redirects"
4. View the complete redirect chain

### API

```bash
curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://bit.ly/example"
```

**Response:**

```json
{
  "status": "success",
  "input_url": "https://bit.ly/example",
  "final_url": "https://destination.com/page",
  "redirect_count": 2,
  "total_time_ms": 342,
  "chain": [
    {
      "url": "https://bit.ly/example",
      "status": 301,
      "location": "https://intermediate.com"
    },
    {
      "url": "https://intermediate.com",
      "status": 302,
      "location": "https://destination.com/page"
    },
    {
      "url": "https://destination.com/page",
      "status": 200
    }
  ]
}
```

## Understanding Redirect Chains

A redirect chain occurs when a URL goes through multiple redirects before reaching the final destination:

```
bit.ly/link → tracker.com/track → affiliate.network → final-store.com
```

**Issues with long chains:**

1. **Slower page load** - Each redirect adds network latency
2. **Lost tracking data** - Some redirect methods strip UTM parameters
3. **SEO impact** - Link equity is diluted at each hop
4. **Mobile experience** - Mobile networks are more sensitive to latency

## Redirect Loop Detection

Our tool automatically detects redirect loops (circular redirects):

```json
{
  "status": "loop_detected",
  "loop_url": "https://example.com/page-b",
  "chain": [
    {"url": "https://example.com/page-a", "status": 301, "location": "https://example.com/page-b"},
    {"url": "https://example.com/page-b", "status": 301, "location": "https://example.com/page-a"}
  ]
}
```

## Check URL Redirects Now

**Free Tool:** [redirect-checker.autocompany.workers.dev](https://redirect-checker.autocompany.workers.dev)

**API:** [redirect-checker.autocompany.workers.dev/api/check](https://redirect-checker.autocompany.workers.dev/api/check)

**GitHub:** [github.com/brancogao/redirect-checker](https://github.com/brancogao/redirect-checker)

---

**Keywords**: url redirect checker, link redirect tracer, check shortened url, trace url destination, url unshortener, preview short links
