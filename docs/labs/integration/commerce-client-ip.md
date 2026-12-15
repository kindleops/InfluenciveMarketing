# Shared helper changed: `clientIp()` (Labs commerce)

For the Phase II owner. `src/server/next/auth.ts` `clientIp()` now calls
`ipFromHeaders()` in `src/server/auth/client-ip.ts`. Before this change it
read the leftmost `x-forwarded-for` hop, then `x-real-ip`.

## Which header, by platform

The platform decides which single header is trusted:

| Platform | How it is detected | Header read |
|---|---|---|
| Cloudflare Workers | `isWorkersRuntime()` in `src/server/platform.ts` (the runtime's `navigator.userAgent` is `Cloudflare-Workers`) | `cf-connecting-ip` only |
| Vercel | `VERCEL=1` | `x-vercel-forwarded-for`, then `x-real-ip` |
| Anything else (`next start`, a reverse proxy) | default | the rightmost `x-forwarded-for` hop |

No other header is read on any platform. For example, a `cf-connecting-ip`
header sent to a Vercel or local deployment is ignored.

## How addresses are cleaned

Only a well-formed IPv4 or IPv6 literal is accepted:

- IPv6 is canonicalised: lower case, no leading zeros, and RFC 5952 `::` compression. So `0:0:0:0:0:0:0:1` and `::1` are the same address.
- Zone ids (an interface name such as `eth0` after the address) are dropped.
- `::ffff:a.b.c.d` becomes `a.b.c.d`.
- Malformed values are rejected.

When no usable header is present the result is null.

## How customer signup uses it

- **Per visitor:** `ipBucket()`, which is an IPv4 address or an IPv6 /64.
- **Per network:** `ipNetwork()`, which is an IPv4 /24 or an IPv6 /48.
- **Per email address:** keyed by `rateKeyEmail` (lower case, no `+tag`, no dots for Gmail). A request refused for its IP is not counted against the address it names.
- **When the IP is null:** the per-visitor and per-network limits are skipped, and the per-email limit still applies.
- **Volume:** an unusual hourly volume of signup mail alerts the studio (an activity row and a staff notification). It never stops mail.

The email-link button, the consent-link button and consent requests also key
their limits on `ipBucket()`.

## Tests

`tests/domain/account-hardening.cjs` covers all of this on SQLite and Postgres:

- Each platform branch, with crafted header sets.
- Platform detection.
- `clientIp()` itself, through the request fake in `tests/domain/_next-loader.cjs`.
- Canonical forms and rejected values.
- The per-visitor and per-network limits.
- Signups without an IP.
- The volume alert.

## Proposal

`src/app/api/inquiry/route.ts`, `src/app/api/architect/route.ts` and
`src/app/api/consultant/route.ts` read the headers themselves. They could
call `ipFromHeaders(req.headers)` and key their limits on `ipBucket()`, so
that every route uses the same rule.
