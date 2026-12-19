---
title: "SQLite Everywhere: Why It's Taking Over the Stack in 2026"
date: "2026-12-14"
modified: 2026-12-14
excerpt: "SQLite used to be 'just an embedded database for mobile apps.' Now it runs on my edge functions, replicates across continents, and powers my OLTP workloads. Here's how Turso, libsql, LiteFS, and a decade of battery improvement changed everything."
tags: ["sqlite", "turso", "libsql", "litefs", "edge-computing", "databases", "backend", "infrastructure"]
---

I spent last Wednesday migrating a Postgres-backed API to SQLite. Not a dev toy — a production endpoint handling 50,000 requests a day for one of my apps. It worked. Response times dropped. My hosting bill went down. And I didn't lose a single query along the way.

This isn't supposed to happen. SQLite is the little database that could, but for OLTP? In production? On the *edge*?

Five years ago I'd have laughed. Today I have four apps running on SQLite in production, and I'm planning the fifth. The shift is real, and it's happening faster than most developers realize.

## The Old Rules Don't Apply

The conventional wisdom was drilled into every developer: SQLite is for local development and mobile apps. Postgres is for production. These lines were absolute.

What changed? Three things:

**1. Network latency killed the monolithic DB.** When your API runs in 20+ regions (Cloudflare Workers, Lambda@Edge, Fly.io), a single Postgres instance in us-east-1 means 200ms overhead for users in Singapore, Tokyo, and São Paulo — before your query even runs. Geo-distributed SQLite means your data lives where your compute lives.

**2. WAL mode changed the concurrency story.** SQLite's Write-Ahead Log (introduced in 2010, but it took a decade for ecosystem adoption) allows concurrent readers while writing. Not multi-writer — that's still a limitation. But for 95% of API workloads (read-heavy, single-writer), it's more than enough.

**3. The ecosystem caught up.** I remember when someone on Hacker News claimed SQLite could handle "terabytes" of data and the thread exploded with skepticism. The [SQLite team's own benchmarks](https://www.sqlite.org/speed.html) have been quietly showing it outperforming client-server databases for years — but nobody believed them until Turso, LiteFS, and libsql made it unavoidable.

## How I Actually Use SQLite Today

### Turso for Edge Reads

[Turso](https://turso.tech) is the most interesting database company to emerge in the last three years, and nobody's talking about it enough. They took libsql (an open-source fork of SQLite with replication primitives) and built a global edge database on top.

The architecture is simple: you write to a primary in one region, and read replicas propagate to 30+ locations worldwide. Each replica is a full SQLite file on disk at the edge.

Here's what happened when I moved one of my analytics endpoints from Postgres to Turso:

```
Before (Postgres, us-east-1):
  Singapore request: ~220ms (60ms network + 160ms query)
  P95: 410ms
  Cost: $29/mo for the smallest RDS instance

After (Turso, edge replica in Singapore):
  Singapore request: ~12ms (8ms network + 4ms query)
  P95: 45ms
  Cost: $9/mo (pay-per-read, ~4M reads)
```

The catch: embedded SQLite can't do `COUNT(*)` on a 10M-row table in milliseconds without an index. But I learned that fast. With proper covering indexes, it's fine. Without them, you'll notice.

### LiteFS for Multi-Region Writes

[LiteFS](https://github.com/superfly/litefs) from Fly.io solves the write problem differently. Instead of replicating at the database layer, it replicates the SQLite file itself using a FUSE filesystem with write-ahead log shipping.

I run a small e-commerce backend on this. The product catalog is read-heavy (99:1 read:write ratio), orders are write-heavy on a single primary. LiteFS streams WAL frames to read replicas in other regions within milliseconds.

The gotcha: LiteFS replicas are eventually consistent. If a customer in London places an order and refreshes immediately, they might not see it until the WAL ships (usually 50-200ms). For my use case, acceptable. For a banking app, absolutely not.

### libsql for Serverless

The [libsql](https://github.com/tursodatabase/libsql) project is Turso's open-source core. It's a SQLite fork with:

- Native replication protocol (no more `ATTACH DATABASE` hacks)
- Better concurrency for serverless (no file-locking issues in ephemeral environments)
- A Rust-native client that doesn't require C bindings

I run libsql as an embedded database in a Cloudflare Workers project. The worker spins up, opens a local SQLite file from an R2 bucket, runs queries, and shuts down. Zero cold-start impact because there's no network connection to a database server.

```javascript
// This is a real endpoint in production
import { createClient } from "@libsql/client/web";

export default {
  async fetch(request, env) {
    const db = createClient({ url: env.TURSO_DB_URL });
    const result = await db.execute("SELECT * FROM products WHERE id = ?", [id]);
    return new Response(JSON.stringify(result.rows));
  }
}
```

No connection pool. No ORM. No `pg_hba.conf`. The function either runs or it doesn't.

## Where SQLite Still Hurts

I'm not going to pretend this is a silver bullet. There are clear pain points:

**Concurrent writes.** If you need 10 writers hammering the same database simultaneously, SQLite isn't for you. It serializes writes at the file level. Turso's architecture mitigates this (each replica is read-only, only the primary writes), but you're still capped at one writer.

**Full-text search.** SQLite has FTS5 built in, and it's genuinely good. But Postgres's `tsvector` / `tsquery` is more powerful for complex search needs. I keep Postgres around for one app specifically because of full-text search on multilingual content.

**Large datasets.** "SQLite can handle terabytes" is technically true but practically painful. My largest SQLite database is about 8GB. Query planning starts getting slow past 50GB. Partition your data by time or tenant early.

**Missing types.** SQLite's flexible typing is a feature, not a bug — until your ORM expects proper enums, arrays, or JSONB. libsql adds some type strictness, but it's not Postgres.

## My Decision Tree

After a year of running SQLite in production, here's how I decide:

| Scenario | Choice |
|---|---|
| Single-region API, read-heavy | SQLite (libsql embedded) |
| Multi-region reads, single writer | Turso |
| Multi-region reads + writes | LiteFS or Turso primary + replicas |
| Heavy analytics, complex joins | Postgres |
| Full-text search on 5+ languages | Postgres |
| Serverless / edge function | libsql or Turso |
| 10+ concurrent writers | Postgres |

## The Uncomfortable Truth

The reason SQLite is "taking over" isn't that it's technically superior to Postgres in every dimension. It's that the *constraints have changed*. When every app needs to be global, serverless, and cost-efficient, the network round-trip to a central database becomes the bottleneck — not the storage engine.

SQLite wins not because it's faster, but because it eliminates the network entirely. Your database lives in the same process as your code. There's no connection, no pool, no TLS handshake, no query router. Just a file on disk and a battle-tested B-tree implementation that's been in continuous development since 2000.

Is it right for everything? No. Is it right for far more than most developers admit? Absolutely.

I wrote a Postgres-backed API last week because it genuinely needed it. I'll write a SQLite-backed API tomorrow because it genuinely doesn't. The skill isn't picking a winner — it's knowing which one your data actually needs.