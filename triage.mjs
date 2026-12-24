export const RESULTS = Object.freeze({
  LOCAL_LINK: ['TRIAGE_ROUTE','Observe interface/carrier and collect a fresh sample.'],
  LOCAL_ROUTE: ['TRIAGE_ROUTE','Verify the configured off-link route in the same address family.'],
  DNS_PATH: ['TRIAGE_DNS','Repeat the known-existing lookup using an authorized resolver.'],
  NAME_NOT_FOUND: ['TRIAGE_DNS','Verify expected hostname and record type; do not assume DNS outage.'],
  UPSTREAM_TRANSPORT: ['TRIAGE_TRANSPORT','Compare independent controls from another authorized local device.'],
  SERVICE_TLS: ['TRIAGE_HTTP','Inspect expected origin and trusted service status; keep TLS verification enabled.'],
  UNEXPECTED_HTTP: ['TRIAGE_HTTP','Verify expected origin and redirect without sharing credentials.'],
  TESTED_PATH_OK: ['TRIAGE_HTTP','Only the tested path is confirmed; retest during symptoms.'],
  INSUFFICIENT: ['TRIAGE_INSUFFICIENT','Collect fresh synchronized observations before assigning a fault.'],
});
const allowed={
  link:['up','down','unknown'],
  route:['present','absent','unknown'],
  neighbor:['reachable','unreachable','unknown'],
  ping:['ok','failed','unknown'],
  knownLookup:['resolved','timeout','servfail','nxdomain','unknown'],
  tcpA:['ok','failed','unknown'],
  tcpB:['ok','failed','unknown'],
  https:['expected','tls_error','unexpected','failed','unknown'],
};
export function diagnose(sample) {
  if (!sample || !['ipv4','ipv6'].includes(sample.family) ||
      !Number.isInteger(sample.windowSeconds) || sample.windowSeconds<0 || sample.windowSeconds>120) {
    return result('INSUFFICIENT','invalid_or_stale_sample');
  }
  for(const [k,v] of Object.entries(allowed)) if(!v.includes(sample[k])) return result('INSUFFICIENT','invalid_probe_'+k);
  // A probe controls one address family and known off-link targets, same time window.
  if(sample.offLinkControls!==true || sample.independentControls!==true || sample.knownExistingName!==true) return result('INSUFFICIENT','unvalidated_controls');
  const tcpOk=sample.tcpA==='ok'||sample.tcpB==='ok';
  const tcpFail=sample.tcpA==='failed'&&sample.tcpB==='failed';
  if ((sample.link==='down'||sample.route==='absent') &&(tcpOk||sample.https==='expected')) return result('INSUFFICIENT','contradictory_route_or_link');
  if (sample.https==='expected'&&['timeout','servfail','nxdomain'].includes(sample.knownLookup)) return result('INSUFFICIENT','contradictory_lookup_or_http');
  if(sample.link==='down') return result('LOCAL_LINK','interface_down');
  if(sample.link==='up'&&sample.route==='absent') return result('LOCAL_ROUTE','off_link_default_route_absent');
  if (sample.https==='expected') return result('TESTED_PATH_OK','expected_tls_http_response');
  if (tcpOk&&['timeout','servfail'].includes(sample.knownLookup)) return result('DNS_PATH','tcp_control_ok_lookup_failed');
  if (tcpOk&&sample.knownLookup==='nxdomain') return result('NAME_NOT_FOUND','tcp_control_ok_nxdomain');
  if (sample.knownLookup==='resolved'&&tcpOk&&sample.https==='tls_error') return result('SERVICE_TLS','resolver_and_control_ok_tls_error');
  if (sample.knownLookup==='resolved'&&tcpOk&&sample.https==='unexpected') return result('UNEXPECTED_HTTP','resolver_and_control_ok_unexpected_http');
  if (sample.link==='up'&&sample.route==='present'&&sample.neighbor==='reachable'&&tcpFail) return result('UPSTREAM_TRANSPORT','two_independent_tcp_failures_local_neighbor_ok');
  return result('INSUFFICIENT','no_supported_conclusion');
}
function result(code,evidence) {const [rule,next]=RESULTS[code];return {code,rule,evidence,next};}
export const baseline=Object.freeze({
  family:'ipv4',windowSeconds:30,offLinkControls:true,independentControls:true,knownExistingName:true,
  link:'up',route:'present',neighbor:'reachable',ping:'unknown',knownLookup:'unknown',
  tcpA:'unknown',tcpB:'unknown',https:'unknown',
});
