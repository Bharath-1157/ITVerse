import unittest

from inspect_fixture import (
    LCP_REQUEST,
    RIP_ROUTE,
    RIP_WITHDRAWAL,
    WEBSOCKET_PING,
    WEBSOCKET_TEXT,
    describe_lcp,
    describe_rip,
    describe_server_frame,
)


class FixtureTests(unittest.TestCase):
    def test_server_frame_lengths_are_payload_lengths(self):
        self.assertEqual(describe_server_frame(WEBSOCKET_TEXT), "WebSocket FIN=1 opcode=text MASK=0 length=2 data='ok'")
        self.assertEqual(describe_server_frame(WEBSOCKET_PING), "WebSocket FIN=1 opcode=ping MASK=0 length=1 data='?'")
        with self.assertRaisesRegex(ValueError, "payload count"):
            describe_server_frame(WEBSOCKET_TEXT[:-1])

    def test_lcp_option_length_is_independent_of_packet_length(self):
        self.assertEqual(describe_lcp(LCP_REQUEST), "LCP Configure-Request id=7 length=8 MRU=1500")
        with self.assertRaisesRegex(ValueError, "expected MRU request"):
            describe_lcp(LCP_REQUEST[:3] + bytes([4]) + LCP_REQUEST[4:])

    def test_rip_cost_saturates_at_the_unreachable_metric(self):
        self.assertEqual(
            describe_rip(RIP_ROUTE),
            "RIPv2 203.0.113.0 mask=255.255.255.0 next-hop=0.0.0.0 tag=0 advertised=2 local=3",
        )
        self.assertTrue(describe_rip(RIP_WITHDRAWAL).endswith("advertised=16 local=unusable"))
        self.assertTrue(describe_rip(RIP_ROUTE, incoming_cost=14).endswith("advertised=2 local=unusable"))
        with self.assertRaisesRegex(ValueError, "invalid RIPv2"):
            describe_rip(RIP_ROUTE[:-1] + bytes([17]))


if __name__ == "__main__":
    unittest.main()
