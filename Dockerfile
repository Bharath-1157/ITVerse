FROM node:24-bookworm-slim
WORKDIR /app
COPY src/ src/
COPY public/ public/
COPY curriculum/ curriculum/
COPY database/ database/
COPY networking-labs/ospf-basics/hello-sample.pcap networking-labs/ospf-basics/
COPY networking-labs/ospf-basics/ospf-link.pcapng networking-labs/ospf-basics/
COPY networking-labs/ospfv3-basics/ospfv3-link.pcapng networking-labs/ospfv3-basics/
COPY networking-labs/packet-foundations/foundations.pcap networking-labs/packet-foundations/
COPY networking-labs/inter-vlan-routing/inter-vlan.pcap networking-labs/inter-vlan-routing/
COPY networking-labs/tcp-retransmission/tcp-retransmission.pcap networking-labs/tcp-retransmission/
COPY networking-labs/vxlan-overlay/vxlan-overlay.pcap networking-labs/vxlan-overlay/
COPY networking-labs/bgp-prefix-policy/bgp-policy.pcap networking-labs/bgp-prefix-policy/
COPY networking-labs/sctp-chunks/inspect_sctp.py networking-labs/sctp-chunks/
COPY networking-labs/studio-protocols/inspect_fixture.py networking-labs/studio-protocols/
COPY scripts/backup-sqlite.mjs scripts/arcade-practice-kit.mjs scripts/
RUN install -d -m 0700 -o node -g node /app/data
ENV ITVERSE_HOST=0.0.0.0 PORT=3000
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]
