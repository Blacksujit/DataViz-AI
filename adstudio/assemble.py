"""Draw captions and encode shots (plus optional narration) into one MP4."""
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT_CANDIDATES = ("/usr/share/fonts/opentype/inter/Inter-Bold.otf", "DejaVuSans-Bold.ttf", "arialbd.ttf")


def font(size):
    for name in FONT_CANDIDATES:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


def caption_layer(text, size):
    w, h = size
    layer = Image.new("RGBA", size)
    d = ImageDraw.Draw(layer)
    f = font(w // 14)
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if line and d.textlength(trial, font=f) > w * 0.86:
            lines.append(line)
            line = word
        else:
            line = trial
    lines.append(line)
    step = int(f.size * 1.25)
    y = int(h * 0.84) - step * len(lines) // 2
    for ln in lines:
        d.text((w / 2, y), ln, font=f, fill="white", anchor="ma", stroke_width=3, stroke_fill="black")
        y += step
    a = np.asarray(layer)
    return a[..., :3].astype(np.uint16), a[..., 3:].astype(np.uint16)


def render(shots, provider, out, size=(720, 1280), fps=30, voice=None):
    w, h = size
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{w}x{h}", "-r", str(fps), "-i", "-"]
    if voice:
        cmd += ["-i", voice, "-af", "apad", "-shortest", "-c:a", "aac"]
    cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "20", out]
    enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i, shot in enumerate(shots):
        rgb, alpha = caption_layer(shot.caption, size)
        for frame in provider.frames(shot, size, fps, i):
            mixed = (frame * (255 - alpha) + rgb * alpha) // 255
            enc.stdin.write(mixed.astype(np.uint8).tobytes())
    enc.stdin.close()
    if enc.wait():
        raise RuntimeError("ffmpeg failed")
