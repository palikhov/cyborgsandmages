"""Извлечь одну статью в отдельный кеш. Исходные PDF и публикации не меняются."""
# /// script
# requires-python = ">=3.10"
# dependencies = ["pypdfium2>=5.0,<6", "pypdf>=5", "pillow>=10"]
# ///
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import pypdfium2 as pdf
from PIL import Image
from pypdf import PdfReader

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
QUEUE = json.loads((HERE / "queue.json").read_text(encoding="utf-8"))


def save_json(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def extract_file(meta, folder):
    source = ROOT / meta["source"]
    if hashlib.sha256(source.read_bytes()).hexdigest() != meta["sha256"]:
        raise ValueError(f"Изменился PDF: {source}")
    folder.mkdir()
    annotations = PdfReader(source)
    pages = []
    with pdf.PdfDocument(source) as doc:
        if len(doc) != meta["pages"]:
            raise ValueError(f"Проверь число страниц: {source}")
        for number, page in enumerate(doc, 1):
            prefix = f"page-{number:02}"
            text = re.sub(r"\r+\n?", "\n", page.get_textpage().get_text_bounded())
            (folder / f"{prefix}.txt").write_text(text, encoding="utf-8")
            page.render(scale=2).to_pil().save(folder / f"{prefix}.png")
            links, images = [], []
            source_page = annotations.pages[number - 1]
            for ref in (source_page["/Annots"] if "/Annots" in source_page else []):
                annot = ref.get_object()
                if "/A" not in annot:
                    continue
                url = annot["/A"].get("/URI")
                if url:
                    links.append(dict(url=str(url), rect=list(map(float, annot.get("/Rect", [])))))
            for idx, obj in enumerate(page.get_objects(filter=[pdf.raw.FPDF_PAGEOBJ_IMAGE]), 1):
                stem = f"{prefix}-image-{idx:02}"
                info = dict(pixels=obj.get_px_size(), bounds=obj.get_bounds())
                try:
                    obj.extract(folder / stem, fb_format="png")
                    path = next(folder.glob(stem + ".*"))
                    with Image.open(path) as image:
                        image.load()
                    info.update(file=path.name, sha256=hashlib.sha256(path.read_bytes()).hexdigest())
                except Exception as exc:
                    info.update(review=str(exc))
                images.append(info)
            pages.append(dict(page=number, characters=len(text), links=links, images=images))
            page.close()
    save_json(folder / "pages.json", pages)
    return pages


def prepare(item):
    helper = ROOT / ".agents/skills/translate-publish-article/scripts/source-cache.mjs"
    cache = Path(json.loads(subprocess.check_output(["node", str(helper), "init"]))["cacheDir"])
    files = [extract_file(f, cache / f"pdf-{i}") for i, f in enumerate(item["files"], 1)]
    pages = [p for group in files for p in group]
    images = [im for page in pages for im in page["images"]]
    config = dict(cacheDir=str(cache), sourceUrl=item["url"], canonicalUrl=item["url"],
                  title=item["title"], author=QUEUE["author"], textFile=str(cache / "extracted.md"),
                  links=[], images=[], verifiedAliases=[])
    save_json(cache / "source-input.json", config)
    save_json(cache / "source-files.json", item)
    return dict(id=item["id"], cacheDir=str(cache), pages=len(pages), images=len(images),
                imageErrors=sum("review" in im for im in images),
                emptyPages=sum(not p["characters"] for p in pages))


if __name__ == "__main__":
    item = next((r for r in QUEUE["items"] if sys.argv[1:] == [r["id"]]), None)
    if not item:
        sys.exit("Укажи один ID из queue.json, например FTR-001")
    print(json.dumps(prepare(item)))
