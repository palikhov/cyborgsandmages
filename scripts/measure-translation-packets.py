"""Read-only comparison of archived select output and locally prepared packets."""
import argparse
import json
from pathlib import Path

import tiktoken


def read(path):
    return Path(path).read_bytes().decode("utf-8-sig")


def load(path):
    return json.loads(read(path))


def check(condition, label):
    if not condition:
        raise ValueError(label)


def original(row):
    return {k: v for k, v in row.items() if k != "topics"}


def keys(text):
    return [line.split("\t", 1)[0] for line in text.split("\n") if "\t" in line]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Local baseline and current reports")
    d = parser.parse_args().directory
    codec = tiktoken.get_encoding("o200k_base")

    def tokens(text):
        return len(codec.encode_ordinary(text))

    rows = [original(json.loads(line)) for line in read("translation-glossary.jsonl").splitlines()]
    old = [json.loads(line) for line in read(d / "before.jsonl").splitlines()]
    check(rows == old, "glossary fields or order changed")
    before = load(d / "before.json")
    after = load(Path(load(d / "summary.json")["folder"]) / "audit.json")
    for field in ["groups", "errors", "warnings", "sourceChecked", "scanned"]:
        check(before[field] == after[field], field)
    for i, (a, b, packet) in enumerate(zip(before["files"], after["files"], load(d / "after.json"), strict=True)):
        for field in ["article", "coverage", "diagnostics", "sha256", "sourceSha"]:
            check(a[field] == b[field], (i, field))
        folder = Path(packet["folder"])
        snapshot = load(folder / "snapshot.json")
        check(snapshot["sha256"] == a["sourceSha"] == packet["sourceSha"], (i, "snapshot"))
        pretty = read(d / f"{i}.before")
        full = load(folder / "full.json")
        restored = {**full, "terms": list(map(original, full["terms"])), "titles": list(map(original, full["titles"]))}
        check(restored == json.loads(pretty), (i, "selection including order, aliases, positions, excerpts and history"))
        entries = full["terms"] + full["titles"]
        ids = [r["id"] for r in entries] + [f"@{j+1}" for j in range(len(full["previous"]))]
        compact = read(folder / "terms.txt")
        check(sorted(keys(compact)) == sorted(ids), (i, "compact"))
        parts = [read(folder / f"part-{j+1}.txt") for j in range(packet["parts"])]
        if parts:
            found = set()
            for part in parts:
                found.update(keys(part.rsplit("Тема " + packet["topic"] + " · ID", 1)[-1]))
            check(found == set(ids), (i, "parts"))
        hits = [hit for r in entries for hit in r["occurrences"]]
        source = snapshot["title"] + "\n\n" + snapshot["text"]
        print(json.dumps(dict(
            title=snapshot["title"], selected=len(full["terms"]), audit=a["coverage"]["selected"],
            hits=len(hits), excerpts=len({h["excerpt"] for h in hits}),
            pretty_bytes=len(pretty.encode()), compact_bytes=len(compact.encode()),
            pretty_tokens=tokens(pretty), compact_tokens=tokens(compact),
            before_total=tokens(source)+tokens(pretty), after_total=tokens(read(folder / "source.txt"))+tokens(compact),
            max_part=max(map(tokens, parts), default=0),
        ), ensure_ascii=False))


if __name__ == "__main__":
    main()
