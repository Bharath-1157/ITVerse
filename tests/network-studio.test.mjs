import assert from 'node:assert/strict';
import test from 'node:test';
import { networkScenarios, resolveStudioStep, validateNetworkStudio } from '../src/network-studio.mjs';
import { networkStudioPage } from '../src/network-studio-view.mjs';

const selected = id => networkScenarios.find(scenario => scenario.id === id);
const field = (event, protocol, name) => event.packet.find(layer => layer.name === protocol)
  ?.fields.find(field => field.name === name)?.value;

test('studio queries resolve only authored scenarios, positions and predictions', () => {
  const active = resolveStudioStep(new URLSearchParams('scenario=arp-resolution&step=300&prediction=bogus'));
  assert.equal(active.scenario.id, 'arp-resolution');
  assert.equal(active.step, 4);
  assert.equal(active.prediction, undefined);
  assert.equal(resolveStudioStep(new URLSearchParams('scenario=bogus&step=1.5')).step, 1);
});

test('routed DNS keeps endpoint addresses consistent and changes TTL and MAC per forwarded packet', () => {
  const query = selected('routed-dns').events.slice(1, 4);
  assert.deepEqual(query.map(event => field(event, 'IPv4', 'TTL')), ['64','63','62']);
  assert.deepEqual(new Set(query.map(event => field(event, 'IPv4', 'Destination IPv4'))), new Set(['203.0.113.53']));
  assert.equal(new Set(query.map(event => field(event, 'Ethernet', 'Destination MAC'))).size, 3);
  assert.equal(field(query[1], 'IPv4', 'Total Length'), '57');
  assert.equal(field(query[1], 'UDP', 'Length'), '37');
  const reply = selected('routed-dns').events.slice(4, 7);
  assert.deepEqual(reply.map(event => field(event, 'IPv4', 'TTL')), ['64','63','62']);
  assert.ok(reply.every(event => field(event, 'UDP', 'Source port') === '53'));
  const failed = selected('missing-route').events;
  assert.equal(failed.find(event => event.id === 'no-route').packet.length, 0);
  assert.equal(field(failed.find(event => event.id === 'report'), 'ICMP', 'Code'), '0');
  assert.ok(failed.every(event => event.destination !== 'server'));
});

test('ARP, TCP and DHCP follow their independent exchange rules', () => {
  const arp = selected('arp-resolution').events;
  assert.equal(field(arp[1], 'Ethernet', 'Destination MAC'), 'ff:ff:ff:ff:ff:ff');
  assert.equal(field(arp[1], 'ARP', 'Target MAC'), '00:00:00:00:00:00');
  assert.equal(field(arp[2], 'Ethernet', 'Destination MAC'), '02:00:00:00:00:10');
  const tcp = selected('tcp-lifecycle').events;
  assert.equal(field(tcp[1], 'TCP', 'Acknowledgment Number'), '1001');
  assert.equal(field(tcp[4], 'TCP', 'Acknowledgment Number'), '1004');
  assert.equal(field(tcp[8], 'TCP', 'Acknowledgment Number'), '5002');
  const lease = selected('dhcp-lease').events;
  assert.deepEqual(lease.map(event => event.message), ['DHCPDISCOVER','DHCPOFFER','DHCPREQUEST','DHCPACK']);
  assert.deepEqual(new Set(lease.map(event => field(event, 'DHCP', 'xid'))), new Set(['0x56ab1200']));
  assert.equal(field(lease[2], 'DHCP', 'Server identifier'), '192.0.2.20');
  assert.ok(lease.at(-1).state.some(change => change.after === 'BOUND after final checks'));
});

test('SCTP changes verification tags, bundles sibling DATA chunks and closes both peers', () => {
  const sctp = selected('sctp-association').events;
  const tag = event => field(event, 'SCTP common header', 'Verification Tag');
  assert.deepEqual(sctp.slice(0, 4).map(tag), ['0x00000000','0x11223344','0x55667788','0x11223344']);
  const data = sctp.find(event => event.id === 'data');
  assert.deepEqual(data.packet.slice(2).map(chunk => chunk.fields.find(field => field.name === 'Stream Sequence Number').value), ['0','0']);
  assert.deepEqual(data.packet.slice(2).map(chunk => chunk.fields.find(field => field.name === 'Transmission Sequence Number').value), ['500','501']);
  assert.deepEqual(data.packet.slice(2).map(chunk => chunk.fields.find(field => field.name === 'Chunk length').value), ['19','17']);
  const close = sctp.at(-1);
  assert.ok(close.state.every(change => change.after === 'CLOSED'));
  const markup = networkStudioPage(new URLSearchParams('scenario=sctp-association&step=5'));
  assert.match(markup, /class="ns-chunk">DATA · stream 0<\/span><span data-net-layer="3" class="ns-chunk">DATA · stream 1/u);
});

