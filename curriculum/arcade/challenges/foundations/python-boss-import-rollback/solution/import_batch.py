from contextlib import closing
import json
import re
import sqlite3
import sys

DEVICE = re.compile(r"[a-z][a-z0-9-]{0,7}")


def checked_rows(line):
    group = json.loads(line)
    if not isinstance(group, list) or not 1 <= len(group) <= 12:
        raise ValueError("wrong group size")

    rows = []
    for item in group:
        if not isinstance(item, dict) or item.keys() != {"device", "reading"}:
            raise ValueError("wrong fields")
        device, reading = item["device"], item["reading"]
        if not isinstance(device, str) or not DEVICE.fullmatch(device):
            raise ValueError("wrong device")
        if type(reading) is not int or not 0 <= reading <= 4095:
            raise ValueError("wrong reading")
        rows.append((device, reading))
    return rows


def import_group(db, line):
    try:
        rows = checked_rows(line)
        with db:
            db.execute("BEGIN")
            db.executemany(
                "INSERT INTO readings (device, reading) VALUES (?, ?)", rows
            )
    except (ValueError, sqlite3.IntegrityError):
        return None
    return len(rows)


def main():
    with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
        db.execute("""
            CREATE TABLE readings (
                device TEXT PRIMARY KEY NOT NULL,
                reading INTEGER NOT NULL CHECK (reading BETWEEN 0 AND 4095)
            )
        """)
        for line in sys.stdin:
            added = import_group(db, line)
            print(f"accepted {added}" if added is not None else "rejected")
        for device, reading in db.execute(
            "SELECT device, reading FROM readings ORDER BY device"
        ):
            print(f"{device}={reading}")


if __name__ == "__main__":
    main()
