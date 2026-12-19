---
title: "SQLite Everywhere: Why a 25-Year-Old Database Is Eating the World in 2026"
date: "2026-12-16"
modified: 2026-12-16
excerpt: "SQLite isn't just 'that thing on mobile' anymore. Turso, LiteFS, libsql, and a wave of edge infrastructure are turning it into the default database for modern applications. I moved four production apps to SQLite-based architectures this year — here's what I learned about where it wins, where it doesn't, and why Postgres isn't going anywhere."
tags: ["sqlite", "database", "turso", "libsql", "litefs", "edge-computing", "architecture", "backend", "solo-founder"]
---

I spent last Tuesday migrating a Postgres instance that cost me $49/month down to a single SQLite file on disk that costs $0.

No, the app didn't crash. No, I didn't lose data. Yes, I was nervous — and yes, I'm now wondering why I didn't do this six months ago.

Let me back up. I run five solo-built apps on a stack that was, until recently, the industry standard: Postgres on a VPS or managed cloud, a connection pooler, an ORM, and a read replica if I was feeling fancy. It worked. It was also overkill for every single one of my apps. None of them have more than a few hundred concurrent users. None of them need multi-region writes. And yet I was paying the Postgres tax in complexity, cold-start latency, and monthly bills.

This year, I moved four of them to SQLite-based architectures. Here's why.

## The Turning Point: libsql and Turso

The big unlock isn't SQLite itself — it's the ecosystem that grew around it in 2025–2026.

**libsql** (from the Turso team) is an open-source fork of SQLite that adds replication, HTTP access, and configurable page sizes while maintaining wire compatibility. It's the engine under Turso's edge database, and it's what makes SQLite viable as a server-side database rather than just a client-side embedded one.

**Turso** gives you a managed libsql database with automatic replication to edge locations worldwide. Reads hit a local replica near your user. Writes go to the primary. The latency difference is measurable: my app in Singapore serving Southeast Asian users went from 120ms Postgres queries (on a $12/month DigitalOcean droplet in Singapore) to 8–15ms reads from a Turso edge replica.

**LiteFS** (from Fly.io) takes a different approach — it's a FUSE-based file system that replicates SQLite databases across Fly machines using write-ahead log shipping. If you're already on Fly, it's the path of least resistance.

## Where SQLite Actually Wins in Production

I want to be specific about what I moved and why:

### App 1: A pricing calculator API (Turso)
This app does about 50,000 requests/day. Each request reads pricing rules from a database, computes a quote, and returns JSON. The dataset is 4MB. With Postgres, I had a full RDS instance (or at least a container) running 24/7 for a 4MB dataset. That's insane when you think about it. Moved to Turso. Zero schema changes. The libsql client is a drop-in replacement for better-sqlite3 in Node.js. My monthly cost went from $15 to $0.89 (Turso's free tier covers 500M row reads/month — I'm not even close).

### App 2: A job queue / background worker state store (LiteFS)
This one was trickier. I have a long-running worker process that tracks job state in a database. SQLite with WAL mode handles concurrent reads beautifully, but concurrent writes require care. LiteFS gave me a way to run SQLite on each Fly machine and replicate the database between them. The trick: only the primary machine can write; replicas serve reads. That's exactly what I needed for a worker pool — one writer, many readers.

### App 3: A SaaS dashboard that tracks daily metrics (raw SQLite on a VPS)
This is the one I migrated last Tuesday. A single SQLite file on a $6 Hetzner VPS. Backed up nightly to S3 via a cron job. The whole database is 12MB. I query it from my Next.js app through a simple HTTP API wrapper (sql.js in a serverless function that reads from S3 on cold start, caches locally on warm starts). Is it as fast as Postgres for complex analytical queries? No. But for "give me last 7 days of signups grouped by source," it's instant.

## The Hard Parts

Let me be honest about the downsides, because the SQLite evangelists on HN tend to gloss over them.

**Concurrent writers are still hard.** If you have multiple app servers all writing to the same SQLite file, you will hit `SQLITE_BUSY`. WAL mode helps with read concurrency, but writes are serialized. Solutions exist (LiteFS, Turso's primary-replica model, rqlite), but they each add complexity. My rule: one writer, many readers is fine. Many writers is a signal to use Postgres.

**Backup is your responsibility.** Postgres has pg_dump, WAL archiving, point-in-time recovery — all built in. SQLite has `.backup` and file copy. If you don't set up proper backups, you will lose data. I use a combination of daily `.backup` to S3 and streaming WAL via Litestream on critical databases.

**Analytical queries on large datasets.** SQLite can handle terabytes. It really can. But query planning for complex analytical joins on 100GB+ datasets is noticeably slower than Postgres with proper index tuning. Don't use SQLite as a data warehouse.

**No row-level security.** If you need multi-tenant row filtering at the database level, SQLite doesn't have it. You handle that in the application layer.

## My Decision Tree

After a year of experimenting, here's my current heuristic:

- **Embedded / client-side / local-first** → SQLite, always. This is its native habitat.
- **Single-server app, < 10 concurrent writers** → SQLite with WAL mode. Save the money.
- **Edge-deployed API with global reads** → Turso / libsql. The latency improvement is real.
- **Multi-region writes, > 100 concurrent writers, complex analytical queries** → Postgres.
- **I don't want to think about ops** → Postgres on a managed service. SQLite still requires some sysadmin care.

## Why This Matters for Solo Founders

I spend $47/month on infrastructure for five apps. That's my total hosting bill. Two years ago it was $280/month. The difference is almost entirely SQLite.

When you're a solo founder, every dollar and every hour of ops time matters. SQLite's zero-configuration, serverless model means I can ship a new app without provisioning a database, without setting up connection pooling, without worrying about replication lag. I write a schema, create a file, and start building.

Is it right for everyone? No. But for the vast majority of web applications — especially the kind a solo founder builds — it's more than enough. And that's a genuinely liberating realization.

The Postgres tax was worth paying when databases were expensive and servers were scarce. In 2026, with 4TB SSDs costing $60 and edge networks spanning the globe, a 25-year-old embedded database that fits in a single file is looking less like a compromise and more like the sensible default.