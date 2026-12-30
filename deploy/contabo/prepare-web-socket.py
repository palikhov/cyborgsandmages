"""Remove a stale nginx socket left on the persistent proxy volume."""

import errno
import os
import socket
import stat
import sys


def prepare(path):
    try:
        before = os.lstat(path)
    except FileNotFoundError:
        return
    if not stat.S_ISSOCK(before.st_mode) or before.st_uid != os.geteuid():
        raise SystemExit(f"Unexpected file or owner at {path}")

    # A socket that is bound but not yet listening can also refuse connections.
    with open("/proc/net/unix", "rb") as table:
        for row in table:
            fields = row.rstrip(b"\n").split(None, 7)
            if len(fields) == 8 and fields[7] == os.fsencode(path):
                raise SystemExit(f"Socket still bound at {path}")

    with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as probe:
        probe.settimeout(1)
        result = probe.connect_ex(path)
    if result != errno.ECONNREFUSED:
        raise SystemExit(f"Cannot confirm stale socket at {path} (connect={result})")
    if not os.path.samestat(before, os.lstat(path)):
        raise SystemExit(f"Socket changed during check at {path}")
    os.unlink(path)
    print(f"Removed stale socket at {path}")


if __name__ == "__main__":
    prepare(sys.argv[1])
