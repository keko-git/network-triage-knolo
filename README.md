# Network triage with verifiable rule retrieval

Knolo Open-Source Challenge #294, Lane 3. Apache-2.0.

A conservative, offline decision module for help desks and agents diagnosing one address family at a time. It separates interface and default-route failures, resolver-path symptoms, independent off-link transport failures, unexpected HTTP/TLS responses, and inadequate or contradictory measurements. It accepts structured observations; it does not scan networks, contact targets or change settings. A failed ping alone is never sufficient. Successful HTTPS supports only the tested path, not universal availability.

The five original skills in `skills/` document reasoning constraints. `triage.mjs` returns a rule ID, evidence category and a safe next measurement. `demo.mjs` builds an isolated Knolo Knowledge Image, mounts an exported copy locally over stdio MCP, searches for and loads the cited rule for each synthetic scenario, exports a redacted portable receipt, verifies/cites it against the pinned image and verifies refusal of a deliberately altered image. No model, registry publication, live probes, private files or credentials are needed. Dependency installation requires public npm packages.

## Reproduce

Node.js 22+ and npm. From this directory:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run demo -- generated-evidence
```

The output path must not already exist. Rebuilding can change image and receipt digests; use the **included** image and receipts for the exact submitted pin:

```sh
./node_modules/.bin/knolo verify evidence/network-triage.v5
./node_modules/.bin/knolo receipt verify evidence/dns.receipt.json --pack evidence/network-triage.v5
./node_modules/.bin/knolo receipt cite evidence/dns.receipt.json --pack evidence/network-triage.v5
```

Repeat with route, transport, http and uncertain. `evidence/summary.json` contains the synthetic probe inputs, outcomes, and pin. The receipts attest to rule retrieval, integrity and authorization—not to a real outage, causal truth or clinical certainty. The absence of a match remains insufficient evidence.

## Input and constraints

Use one synchronized observation (at most 120 seconds), one address family and independent, known off-link control targets that you are authorized to test. Record expected HTTPS only for a TLS-validated, expected service response. Use unknown for missing probes. `baseline` is a synthetic fixture, not a real measurement.

`diagnose({...baseline, tcpA:'ok', knownLookup:'timeout'})` yields `DNS_PATH` (candidate resolver path, not proven root cause) and the corresponding `TRIAGE_DNS` rule. The 26 unit tests include contradictory observations, missing fields, stale samples, IPv6, NXDOMAIN, TLS failures, and ICMP false positives.

## Provenance

Original code, knowledge notes and tests created and reviewed with OpenAI Dot (AI agent) for the entrant, who is the account owner. AI use is disclosed. The pack uses the published Knolo packages, whose separate licenses remain intact; see the dependency lockfile. The development approach follows Knolo's public pack-share and receipt-bundle guides, not copied code from other challenge participants. No non-synthetic network samples or private account data are included.