test('IPv6 NDP uses a solicited-node multicast request and a solicited unicast advertisement', () => {
  const [miss, request, reply, resolved] = selected('ndp-resolution').events;
  const headers = request.packet.find(layer => layer.name === 'ICMPv6 · Neighbor Solicitation');
  assert.equal(miss.state[0].after, 'INCOMPLETE · no Ethernet address');
  assert.equal(field(request, 'Ethernet', 'Destination MAC'), '33:33:ff:00:00:2a');
  assert.equal(field(request, 'IPv6', 'Destination IPv6'), 'ff02::1:ff00:2a');
  assert.equal(field(request, headers.name, 'Target IPv6'), '2001:db8:1::2a');
  assert.equal(field(request, 'IPv6', 'Next Header'), '58 (ICMPv6)');
  assert.equal(field(request, 'IPv6', 'Payload Length'), '32');
  assert.equal(field(request, 'IPv6', 'Hop Limit'), '255');
  assert.equal(field(reply, 'IPv6', 'Hop Limit'), '255');
  assert.equal(field(reply, 'IPv6', 'Destination IPv6'), '2001:db8:1::10');
  assert.equal(field(reply, 'ICMPv6 · Neighbor Advertisement', 'Router, Solicited, Override'), 'R=0, S=1, O=1');
  assert.equal(resolved.state[0].after, 'REACHABLE · 02:00:00:00:00:2a');
});

test('TLS 1.3 protected handshake and HTTPS records share an outer type but not an inner type', () => {
  const [clientHello, serverHello, serverAuth, verification, clientFinished, request] = selected('tls13-handshake').events;
  assert.equal(field(clientHello, 'TLSPlaintext', 'ContentType'), '22 (handshake)');
  assert.equal(field(serverHello, 'Handshake message', 'supported_versions version value'), '0x0304 (TLS 1.3)');
  assert.equal(verification.packet.length, 0);
  assert.ok([serverAuth, clientFinished, request].every(event =>
    field(event, 'TLSCiphertext', 'opaque_type') === '23 (application_data)'));
  assert.ok([serverAuth, clientFinished].every(event =>
    field(event, 'TLSInnerPlaintext · endpoint view', 'ContentType') === '22 (handshake)'));
  assert.equal(field(request, 'TLSInnerPlaintext · endpoint view', 'ContentType'), '23 (application_data)');
});

test('schema rejects links, sources and partial packet definitions that cannot drive the inspector', () => {
  const testCase = () => structuredClone({ version: 1, scenarios: networkScenarios });
  const badLink = testCase();
  badLink.scenarios[0].events[1].destination = 'server';
  assert.throws(() => validateNetworkStudio(badLink), /undeclared link/u);
  const badSource = testCase();
  badSource.scenarios[0].events[0].reference = 'unlisted-standard';
  assert.throws(() => validateNetworkStudio(badSource), /activity, duration, or source/u);
  const badPacket = testCase();
  delete badPacket.scenarios[0].events[0].packet[0].fields[0].why;
  assert.throws(() => validateNetworkStudio(badPacket), /packet fields/u);
});

