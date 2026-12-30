"""Compare the batch --json output with reviewed occurrences. Only writes to stdout."""
from collections import Counter
from itertools import chain
import csv
from hashlib import sha256
import json
from pathlib import Path
import sys


def fingerprint(file, item):
    # Keep a changed article, source, location, glossary recommendation or prior example visible.
    if not file.get("sha256") or item.get("severity") != "warning":
        return ""
    if file.get("sourceChecked") and not file.get("sourceSha"):
        return ""
    record = [file["article"], file["sha256"], file.get("sourceSha"), item]
    if item.get("kind", "").startswith("table-"):
        workbook = file.get("table") or {}
        if not workbook.get("sha256") or workbook.get("error"):
            return ""
        record.append(workbook["sha256"])
    return sha256(json.dumps(record, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def pending(files, decisions):
    reviewed = Counter(row["Отпечаток"] for row in decisions if row["Отпечаток"])
    for file in files:
        for item in file["diagnostics"]:
            key = fingerprint(file, item)
            if key and reviewed[key]:
                reviewed[key] -= 1
                continue
            yield [file["article"], item.get("line"), item["severity"], item.get("term"),
                   item.get("actual"), item["message"]]


def read_decisions(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        yield from csv.DictReader(stream)


def main():
    if len(sys.argv) not in (2, 3):
        raise SystemExit("translation-audit-filter.py batch.json [decisions.csv]")
    reports = Path(__file__).resolve().parent.parent / "reports"
    ledgers = [Path(sys.argv[2])] if len(sys.argv) == 3 else [
        reports / "translation-audit-decisions.csv",
        reports / "translation-audit-table-decisions.csv",
    ]
    result = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))
    sys.stdout.reconfigure(encoding="utf-8", newline="")
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["Статья", "Строка", "Уровень", "Термин", "Найдено", "Сообщение"])
    writer.writerows(pending(result["files"], chain.from_iterable(map(read_decisions, ledgers))))
    if result.get("errors"):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
