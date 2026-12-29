# Reference ad

The quality bar for [spec 010](../../docs/specs/010-story-director.md): a hand-written HyperFrames ad whose figures
are all computed from `data.json`. Needs Node 22.19+, FFmpeg and Python with NumPy.

```bash
mkdir -p assets
npm i --no-save gsap @fontsource/archivo
pip install kokoro-onnx soundfile numpy   # model files: see voice.py
cp ../../node_modules/gsap/dist/gsap.min.js ../../node_modules/@fontsource/archivo/files/archivo-latin-{500,800,900}-normal.woff2 assets/
KOKORO_DIR=~/kokoro python voice.py && python score.py && python build.py
npx hyperframes render . -o renders/ad.mp4
```
