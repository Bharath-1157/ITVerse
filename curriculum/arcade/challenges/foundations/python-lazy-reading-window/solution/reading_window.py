from itertools import islice
import re
import sys

ROW = re.compile(r"[A-Z]:([0-9]{1,3})")


def parse_reading(line):
    match = ROW.fullmatch(line.rstrip("\n"))
    return int(match[1]) if match else None


def valid_readings(lines):
    for line in lines:
        value = parse_reading(line)
        if value is not None:
            yield value


def main():
    quota = sys.stdin.readline().rstrip("\n")
    if quota not in "012345" or len(quota) != 1:
        print("invalid quota", file=sys.stderr)
        return 1

    consumed = 0

    def monitored_rows():
        nonlocal consumed
        for line in sys.stdin:
            consumed += 1
            yield line

    readings = list(islice(valid_readings(monitored_rows()), int(quota)))
    print(f"count={len(readings)} sum={sum(readings)} lines={consumed}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
