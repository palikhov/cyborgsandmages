"""Run with python scripts/translation-tables.test.py."""
import runpy
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

review = runpy.run_path(str(Path(__file__).with_name("translation-tables.py")))


class TableTest(unittest.TestCase):
    def test_dice_signs_and_units(self):
        tokens = review["tokens"]
        self.assertEqual(tokens("1d6+2, 30 ft."), tokens("к6 + 2, 30 футов"))
        self.assertNotEqual(tokens("1d6+2"), tokens("1к6 − 2"))
        self.assertNotEqual(tokens("5 ft."), tokens("5 м"))

    def test_hidden_column_date_and_sparse_cells(self):
        with TemporaryDirectory() as folder:
            book = Path(folder) / "table.xlsx"
            article = Path(folder) / "article.mdx"
            with ZipFile(book, "w") as z:
                z.writestr("xl/worksheets/sheet1.xml", """<worksheet>
                  <cols><col min="2" max="2" hidden="1"/></cols><sheetData>
                  <row><c r="B1"><v>Title</v></c></row>
                  <row><c r="A2"><v>Edition</v></c><c r="C2"><v>D&amp;D 5th Edition</v></c></row>
                  <row><c r="A3"><v>Damage</v></c><c r="B3"><v>unused</v></c><c r="C3"><v>42739.0</v></c></row>
                  <row><c r="A4"><v>Speed</v></c><c r="C4"><v>30 ft.</v></c></row>
                </sheetData></worksheet>""")
            article.write_text("| Параметр | D&D 5 |\n| --- | --- |\n| Урон | 1–4 |\n| Скорость | 30 футов |\n", encoding="utf-8")
            result = review["compare"]({"table": book, "file": article})
            self.assertEqual(result["hidden"], [2])
            self.assertEqual([f["kind"] for f in result["findings"]], ["possible-date"])
            self.assertEqual(result["findings"][0]["line"], 3)


if __name__ == "__main__":
    unittest.main()
