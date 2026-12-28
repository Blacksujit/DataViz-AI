"""Shot renderers. A generative backend (Wan, LTX or a hosted API) implements `frames` the same way."""
import cv2
import numpy as np


class StillMotion:
    """Free local preview: camera moves over the product photo. No generative model."""

    def frames(self, shot, size, fps, index):
        w, h = size
        img = cv2.imread(shot.image)
        if img is None:
            raise FileNotFoundError(shot.image)
        ih, iw = img.shape[:2]
        fill = max(w / iw, h / ih)
        bg = cv2.resize(img, None, fx=fill, fy=fill)
        y, x = (bg.shape[0] - h) // 2, (bg.shape[1] - w) // 2
        bg = cv2.convertScaleAbs(cv2.GaussianBlur(bg[y:y + h, x:x + w], (0, 0), 24), alpha=0.45)
        fit = min(w * 0.86 / iw, h * 0.6 / ih)
        n = max(1, round(shot.seconds * fps))
        for i in range(n):
            t = i / max(1, n - 1)
            t = t * t * (3 - 2 * t)
            zoom = fit * (1 + 0.10 * (t if index % 2 == 0 else 1 - t))
            m = np.float32([[zoom, 0, (w - iw * zoom) / 2], [0, zoom, (h * 0.9 - ih * zoom) / 2]])
            frame = cv2.warpAffine(img, m, (w, h), dst=bg.copy(), flags=cv2.INTER_CUBIC,
                                   borderMode=cv2.BORDER_TRANSPARENT)
            yield cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
