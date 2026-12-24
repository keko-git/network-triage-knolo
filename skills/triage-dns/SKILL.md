---
name: triage-dns
description: Resolver-specific failure isolation without confusing NXDOMAIN with an outage.
---
# Resolver evidence — TRIAGE_DNS
Use a previously known-existing hostname and an authorized resolver. Compare a lookup against an independent off-link control TCP connection in the same address family. Successful control TCP plus a timed-out or SERVFAIL lookup isolates the resolver path as a candidate, not a confirmed root cause. NXDOMAIN for a single name is not proof of resolver failure; verify that the expected name and record type are correct. Do not change DNS configuration, leak organization hostnames to public resolvers or bypass filtering. A failed off-link transport and failed DNS can share an upstream cause.
