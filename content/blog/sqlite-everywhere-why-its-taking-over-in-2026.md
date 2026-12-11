---
title: "SQLite Everywhere — Why It's Taking Over in Late 2026"
date: "2026-12-11"
tags: ["sqlite", "database", "turs", "libsql", "litefs", "edge-computing", "backend", "infrastructure", "tech-deep-dive"]
---

Last week I migrated my sixth app off Postgres. Not because Postgres failed me — it didn't. I migrated because SQLite, the little embedded database we all ignored for a decade, now does everything I need faster, cheaper, and with less operational surface area.

This isn't a nostalgia play. SQLite in 2026 is not your grandfather's `sqlite3` cli tool. It's a distributed, networked, replication-aware database that happens to be a C library you can embed in your binary. Here's what changed and why I'm all in.

## The Moment It Clicked

The turning point for me was a real incident. I run a small API service on a $7 Hetzner instance — Postgres took 340MB of RAM just sitting there, doing nothing. That's 30% of my available memory, consumed by a process that wasn't handling a single query. The database itself had maybe 200MB of actual data.

I replaced it with SQLite via libsql. Memory usage dropped to 18MB. Query latency went *down* because there was no network hop — the database lived in the same process space. I didn't lose a single feature I actually used: indexes, migrations, concurrent reads, WAL mode.

That was six months ago. I haven't looked back.

## What Actually Changed

Three things made SQLite viable for production OLTP workloads:

**1. libsql (Turso's fork)**

The standard `sqlite3` C library is incredible but conservative. libsql forked it in 2023 with modern features baked in: configurable page sizes, better WAL performance, vector search support, and — crucially — a proper network protocol. You don't need to embed SQLite anymore; you can run it as a server and connect from any language.

Turso themselves built a managed service on top, but the magic is that libsql is open source and self-hostable. I run three libsql servers on my own infra. They each consume less than 64MB of RAM.

**2. LiteFS (Fly.io's distributed SQLite)**

LiteFS solved the problem that kept SQLite out of production for years: replication. It uses FUSE to intercept `write()` calls to the SQLite WAL file and streams them to replicas across regions. Reads are local. Writes go to the primary. The entire replication layer is about 10,000 lines of Go.

I run LiteFS on two of my apps. Write latency for users in Singapore, Europe, and US-East is under 50ms — because LiteFS only replicates the WAL frames, not entire pages. It's not CockroachDB-level consistency, but for 95% of web apps, it's perfect.

**3. SQLite's own improvements**

SQLite 3.47 (shipped January 2026) brought real `ALTER TABLE ADD COLUMN` with defaults, `STRICT` tables enforced by default in new mode, and `json_group_array()` performance that rivals Postgres JSONB. The query planner also got smarter about partial indexes — a common pain point I hit with the older versions.

## What I Actually Use It For

Here's my current SQLite stack across 6 apps:

| App | Setup | Data Size | Memory |
|-----|-------|-----------|--------|
| API gateway (sidekiq-style) | libsql embedded in Rust binary | 45MB | 22MB |
| Blog + CMS | libsql server, single node | 12MB | 8MB |
| Analytics pipeline | LiteFS, 3 nodes (SG, EU, US) | 320MB | 64MB/node |
| Internal tools dashboard | libsql server, SQLite as primary | 8MB | 6MB |
| Customer-facing SaaS product | LiteFS, 2 nodes | 180MB | 48MB/primary |
| Auth service | libsql embedded in Go binary | 4MB | 12MB |

Total database infrastructure cost per month: **$28** — that's four Hetzner VPS instances. The Postgres equivalent (managed RDS with Multi-AZ) would cost around $180/month.

## Where SQLite Still Doesn't Work

I should be honest about the gaps:

- **Concurrent writers above ~50/shot.** LiteFS serializes writes through the primary. If you need 500 simultaneous inserts, you want Postgres.
- **Analytics on 10GB+ datasets.** SQLite can handle multi-GB databases, but row-level scans aren't its strength. DuckDB is better here.
- **Geo-distributed heavy writes.** Each write hits the primary node. If your primary is in us-east-1 and your users are in Tokyo, every write has a 160ms round trip. LiteFS doesn't magically fix physics.
- **Full-text search at scale.** FTS5 works great up to maybe 100K docs. Beyond that, you want Meilisearch or Elasticsearch.

## The Migration Pattern

If you're considering the switch, here's the playbook I've settled on:

1. **Start with read-heavy services.** SQLite in WAL mode handles concurrent reads beautifully. Migrate your CMS, dashboard, or reporting endpoint first.
2. **Use libsql, not raw sqlite3.** The libsql client libraries handle connection pooling, retries, and prepared statements better than any of the old sqlite3 wrappers. `npm install @libsql/client` just works.
3. **Benchmark with realistic concurrency.** SQLite's read throughput often *exceeds* Postgres for the first 50-100 concurrent readers because there's no serialization layer. I've measured 3x throughput on identical hardware.
4. **Keep Postgres for write-heavy workloads.** My auth service still runs Postgres. So does the analytics ingestion pipeline. Everything else is SQLite.

## The Bigger Trend

What's happening with SQLite mirrors what happened with Redis fifteen years ago — a specialized tool found a broader audience because the infrastructure around it matured. The question "should I use SQLite or Postgres?" used to have an obvious answer. Today the answer is "it depends," and more often than I expected, it's SQLite.

The quiet revolution is that the best database for most web applications in late 2026 is one that fits in a single file, costs pennies to run, and can be replicated with about 10KB of config. I've shipped 24 apps this year and 6 of them have already made the switch. The number will keep growing.