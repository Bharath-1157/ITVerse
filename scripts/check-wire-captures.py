"""Compare the byte-exact decoder examples with their published source frames."""

import json
import re
import subprocess
from pathlib import Path


root = Path(__file__).resolve().parents[1]
diagrams = root / "curriculum" / "diagrams"
captures = {item["id"]: item for item in json.loads((diagrams / "captures.json").read_text())}
layouts = json.loads((diagrams / "packet-layouts.json").read_text())
fields_output = subprocess.run(["tshark", "-G", "fields"], text=True, check=True, capture_output=True)
known_fields = {line.split("\t")[2] for line in fields_output.stdout.splitlines() if line.startswith("F\t")}
checked = 0

for layout in layouts:
    source = layout.get("capture")
    if source is None:
        continue
    capture = captures[source["id"]]
    path = root / "networking-labs" / capture["file"]
    result = subprocess.run(
        ["tshark", "-r", str(path), "-Y", f"frame.number == {source['frame']}", "-x"],
        text=True, capture_output=True,
    )
    assert result.returncode == 0, result.stderr
    # The packet hex dump uses a four-digit offset and a maximum of 16 octets per row.
    rows = re.findall(r"(?m)^[0-9a-f]{4}  ((?:[0-9a-f]{2}(?: |$)){1,16})", result.stdout)
    frame = bytes.fromhex(" ".join(rows))
    expected = bytes.fromhex(layout["hex"])
    offset = source["offset"]
    assert frame[offset:offset + len(expected)] == expected, layout["id"]
    assert all(field["wireshark"] in known_fields for field in layout["fields"]), layout["id"]
    print(f"PASS {layout['id']}: {len(expected)} bytes from {source['id']} frame {source['frame']}, byte {offset}")
    checked += 1

assert checked > 0, "No capture-backed packet decoder was checked"
