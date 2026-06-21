---
name: HeritageConnect stack decisions
description: Key gotchas and decisions for the HeritageConnect ancestry platform build.
---

## Orval Codegen Collision Rule
Endpoints with BOTH a path param AND query params generate `*Params` in both `generated/api.ts` AND `generated/types/` — causing TS2308 collision. Fix: remove optional query params from sub-resource endpoints (e.g. `/persons/{id}/ancestors`, `/persons/{id}/descendants`, `/persons/{id}/tree`). Only list endpoints (no path param) may have query params.

**Why:** Orval generates `GetPersonAncestorsParams` in two places when both a path `{id}` and query params exist on the same endpoint.

**How to apply:** Before adding query params to any endpoint that already has a path param, check if it's a sub-resource endpoint. If so, omit query params from the spec.

## Clerk Package Versions
Design subagent used `@clerk/react@^4.30.0` and `@clerk/themes@^1.7.9` — both invalid. Correct versions:
- `@clerk/react`: `^6.10.4`
- `@clerk/themes`: `^2.4.57`
- `@clerk/express` (server): `^2.1.30`

**Why:** Clerk major version jumped; v4 doesn't exist in registry.

## API Server Packages
These must be in api-server's `package.json` (they are NOT in the workspace catalog):
- `@clerk/express` — Clerk server middleware
- `http-proxy-middleware` — Clerk proxy forwarding
- `@aws-sdk/client-s3` — S3 uploads
- `@aws-sdk/s3-request-presigner` — pre-signed URLs

## S3 Upload Flow
1. POST `/api/media/upload-url` → get pre-signed PUT URL
2. PUT file directly to S3 uploadUrl (browser-side)
3. POST `/api/media` with publicUrl + metadata

S3 returns 503 gracefully if AWS creds are not configured (client shows friendly message).

## req.query Type Safety (Express 5)
`req.query` values are `string | string[] | ParsedQs | ...`. Always guard with:
```ts
const val = typeof req.query.key === "string" ? req.query.key : undefined;
```
Do NOT use `req.query as Record<string, string>` — TypeScript still complains in some contexts.

## DB Schema Location
All schema files are in `lib/db/src/schema/` (not `lib/db/src/schema.ts`).
After adding new schema files, must run `pnpm run typecheck:libs` to rebuild declarations before API server can import them.

## Frontend queryClient
Design subagent imports from `@/lib/queryClient` but doesn't create it. Always create `artifacts/heritage-connect/src/lib/queryClient.ts` with a `QueryClient` instance export.

## parse-gedcom v2 API Shape
The library returns a unist tree. Each node has: `type` (tag string), `data` (object with `formal_name` and optionally `xref_id`), `value` (text content), `children` (GedNode[]). NOT `.tag`, `.pointer`, `.data` as a string, or `.tree`. Use `node.children.find(n => n.type === "TAG")` to traverse. INDI pointer is at `record.data.xref_id`; FAM pointer is also `record.data.xref_id`.

**Why:** The v1 parse-gedcom API used flat arrays with `.tag`/`.pointer`/`.data` string properties. v2 uses unist tree format which is completely different.
