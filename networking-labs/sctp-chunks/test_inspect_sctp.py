import unittest

from inspect_sctp import PACKET, crc32c, describe_packet


class SctpChunkTests(unittest.TestCase):
    def test_fixture_offsets_and_alignment(self):
        self.assertEqual(
            describe_packet(PACKET),
            [
                "SCTP 50000 -> 50001, tag 0x55667788, 52 bytes",
                "offset 12: DATA flags=0x03 length=19 padding=1 TSN=500 stream=0 SSN=0 PPID=0 user=6f 6e 65",
                "offset 32: DATA flags=0x03 length=17 padding=3 TSN=501 stream=1 SSN=0 PPID=0 user=58",
                "CRC32C matches",
            ],
        )

    def test_crc_reference_vector(self):
        self.assertEqual(crc32c(b"123456789"), 0xE3069283)

    def test_incomplete_declared_data(self):
        with self.assertRaisesRegex(ValueError, "offset 32: chunk declares 17 bytes; 13 available"):
            describe_packet(PACKET[:45])

    def test_incomplete_padding(self):
        with self.assertRaisesRegex(ValueError, "offset 32: incomplete chunk padding"):
            describe_packet(PACKET[:-1])

    def test_incomplete_chunk_header(self):
        with self.assertRaisesRegex(ValueError, "offset 32: incomplete chunk header"):
            describe_packet(PACKET[:34])

    def test_declared_length_under_four(self):
        sample = bytearray(PACKET)
        sample[14:16] = b"\x00\x03"
        with self.assertRaisesRegex(ValueError, "offset 12: chunk length is smaller than its header"):
            describe_packet(sample)

    def test_changed_payload_fails_checksum(self):
        sample = bytearray(PACKET)
        sample[28] = ord("O")
        with self.assertRaisesRegex(ValueError, "CRC32C does not match"):
            describe_packet(sample)


if __name__ == "__main__":
    unittest.main()
