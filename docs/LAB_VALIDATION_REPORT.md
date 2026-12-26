# Lab validation report

| Lab or fixture | Environment | Status | Evidence and limitations |
| --- | --- | --- | --- |
| Linux access VLAN forwarding | GitHub Actions Ubuntu Linux, iproute2 bridge and network namespaces, iputils ping | TESTED | A reached B on VLAN 10, C was isolated on VLAN 20, and A reached C after moving its access port. [CI log](https://github.com/Bharath-1157/ITVerse/actions/runs/51975188613) holds commands and results. Tool versions were not recorded by that baseline job. |
| Containerlab OSPFv2 adjacency | Requires Linux, Docker, Containerlab and the pinned FRR image in topology | VALIDATION PENDING | The lab package contains configuration and verification commands. A live Containerlab execution was not observed in the baseline. |
| OSPF Hello sample | Original synthetic two-packet fixture, tcpdump offline decoder | TESTED for decode | The sample decodes as two OSPFv2 Hellos with area 0, expected router IDs and timers. It is synthetic, not traffic captured from the Containerlab routers. |
| Protocol field guide examples | Research, selected loopback or offline checks | VALIDATION PENDING | Lab instructions and source checks exist. Most commands have not been run on the named device. A guide's illustrative output is not production evidence. |
