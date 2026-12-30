"""Compare a saved edition matrix with its Russian MDX table. No network or writes."""
import datetime
import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile, BadZipFile

LABELS = dict(zip(
    "Edition|Source|Size|Type|Alignment|No. Appearing|Armor Class|Hit Dice/Points|Speed|Abilities|Senses|Saves|Attacks|Damage|Special Attacks|Special Defense|XP|Treasure|Hit Points|Movement|Reach".split("|"),
    "Параметр|Источник|Размер|Тип|Мировоззрение|Число при встрече|Класс Защиты|Кости хитов / хиты|Скорость|Характеристики|Чувства|Спасброски|Атаки|Урон|Особые атаки|Особая защита|Опыт|Сокровища|Хиты|Передвижение|Досягаемость".split("|")
))
LABELS.update({"Special Defenses": "Особая защита", "Special Defences": "Особая защита"})


def column(ref):
    number = 0
    for char in re.match("[A-Z]+", ref)[0]:
        number = number * 26 + ord(char) - 64
    return number


def sheet(path):
    with ZipFile(path) as book:
        def xml(name):
            return ET.fromstring(book.read("xl/" + name + ".xml"))

        strings = ["".join(s.itertext()) for s in xml("sharedStrings")] if "xl/sharedStrings.xml" in book.namelist() else []
        data = xml("worksheets/sheet1")
        hidden = {i for col in data.findall(".//{*}col") if col.get("hidden") in ("1", "true")
                  for i in range(int(col.get("min")), int(col.get("max")) + 1)}
        rows = []
        for node in data.findall(".//{*}row"):
            row = {}
            for cell in node.findall("{*}c"):
                value = cell.findtext("{*}v", "")
                if cell.get("t") == "s":
                    value = strings[int(value)]
                elif cell.get("t") == "inlineStr":
                    value = "".join(cell.itertext())
                if value.strip():
                    row[column(cell.get("r"))] = value.strip()
            if row:
                rows.append(row)
        header = next(i for i, row in enumerate(rows) if row.get(1) == "Edition")
        return rows[header:], hidden


def tokens(text):
    text = text.lower().replace("к", "d").replace("−", "-").replace("–", "-")
    text = text.replace("¼", "1/4").replace("½", "1/2").replace("⅛", "1/8")
    text = re.sub(r"(\d)\.0\b", r"\1", text)
    text = re.sub(r"(?<=\d)[ ,\xa0 ](?=\d{3}\b)", "", text)
    text = re.sub(r"(?<!\w)d(?=\d)", "1d", text)
    text = re.sub(r"(?<=\d)\s*(?:feet|foot|ft\.?|фут(?:ов|а)?|фт\.?|′|')", "′", text)
    text = re.sub(r'(?<=\d)\s*(?:″|")', "″", text)
    text = re.sub(r"(?<=\d)\s*/\s*hp\b", "", text)
    text = re.sub(r"(?<=\d)\s*(?:miles?|миль|мили|миля)\b", "µ", text)
    return re.findall(r"\d+d\d+|\d+(?:\.\d+)?|[+-](?=\s*\d)|(?<=\d)/(?=\d)|[″′µ]", text)


def compare(record):
    path = Path(record["table"])
    rows, hidden = sheet(path)
    lines = Path(record["file"]).read_text(encoding="utf-8-sig").splitlines()
    start = next(i for i, line in enumerate(lines) if re.match(r"^\|\s*Параметр\s*\|", line))
    md = []
    for idx, line in enumerate(lines[start:], start + 1):
        if not line.startswith("|"):
            break
        if idx != start + 2:
            md.append((idx, [s.strip() for s in re.split(r"(?<!\\)\|", line.strip().strip("|"))]))
    width = max(rows[0])
    columns = [i for i in range(1, width + 1) if i not in hidden]
    findings = []
    checked = 0

    def note(kind, line, col=0, original="", actual=""):
        findings.append(dict(kind=kind, line=line, column=col, original=original, actual=actual))

    if len(md) != len(rows):
        note("height", start + 1, 0, len(rows), len(md))
    for row, (line, cells) in zip(rows, md):
        label = row.get(1, "")
        if len(columns) != len(cells) or max(row) > width:
            note("width", line, 0, len(columns), len(cells))
        clean = re.sub(r" \(\*[^*]+\*\)", "", cells[0]).replace(" или хиты", " / хиты")
        if not label or LABELS.get(label) != clean:
            note("label", line, 1, label, cells[0])
        for index, (col, actual) in enumerate(zip(columns[1:], cells[1:]), 2):
            original = row.get(col, "")
            checked += 1
            if label == "Edition":
                title = re.sub(r"(\d)(?:st|nd|rd|th)\b| Edition", r"\1", original.replace("Original D&D", "Оригинальная D&D")).replace("(", "").replace(")", "")
                if re.sub(r"[ ()]", "", actual.lower()) != title.lower().replace(" ", ""):
                    note("edition", line, index, original, actual)
            elif label in ("No. Appearing", "Hit Dice/Points", "Damage", "Hit Points") and re.fullmatch(r"[3-5]\d{4}(?:\.0)?", original):
                date = datetime.date(1899, 12, 30) + datetime.timedelta(days=int(float(original)))
                note("possible-date", line, index, f"{original} ({date.isoformat()})", actual)
            elif bool(original) != bool(actual):
                note("empty", line, index, original, actual)
            elif label != "Source" and tokens(original) != tokens(actual):
                note("values", line, index, original, actual)
    return dict(sha256=hashlib.sha256(path.read_bytes()).hexdigest(), hidden=sorted(hidden),
                rows=len(rows), cells=checked, findings=findings)


if __name__ == "__main__":
    output = []
    for item in json.loads(sys.stdin.buffer.read()):
        try:
            output.append(compare(item))
        except (BadZipFile, OSError, KeyError, ValueError, StopIteration, IndexError, ET.ParseError) as exc:
            output.append({"error": str(exc) or "Таблица не найдена"})
    print(json.dumps(output))