test('server rendering includes step navigation, the selected feedback and a full static transcript', () => {
  const page = networkStudioPage(new URLSearchParams('scenario=missing-route&step=2&prediction=icmp'));
  assert.match(page, /data-scenario="missing-route" data-active-step="2"/u);
  assert.match(page, /data-net-feedback="icmp">\s*<strong>Correct/u);
  assert.match(page, /data-net-nav="1" href="\/studio\/network\?scenario=missing-route&amp;step=3&amp;prediction=icmp/u);
  assert.match(page, /Read the full sequence/u);
  assert.match(page, /RFC 1812 · Destination Unreachable/u);
  assert.match(page, /Packet inspector/u);
  assert.match(page, /Device state/u);
});

test('the DNS cache pair reuses the question and does not restart an existing TTL', () => {
  const cold = selected('dns-cold-cache');
  const warm = selected('dns-warm-cache');
  const referral = cold.events.find(event => event.id === 'referral');
  const upstream = cold.events.filter(event => /^ask-/.test(event.id));
  assert.deepEqual(upstream.map(event => field(event, 'DNS message', 'RD')), ['0', '0']);
  assert.deepEqual(upstream.map(event => event.destination), ['parent', 'authority']);
  assert.equal(field(referral, 'DNS message', 'ANCOUNT'), '0');
  assert.equal(field(referral, 'DNS message', 'NSCOUNT'), '1');
  assert.equal(field(referral, 'DNS message', 'Additional glue'), 'ns.example.test. A 198.51.100.53');
  assert.equal(cold.compare.id, warm.id);
  assert.equal(warm.compare.id, cold.id);
  assert.deepEqual(cold.events[0].packet, warm.events[0].packet);
  assert.equal(field(cold.events.at(-1), 'DNS message', 'TTL'), '300 seconds');
  assert.equal(field(warm.events.at(-1), 'DNS message', 'TTL'), '255 seconds');
  assert.equal(field(warm.events.at(-1), 'DNS message', 'ID'), field(cold.events[0], 'DNS message', 'ID'));
  assert.ok(warm.events.every(event => !['parent', 'authority'].includes(event.destination)));
});

test('WebSocket opens over HTTP, then preserves Ping bytes and direction-specific masking', () => {
  const [offer, accept, message, ping, pong, closing, confirming] = selected('websocket-upgrade').events;
  assert.equal(field(offer, 'HTTP/1.1 request', 'Sec-WebSocket-Version'), '13');
  assert.equal(field(accept, 'HTTP/1.1 response', 'Status'), '101');
  assert.equal(accept.state[0].after, 'OPEN');
  assert.equal(field(message, 'WebSocket frame', 'Payload length'), '2');
  assert.equal(field(ping, 'WebSocket frame', 'Opcode'), '0x9 (Ping)');
  assert.equal(field(pong, 'WebSocket frame', 'Opcode'), '0xA (Pong)');
  assert.equal(field(ping, 'WebSocket frame', 'Application data'), field(pong, 'WebSocket frame', 'Application data'));
  assert.deepEqual([ping, pong, closing, confirming].map(event => field(event, 'WebSocket frame', 'MASK')), ['0','1','1','0']);
  const page = networkStudioPage(new URLSearchParams('scenario=websocket-upgrade&step=4&prediction=pong'));
  assert.match(page, /data-net-feedback="pong">\s*<strong>Correct/u);
});

test('PPP requires both directions and separates IPCP packets from IPv4 data', () => {
  const steps = selected('ppp-link-phases').events;
  for (const index of [0, 2]) {
    assert.equal(field(steps[index], 'LCP', 'Identifier'), field(steps[index + 1], 'LCP', 'Identifier'));
    assert.equal(field(steps[index], 'LCP', 'MRU'), field(steps[index + 1], 'LCP', 'MRU'));
    assert.equal(field(steps[index], 'LCP', 'Length'), '8');
  }
  for (const index of [4, 6]) {
    assert.equal(field(steps[index], 'IPCP', 'Identifier'), field(steps[index + 1], 'IPCP', 'Identifier'));
    assert.equal(field(steps[index], 'IPCP', 'IP-Address'), field(steps[index + 1], 'IPCP', 'IP-Address'));
    assert.equal(field(steps[index], 'IPCP', 'Length'), '10');
  }
  assert.ok(steps[3].state.every(state => state.name === 'LCP state' && state.after === 'Opened'));
  assert.ok(steps[7].state.every(state => state.name === 'IPCP state' && state.after === 'Opened'));
  assert.deepEqual([steps[0], steps[4], steps[8]].map(event => field(event, 'PPP encapsulation', 'Protocol')),
    ['0xC021', '0x8021', '0x0021']);
  assert.equal(field(steps[9], 'LCP', 'Identifier'), field(steps[10], 'LCP', 'Identifier'));
});

test('RIPv2 increases a usable advertised metric and retains poison only as protocol state', () => {
  const steps = selected('rip-route-withdrawal').events;
  assert.equal(field(steps[0], 'IPv4', 'Destination IPv4'), '224.0.0.9');
  assert.equal(field(steps[0], 'RIPv2 Response', 'Subnet mask'), '255.255.255.0');
  assert.equal(field(steps[0], 'RIPv2 Response', 'Metric'), '2');
  assert.match(steps[1].state[0].after, /via 192\.0\.2\.1 · metric 3/u);
  assert.equal(field(steps[3], 'RIPv2 Response', 'Metric'), '16');
  assert.match(steps[4].state[0].after, /deleted from forwarding/u);
  assert.equal(steps[5].state[0].after, 'removed');
});

test('IPv4 and IPv6 Path MTU feedback use different fields and yield different UDP payload limits', () => {
  const ipv4 = selected('path-mtu-ipv4');
  const ipv6 = selected('path-mtu-ipv6');
  const [first4, , report4, retry4, forwarded4] = ipv4.events;
  const [first6, , report6, retry6, forwarded6] = ipv6.events;
  assert.equal(ipv4.compare.id, ipv6.id);
  assert.equal(ipv6.compare.id, ipv4.id);
  assert.deepEqual(ipv4.links, ipv6.links);
  assert.equal(field(first4, 'IPv4', 'Total Length'), '1500');
  assert.equal(field(first4, 'IPv4', 'DF'), '1');
  assert.equal(Number(field(first6, 'IPv6', 'Payload Length')) + 40, 1500);
  assert.deepEqual(report4.packet[0].fields.slice(0, 3).map(({ value, bits }) => [value, bits]),
    [['3', 8], ['4', 8], ['1280', 16]]);
  assert.deepEqual(report6.packet[0].fields.slice(0, 3).map(({ value, bits }) => [value, bits]),
    [['2', 8], ['0', 8], ['1280', 32]]);
  assert.equal(Number(field(retry4, 'UDP', 'Application bytes')) + 20 + 8, 1280);
  assert.equal(Number(field(retry6, 'UDP', 'Application bytes')) + 40 + 8, 1280);
  assert.equal(field(forwarded4, 'IPv4', 'TTL'), '63');
  assert.equal(field(forwarded6, 'IPv6', 'Hop Limit'), '63');
});

test('BGP selects and then removes a prefix while keeping the peer established', () => {
  const [advertise, apply, withdraw, remove] = selected('bgp-advertise-withdraw').events;
  const update = (event, name) => field(event, 'BGP UPDATE', name);
  assert.equal(update(advertise, 'Length'), String(19 + 2 + 2 + 18 + 4));
  assert.equal(update(advertise, 'Total Path Attribute Length'), '18');
  assert.equal(update(advertise, 'NEXT_HOP'), '192.0.2.1');
  assert.equal(apply.state[0].after, '203.0.113.0/24 via 192.0.2.1');
  assert.equal(update(withdraw, 'Length'), String(19 + 2 + 4 + 2));
  assert.equal(update(withdraw, 'Withdrawn prefix'), update(advertise, 'NLRI'));
  assert.equal(update(withdraw, 'Total Path Attribute Length'), '0');
  assert.equal(update(withdraw, 'NLRI'), 'empty');
  assert.equal(remove.state[0].after, 'no BGP path for /24');
  assert.deepEqual(remove.state[1], { node: 'learn', name: 'Session state', before: 'Established', after: 'Established' });
});

test('the three supported scenarios expose the same standalone worksheet with the matching command', () => {
  const worksheet = /href="\/labs\/network-studio\/itverse-protocol-worksheet\.py" download/u;
  for (const [scenario, fixture] of [
    ['websocket-upgrade', 'websocket'], ['ppp-link-phases', 'ppp'], ['rip-route-withdrawal', 'rip'],
  ]) {
    const markup = networkStudioPage(new URLSearchParams({ scenario }));
    assert.match(markup, worksheet);
    assert.ok(markup.includes(`python3 itverse-protocol-worksheet.py ${fixture}`));
  }
  assert.doesNotMatch(networkStudioPage(new URLSearchParams('scenario=arp-resolution')), worksheet);
});
