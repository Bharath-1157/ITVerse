"""Verify real BGP messages from the private prefix-filtering topology."""

import subprocess
import sys


def fields(capture, display_filter, *names):
    argv = ["tshark", "-n", "-r", capture, "-Y", display_filter, "-T", "fields"]
    for name in names:
        argv.extend(("-e", name))
    result = subprocess.run(argv, capture_output=True, check=True, text=True)
    return result.stdout.splitlines()


capture = sys.argv[1]
opens = fields(capture, "bgp.type == 1", "ip.src")
assert {"192.0.2.1", "192.0.2.2"}.issubset(opens), opens
assert fields(capture, "bgp.type == 2", "frame.number"), "No UPDATE captured"
assert fields(capture, "bgp.type == 4", "frame.number"), "No KEEPALIVE captured"
withdrawals = fields(
    capture, "bgp.type == 2 && ip.src == 192.0.2.2 && bgp.withdrawn_prefix == 198.51.100.2", "frame.number"
)
assert withdrawals, "The advertised loopback was not seen in a withdrawal"
print("PASS OPEN in both directions, UPDATE, KEEPALIVE and explicit withdrawal of 198.51.100.2/32")
