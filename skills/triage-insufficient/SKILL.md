---
name: triage-insufficient
description: Conservative handling of missing, stale and contradictory evidence.
---
# Insufficient evidence — TRIAGE_INSUFFICIENT
Keep timestamps within one bounded observation window and separate IPv4 and IPv6. Unknown probes are missing evidence, not failures. Inconsistent observations require a new sample. An isolated failed ping, failed control or name lookup cannot identify a fault. Report uncertainty explicitly and suggest the smallest safe next measurement. A receipt records retrieval and policy integrity; it does not prove the diagnostic conclusion or any real outage.
