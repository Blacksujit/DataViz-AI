import unittest

from adstudio import storyboard

BRIEF = {"brand": "B", "product": "P", "benefits": ["a", "b"], "cta": "Buy", "images": ["x.png"]}


class StoryboardTest(unittest.TestCase):
    def test_timing_adds_up(self):
        shots = storyboard.build(BRIEF, 15)
        self.assertEqual([s.role for s in shots], ["hook", "benefit", "benefit", "cta"])
        self.assertAlmostEqual(sum(s.seconds for s in shots), 15, places=1)

    def test_only_client_claims(self):
        self.assertEqual([s.caption for s in storyboard.build(BRIEF)], ["Meet P", "a", "b", "Buy"])

    def test_missing_fields(self):
        with self.assertRaises(ValueError):
            storyboard.build({"brand": "B"})


if __name__ == "__main__":
    unittest.main()
