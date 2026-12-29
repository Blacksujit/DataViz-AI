"""An original score from sine waves and noise, timed to the voice and mixed under it."""
import json, wave, numpy as np, soundfile as sf
T = json.load(open("timing.json"))
D = T["duration"]
S = [x["start"] for x in T["scenes"]]
R = 48000
out = np.zeros(int(R * D))
rng = np.random.default_rng(7)
def add(at, sig, gain):
    i = int(at * R); n = min(len(sig), len(out) - i); out[i:i + n] += sig[:n] * gain
def t(sec): return np.arange(int(sec * R)) / R
def kick(): x = t(0.35); return np.sin(2 * np.pi * (45 * x + 60 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 11)
def hat(): x = t(0.06); n = rng.standard_normal(len(x)); return np.diff(n, prepend=0) * np.exp(-x * 80)
def pluck(f): x = t(0.5); return (np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * np.exp(-x * 9)
def riser(sec): x = t(sec); return np.diff(rng.standard_normal(len(x)), prepend=0) * (x / sec) ** 3
def impact(): x = t(1.6); return np.sin(2*np.pi*(38*x + 40*(1-np.exp(-x*8))/8)) * np.exp(-x * 3)
def pad(freqs, sec):
    x = t(sec); env = np.minimum(1, x / 0.8) * np.minimum(1, (sec - x) / 0.8)
    return sum(np.sin(2*np.pi*f*x) + np.sin(2*np.pi*f*1.004*x) for f in freqs) * env / len(freqs)
beat = 60 / 104
for k in range(int(D / beat)):
    at = k * beat
    if at >= S[1]: add(at, kick(), 0.40)
    add(at + beat / 2, hat(), 0.05)
    add(at, pluck([220, 261.6, 329.6, 392][k % 4]), 0.10)
ends = S[1:] + [D]
for at, end, chord in zip(S, ends, [[110, 164.8, 220], [87.3, 130.8, 220], [130.8, 196, 261.6], [98, 146.8, 246.9]]):
    add(at, pad(chord, end - at + 0.6), 0.11)
reveal = T["scenes"][1]["chunks"][1]["at"]
add(reveal - 1.4, riser(1.4), 0.09); add(reveal, impact(), 0.6)
for at in (S[2], S[3]): add(at, impact(), 0.3)
for i in range(14): add(T["scenes"][2]["chunks"][1]["at"] + i * 0.1, pluck(523 + i * 40), 0.04)
out *= np.minimum(1, (D - np.arange(len(out)) / R) / 1.2)
out /= np.abs(out).max()

# The music makes room for the voice: it drops while someone is speaking and comes back in the gaps.
voice, rate = sf.read("assets/voice.wav")
voice = np.interp(np.arange(len(out)) / R, np.arange(len(voice)) / rate, voice)
speaking = np.zeros(len(out))
for scene in T["scenes"]:
    for c in scene["chunks"]:
        speaking[int(c["at"] * R):int(c["end"] * R)] = 1
ramp = int(0.18 * R)
speaking = np.convolve(speaking, np.ones(ramp) / ramp, mode="same")
out = out * (0.5 - 0.37 * speaking) + voice / np.abs(voice).max() * 0.85
out = out / np.abs(out).max() * 0.9
with wave.open("assets/mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out * 32767).astype("<i2").tobytes())
