"""Speaks script.json with Kokoro and writes assets/voice.wav and timing.json, which drive the picture.
Needs the model files from https://github.com/thewh1teagle/kokoro-onnx/releases (tag model-files-v1.0) in $KOKORO_DIR."""
import json, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
d = os.environ.get("KOKORO_DIR", ".")
tts = Kokoro(f"{d}/kokoro-v1.0.int8.onnx", f"{d}/voices-v1.0.bin")
s = json.load(open("script.json"))
parts, scenes, now, R = [], [], 0.0, 24000
for n, lines in enumerate(s["scenes"]):
    start, chunks = now, []
    now += 0.35 if n else 0.25
    for spoken, caption in lines:
        audio, R = tts.create(spoken, voice=s["voice"], speed=s["speed"], lang="en-us")
        chunks.append({"at": round(now, 2), "end": round(now + len(audio) / R, 2), "text": caption})
        parts.append((now, audio))
        now += len(audio) / R + 0.12
    now += 0.45 if n < len(s["scenes"]) - 1 else 1.4
    now = round(now, 2)
    scenes.append({"start": round(start, 2), "end": now, "chunks": chunks})
out = np.zeros(int(now * R) + 1)
for at, audio in parts:
    i = int(at * R); out[i:i + len(audio)] += audio[: len(out) - i]
os.makedirs("assets", exist_ok=True)
sf.write("assets/voice.wav", out, R)
json.dump({"duration": now, "scenes": scenes}, open("timing.json", "w"), indent=1)
print(now, [(x["start"], x["end"]) for x in scenes])
