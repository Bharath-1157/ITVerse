"""Verify the capture observations used in the networking curriculum."""

import json
from pathlib import Path
import shutil
import subprocess
import sys


def verify(case, labs_directory, tshark):
    """Use explicit filters and field values to identify the cited frames."""
    capture = labs_directory / case["capture"]
    command = [
        tshark, "-n", "-r", "-", "-Y", case["filter"], "-T", "fields",
        "-E", "separator=|", "-E", "occurrence=a", "-e", "frame.number",
    ]
    for field in case["fields"]:
        command.extend(("-e", field))
    # Reading through stdin also works when TShark's sandbox restricts file paths.
    process = subprocess.run(
        command, input=capture.read_bytes(), capture_output=True, check=False,
    )
    if process.returncode:
        message = process.stderr.decode(errors="replace").strip()
        raise RuntimeError(f"{capture.name} ({case['name']}): {message}")

    actual = [line.split("|") for line in process.stdout.decode().splitlines()]
    if actual != case["rows"]:
        raise ValueError(
            f"{capture.name} ({case['name']})\n"
            f"Filter: {case['filter']}\n"
            f"Fields: frame.number, {', '.join(case['fields'])}\n"
            f"Expected: {case['rows']}\n"
            f"Observed: {actual}"
        )


def main():
    directory = Path(__file__).resolve().parent
    tshark = shutil.which("tshark")
    if tshark is None:
        sys.exit("Install TShark and make it available on PATH.")
    cases = json.loads((directory / "observations.json").read_text(encoding="utf-8"))
    for case in cases:
        verify(case, directory.parent, tshark)
        print(f"PASS {case['name']} ({len(case['rows'])} frames)")
    captures = {case["capture"] for case in cases}
    print(f"Verified {len(cases)} observations from {len(captures)} recorded captures.")


if __name__ == "__main__":
    main()
