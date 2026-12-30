import runpy
import unittest
from pathlib import Path

review = runpy.run_path(str(Path(__file__).with_name("translation-audit-filter.py")))


class FilterTest(unittest.TestCase):
    def setUp(self):
        self.warning = dict(kind="pair", term="Wish", severity="warning", message="Контекст", line=20)
        self.article = dict(article="post.mdx", sha256="A", sourceChecked=True,
                            sourceSha="B", diagnostics=[self.warning])
        self.receipt = {"Отпечаток": review["fingerprint"](self.article, self.warning)}

    def rows(self, **changes):
        return list(review["pending"]([{**self.article, **changes}], [self.receipt]))

    def test_each_approval_applies_once(self):
        self.assertEqual(self.rows(), [])
        self.assertEqual(len(self.rows(diagnostics=[self.warning, self.warning])), 1)

    def test_reopen_when_evidence_changes(self):
        for field in ("article", "sha256", "sourceSha"):
            self.assertTrue(self.rows(**{field: "changed"}))
        for change in [dict(line=21), dict(expected=["Иной перевод"]), dict(reference="new.mdx")]:
            self.assertTrue(self.rows(diagnostics=[{**self.warning, **change}]))

    def test_do_not_filter_errors_or_unverified_snapshots(self):
        for file, item in [({**self.article, "sourceSha": None}, self.warning),
                           (self.article, {**self.warning, "severity": "error"})]:
            self.assertEqual(review["fingerprint"](file, item), "")

    def test_table_review_requires_the_same_workbook_and_cell(self):
        note = dict(self.warning, kind="table-values", column=3, original="5 ft.")
        file = dict(self.article, table={"sha256": "C"}, diagnostics=[note])
        receipt = {"Отпечаток": review["fingerprint"](file, note)}
        self.assertTrue(receipt["Отпечаток"])
        self.assertEqual(list(review["pending"]([file], [receipt])), [])
        for table in (None, {}, {"sha256": "D"}, {"sha256": "C", "error": "Unreadable"}):
            self.assertTrue(list(review["pending"]([dict(file, table=table)], [receipt])))
        for change in ({"column": 2}, {"original": "6 ft."}, {"actual": "5 метров"}):
            edited = dict(file, diagnostics=[dict(note, **change)])
            self.assertTrue(list(review["pending"]([edited], [receipt])))


if __name__ == "__main__":
    unittest.main()
