"""An original 18 s score made from sine waves and noise, with hits on the scene changes."""
import wave, numpy as np
R = 48000
out = np.zeros(R * 18)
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
for k in range(int(18 / beat)):
    at = k * beat
    if at >= 3.4: add(at, kick(), 0.45)
    add(at + beat / 2, hat(), 0.05)
    add(at, pluck([220, 261.6, 329.6, 392][k % 4]), 0.10)
for at, chord in [(0, [110, 164.8, 220]), (3.4, [87.3, 130.8, 220]), (9.2, [130.8, 196, 261.6]), (13.6, [98, 146.8, 246.9])]:
    add(at, pad(chord, 5.0 if at < 13 else 4.4), 0.11)
add(3.3, riser(1.4), 0.10); add(4.7, impact(), 0.75)
for at in (1.8, 9.2, 13.6): add(at, impact(), 0.35)
for i in range(14): add(10.4 + i * 0.1, pluck(523 + i * 40), 0.05)
out *= np.minimum(1, (18 - np.arange(len(out)) / R) / 1.0)
out = out / np.abs(out).max() * 0.85
with wave.open("assets/score.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out * 32767).astype("<i2").tobytes())
