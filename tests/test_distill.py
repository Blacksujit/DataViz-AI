"""Checks for the distillation data and gates. No GPU or model needed: python -m pytest tests/test_distill.py"""
import json, pathlib, sys

import pytest

sys.path.insert(0, str(pathlib.Path(__file__).parent.parent / "training"))
import distill
from story_data import HELD_OUT

GOOD = json.dumps({"hook": "Most months look alike. One does not.",
                   "peak": "In {month}, you took {figure}. That is the month to plan around.",
                   "leader": "{leader} led the way, with {share} percent of sales.", "action": "Get ready by {ready_by}."})


def test_training_briefs_never_use_held_out_businesses():
    items = distill.briefs(500)
    assert len(items) == 500
    assert not {f["business"] for f in items} & HELD_OUT


def test_held_out_set_matches_the_teachers():
    test = distill.held_out()
    assert len(test) == distill.HELD_OUT_BRIEFS
    assert {f["business"] for f in test} <= HELD_OUT


def teacher_dir(tmp_path, passing):
    rows = [{"facts": f, "answer": GOOD if i < passing else "no"} for i, f in enumerate(distill.held_out())]
    (tmp_path / "lora.json").write_text(json.dumps(rows))
    return tmp_path


def test_gate_opens_at_95_percent(tmp_path):
    assert distill.check_teacher(teacher_dir(tmp_path, 190)).endswith("final")


def test_gate_stays_shut_below_95_percent(tmp_path):
    with pytest.raises(SystemExit, match="Do not distil"):
        distill.check_teacher(teacher_dir(tmp_path, 189))
