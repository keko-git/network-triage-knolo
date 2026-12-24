---
name: triage-http
description: Interpret application and HTTP-layer probes without false success.
---
# Application evidence — TRIAGE_HTTP
A TLS-validated, expected HTTP response confirms only that tested path, hostname and observation window. A TLS failure with working resolver and control TCP points to service or TLS policy, not a general Internet outage. An unexpected redirect may indicate a captive portal, proxy or application redirect; do not enter credentials or bypass certificate verification. Check trusted service status and expected origin. Do not report clear Internet health merely because an HTTP request returned any response.
