import re
import sys


def parse_stream(text):
    items = text.split(",") if text else []
    if len(items) > 12 or any(re.fullmatch(r"[+-]?[0-9]+", item) is None for item in items):
        raise ValueError
    values = [int(item) for item in items]
    if any(value < -50 or value > 50 for value in values) or any(
        left > right for left, right in zip(values, values[1:])
    ):
        raise ValueError
    return values


def merge(a, b):
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            yield f"A{i}@{a[i]}"
            i += 1
        else:
            yield f"B{j}@{b[j]}"
            j += 1
    while i < len(a):
        yield f"A{i}@{a[i]}"
        i += 1
    while j < len(b):
        yield f"B{j}@{b[j]}"
        j += 1


if __name__ == "__main__":
    try:
        if len(sys.argv) != 3:
            raise ValueError
        a, b = map(parse_stream, sys.argv[1:])
    except ValueError:
        sys.exit("Expected two ordered comma-separated streams of up to 12 integers in [-50, 50].")
    print(" ".join(merge(a, b)))
