---
name: triage-route
description: Route and local-interface evidence for reproducible network triage.
---
# Route evidence — TRIAGE_ROUTE
Inspect the interface state and route for the same address family and observation window as the other probes. An explicitly down interface supports a local-link diagnosis. A verified absent default route suggests local routing only when a configured off-link control target requires it. Do not equate an unanswered gateway ping with a broken link; a router can ignore ICMP while routing traffic successfully. Prefer an observed neighbor resolution or known working end-to-end TCP path. When evidence contradicts the route or interface claim, collect a fresh synchronized sample instead of fixing settings.
