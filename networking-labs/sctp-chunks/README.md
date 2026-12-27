# Read an SCTP packet with two DATA chunks

This exercise uses a 52-byte synthetic SCTP packet with two ordered messages, as if two fictional endpoints had already established an association. The code operates on one fixed in-memory fixture and a truncated slice of it. Python 3 is sufficient. An optional Wireshark check adds synthetic IP and Ethernet headers to a file on disk.

## Predict the decoder’s offsets

The common header occupies 12 bytes. The first DATA chunk declares Length 19, so its fields and three user bytes occupy 19 bytes and one padding byte follows. The next chunk begins at offset 32. This chunk declares Length 17, so its one user byte is followed by three padding bytes. The packet ends at offset 52. Answer these before running the inspector.

- The chunks have different TSNs. Why can they both have SSN 0?
- How many bytes would remain for the second chunk if a capture stopped at offset 45?
- A SACK reports cumulative TSN 500 and one gap block whose start and end are both 2. Which TSN did the peer see out of order?

## Run the local checks

From the repository root, run the following.

```sh
python3 -B networking-labs/sctp-chunks/inspect_sctp.py
python3 -B networking-labs/sctp-chunks/inspect_sctp.py --truncated
python3 -B -m unittest discover -s networking-labs/sctp-chunks
```

The first command prints two DATA chunks and confirms the CRC32C checksum.

```text
SCTP 50000 -> 50001, tag 0x55667788, 52 bytes
offset 12: DATA flags=0x03 length=19 padding=1 TSN=500 stream=0 SSN=0 PPID=0 user=6f 6e 65
offset 32: DATA flags=0x03 length=17 padding=3 TSN=501 stream=1 SSN=0 PPID=0 user=58
CRC32C matches
```

The second command exits with status 1 and prints `Unable to decode: offset 32: chunk declares 17 bytes; 13 available`. It checks whether the available bytes cover the declared chunk before reading its fields. The seven unit tests cover correct offsets and checksum, the CRC32C reference input, a short header, too little declared data, missing padding, a declaration smaller than the chunk header, and a changed payload.

The two SSNs are equal because each stream has its own ordered message sequence. The TSN counts DATA chunks across both streams. In the SACK example, the cumulative TSN remains 500 and `500 + 2` reports TSN 502. A gap can reflect reordering, so one such acknowledgment cannot establish loss.

## Cross-check in Wireshark or TShark

With the Wireshark command-line utilities installed, use a scratch directory. Copy these SCTP bytes into an ASCII hex file and use `text2pcap` to put them into one synthetic Ethernet/IPv4 frame. The IP addresses are documentation examples. The command writes a capture-format file to disk.

```sh
cat > sctp.hex <<'HEX'
000000  c3 50 c3 51 55 66 77 88 c3 26 cf 46 00 03 00 13
000010  00 00 01 f4 00 00 00 00 00 00 00 00 6f 6e 65 00
000020  00 03 00 11 00 00 01 f5 00 01 00 00 00 00 00 00
000030  58 00 00 00
HEX
text2pcap -q -i 132 -4 192.0.2.10,198.51.100.20 sctp.hex sctp.pcapng
tshark -n -r sctp.pcapng -o sctp.checksum:crc-32c -Y sctp -T fields \
  -e ip.proto -e sctp.srcport -e sctp.dstport -e sctp.verification_tag \
  -e sctp.checksum.status -e sctp.chunk_length -e sctp.data_tsn_raw -e sctp.data_sid
```

TShark 4.6.9 reports `132`, `50000`, `50001`, `0x55667788`, `1` (good checksum), `19,17`, `500,501`, and `0x0000,0x0001`. The `sctp.data_tsn_raw` field gives the absolute TSN. With `-V` instead of the field selection, the checksum is displayed as `0xc326cf46 [correct]`. The packet includes alignment bytes. The Length values in the chunk display retain the unpadded sizes.

## Scope and sources

The inspector illustrates ordinary CRC32C and bounded decoding of individual chunks. It has no association state, socket, reassembly, or retransmission logic. Base SCTP also uses control chunks, and extensions such as I-DATA and negotiated alternate error detection need their own decoding and protocol context. The synthetic frame gives independent byte-level verification of the common header and the two DATA chunks. The association diagrams are explanatory sequences.

- [RFC 9260 §3 · SCTP common header and chunk formats](https://www.rfc-editor.org/rfc/rfc9260.html#section-3)
- [RFC 9260 §§5–6 · Association setup and delivery](https://www.rfc-editor.org/rfc/rfc9260.html#section-5)
- [RFC 9260 Appendix A · CRC32C](https://www.rfc-editor.org/rfc/rfc9260.html#appendix-A)
- [RFC 9653 §5 · Negotiated zero-checksum extension](https://www.rfc-editor.org/rfc/rfc9653.html#section-5)
