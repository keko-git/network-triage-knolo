---
name: triage-transport
description: Isolate off-link transport with multiple controls and distinguish gateway reachability.
---
# Off-link transport evidence — TRIAGE_TRANSPORT
When local neighbor connectivity is observed and two independent authorized off-link TCP controls fail in the same address family, suspect the upstream transport or filtering path. A single target may be unavailable, service-specific or filtered. Failure does not identify the ISP, router or firewall as root cause. Successful DNS does not prove HTTPS reaches a service. Prefer repeat samples and comparison from another authorized local device; do not perform broad scanning or alter firewall settings.
