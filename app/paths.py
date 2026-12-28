"""Writable locations and lazily loaded models (works on any OS)."""
import os
import re
from pathlib import Path

DATA_DIR = Path(os.getenv("DATA_DIR", Path(__file__).resolve().parent.parent / "runtime"))
UPLOADS = DATA_DIR / "uploads" / "videos"
TEMP = DATA_DIR / "temp"
AUDIO = DATA_DIR / "audio"
IMAGES = DATA_DIR / "images"
for _d in (UPLOADS, TEMP, AUDIO, IMAGES):
    _d.mkdir(parents=True, exist_ok=True)



class _Lite:
    """Lightweight stand-in for the local language models (fits a 512 MB host).

    The "summary" is the first sentences of the input; no neural model runs.
    """
    eos_token_id = 0

    def encode(self, text, **_):
        return text

    def __call__(self, text, **_):
        class Inputs:
            input_ids = text
            attention_mask = None
        return Inputs()

    def generate(self, text, **_):
        return [text]

    def decode(self, text, **_):
        text = re.sub(r"^summarize:\s*", "", text).strip()
        short = " ".join(re.split(r"(?<=[.!?])\s+", text)[:3])
        return " ".join(short.split()[:60])

    def batch_decode(self, outputs, **_):
        return [self.decode(o) for o in outputs]


def load(name):
    return _Lite(), _Lite()


def summarizer():
    return load("lite")
