"""Synthesises the Loopee film soundtrack (music bed + SFX), timed to index.html's timeline.
Run: python3 promo/soundtrack.py  → promo/out/soundtrack.wav"""
import numpy as np, wave, os

SR = 44100
DUR = 28.5
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
t_all = np.arange(N) / SR

def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))

def env(n, a=0.002, d=0.2, curve=4.0):
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) * curve / max(d, 1e-4))
    return e

def lowpass(x, cutoff):
    # one-pole, cutoff may be array
    a = np.exp(-2 * np.pi * np.asarray(cutoff) / SR) * np.ones(len(x))
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y

def bandnoise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)

def sine(freq, dur, phase=0):
    n = int(dur * SR); x = np.arange(n) / SR
    f = np.broadcast_to(np.asarray(freq, float), (n,)) if np.ndim(freq) else np.full(n, float(freq))
    return np.sin(2 * np.pi * np.cumsum(f) / SR + phase)

# ── instruments ──────────────────────────────────────────────
def kick(g=1.0):
    d = 0.45; n = int(d * SR); x = np.arange(n) / SR
    f = 45 + 110 * np.exp(-x * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7)
    click = bandnoise(n, 1500, 6000) * np.exp(-x * 300) * 0.25
    return (body + click) * g

def clap(g=1.0):
    n = int(0.3 * SR); x = np.arange(n) / SR
    nz = bandnoise(n, 900, 5000)
    e = sum(np.exp(-np.maximum(0, x - o) * 60) * (x >= o) for o in (0, .008, .016)) * 0.5 + np.exp(-x * 18) * 0.5
    return nz * e * g

def hat(g=1.0, open_=False):
    n = int((0.18 if open_ else 0.05) * SR); x = np.arange(n) / SR
    return bandnoise(n, 7000, 16000) * np.exp(-x * (25 if open_ else 110)) * g

def pluck(freq, g=1.0, d=0.35):
    n = int(d * SR); x = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * x) + 0.35 * np.sin(2 * np.pi * freq * 2 * x) * np.exp(-x * 20) + 0.15 * np.sin(2 * np.pi * freq * 3 * x) * np.exp(-x * 35)
    return s * env(n, 0.002, d, 6) * g

def pop(freq=900, g=1.0):
    n = int(0.09 * SR); x = np.arange(n) / SR
    f = freq * (1 + 0.6 * np.exp(-x * 80))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 55) * g

def tick(g=1.0, freq=3200):
    n = int(0.03 * SR); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * x) * 0.6 + bandnoise(n, 3000, 9000) * 0.4) * np.exp(-x * 220) * g

def thock(freq=180, g=1.0):
    n = int(0.25 * SR); x = np.arange(n) / SR
    f = freq * (1 + 1.5 * np.exp(-x * 60))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 16)
    return (body + bandnoise(n, 2000, 8000) * np.exp(-x * 150) * 0.5) * g

def whoosh(d=0.7, g=1.0, rise=True):
    n = int(d * SR); x = np.arange(n) / SR
    nz = rng.standard_normal(n)
    k = x / d
    cut = 300 + 7000 * (k ** 2 if rise else (1 - k) ** 2)
    y = lowpass(nz, cut)
    e = (np.sin(np.pi * np.clip(k, 0, 1)) ** 2) if not rise else (k ** 3) * (1 - np.exp(-(1 - k) * 60))
    y = y / (np.abs(y).max() + 1e-9)
    return y * e * g

def swish(g=1.0):
    n = int(0.16 * SR); x = np.arange(n) / SR
    return bandnoise(n, 2500, 11000) * np.sin(np.pi * x / x[-1]) ** 2 * g

def bell(freq, g=1.0, d=2.5):
    n = int(d * SR); x = np.arange(n) / SR
    parts = [(1, 1, 2.2), (2.76, .45, 4), (5.4, .2, 7), (8.93, .1, 10)]
    s = sum(a * np.sin(2 * np.pi * freq * r * x) * np.exp(-x * dec) for r, a, dec in parts)
    return s * np.minimum(1, x / 0.003) * g

def pad(freqs, d, g=1.0, a=0.6, rel=0.8):
    n = int(d * SR); x = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            s += sum(np.sin(2 * np.pi * ff * h * x + rng.uniform(0, 6)) / h ** 1.6 for h in (1, 2, 3, 4))
    e = np.minimum(1, x / a) * np.minimum(1, (d - x) / rel).clip(0)
    s = lowpass(s, 1400)
    return s / (np.abs(s).max() + 1e-9) * e * g

def sub(freq, d, g=1.0):
    n = int(d * SR); x = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * x) + 0.2 * np.sin(2 * np.pi * freq * 2 * x)
    e = np.minimum(1, x / 0.01) * np.exp(-x * 1.2) * np.minimum(1, (d - x) / 0.05).clip(0)
    return s * e * g

hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ── HOOK (0 → 3.5) ───────────────────────────────────────────
for i, at in enumerate([.08, .50, .92, 1.34]):
    add(thock(140 + i * 25, .9), at, pan=(-.3 + i * .2))
    add(tick(.35), at + .12, pan=.2)
add(pop(1300, .5), 1.25); add(pop(1000, .45), 1.33)              # "1 missed" chip
for i in range(4): add(swish(.55), 1.95 + i * .09, pan=-.4 + i * .27)  # strike-throughs
add(whoosh(1.0, .9, rise=True), 2.35)                             # collapse riser
add(sine(np.linspace(180, 900, int(.95 * SR)), .95) * np.linspace(0, 1, int(.95 * SR)) ** 2 * .18, 2.35)
add(kick(1.25), 3.3); add(sub(hz(33), 1.6, .9), 3.3)                 # the dot lands
add(bell(hz(81), .25, 2.0), 3.3, pan=.25)
for i, w in enumerate("So I built a loop.".split()): add(tick(.22, 2600 + i * 200), 3.0 + i * .07)

# ── MUSIC BED (3.5 → 24.0) ──────────────────────────────────
BPM = 120; beat = 60 / BPM
prog = [  # (root midi for sub, chord midis) per bar (2s)
    (45, [57, 60, 64, 67]),   # Am7
    (41, [53, 57, 60, 64]),   # Fmaj7
    (48, [55, 60, 64, 71]),   # Cmaj7
    (43, [55, 59, 62, 69]),   # G6/9-ish
]
start, end = 3.5, 24.0
bar = 0
t0 = start
while t0 < end - 0.01:
    root, chord = prog[bar % 4]
    d = min(2.0, end - t0)
    add(pad([hz(m) for m in chord], d + .6, .16), t0, pan=0)
    add(sub(hz(root - 12 + 12), d, .42), t0)
    for b in range(4):
        tb = t0 + b * beat
        if tb >= end: break
        add(kick(.85), tb)
        if b % 2 == 1: add(clap(.32), tb, pan=.05)
        add(hat(.16), tb + beat / 2, pan=.35)
        if b == 3: add(hat(.12, True), tb + beat * .75, pan=-.3)
    # sparse plucked arpeggio from bar 2
    if bar >= 1:
        arp = [chord[0] + 12, chord[2] + 12, chord[1] + 12, chord[3] + 12]
        for k, m in enumerate(arp):
            add(pluck(hz(m), .11), t0 + k * beat + beat * .5, pan=(-.4 if k % 2 else .4))
    t0 += 2.0; bar += 1

# ── TRANSITIONS ─────────────────────────────────────────────
for at, d in [(3.55, .55), (6.6, .75), (10.55, .8), (14.35, .65), (17.3, .6), (20.8, .7)]:
    add(whoosh(d, .55, rise=True), at)
    add(whoosh(.5, .35, rise=False), at + d, pan=.2)

# ── SCENE DETAILS ───────────────────────────────────────────
for i in range(4): add(pop(820 + i * 90, .42), 4.4 + i * .1, pan=(-.3 if i % 2 else .3))     # idea cards
add(pop(600, .55), 6.33); add(tick(.3, 1800), 6.36)                                         # tap
penta = [72, 74, 76, 79, 81, 84]
for i in range(6): add(pluck(hz(penta[i]), .32, .5), 8.1 + i * .4, pan=-.2 + i * .08)       # stages
for i, at in enumerate([8.75, 9.15, 9.55, 9.95]): add(pop(1100 + i * 120, .4), at, pan=.3)  # platforms
add(whoosh(.9, .45), 10.75); add(pop(500, .6), 11.7); add(sub(hz(45), .8, .5), 11.72)      # pill → 13
for k in range(12): add(tick(.16, 2400 + (k % 6) * 300), 11.58 + k * .05, pan=-.5 + (k % 7) * .16)  # calendar wave
for i in range(4): add(pop(760 + i * 70, .38), 15.35 + i * .13, pan=.35)                    # reminders
add(bell(hz(88), .3, 1.6), 16.4, pan=-.1); add(bell(hz(95), .22, 1.6), 16.52, pan=.1)       # notification
cnt = np.concatenate([np.linspace(18.4, 19.0, 14), np.linspace(19.05, 19.55, 5)])
for k, at in enumerate(cnt): add(tick(.18, 3000 + k * 40), at, pan=-.2)                    # counter
for i in range(3): add(pop(900 + i * 100, .34), 19.2 + i * .16, pan=-.3)                    # work rows
add(swish(.5), 20.2)                                                                        # underline
add(whoosh(2.4, .35, rise=False), 21.4, pan=-.3); add(whoosh(2.4, .3, rise=False), 21.6, pan=.3)  # ring spin
add(whoosh(.75, .7, rise=True), 23.55)                                                       # collapse
add(sine(np.linspace(300, 1400, int(.6 * SR)), .6) * np.linspace(0, 1, int(.6 * SR)) ** 3 * .14, 23.75)

# ── REVEAL (24.4 →) ─────────────────────────────────────────
add(kick(1.1), 24.45); add(sub(hz(36), 3.5, .7), 24.45)
add(pad([hz(m) for m in (60, 64, 67, 71, 74)], 4.1, .3, a=.05, rel=1.8), 24.45)
add(bell(hz(84), .32, 3.0), 24.5, pan=-.15); add(bell(hz(91), .22, 3.0), 24.62, pan=.15)
for i, m in enumerate([72, 76, 79, 83]): add(pluck(hz(m + 12), .1, .8), 24.65 + i * .18, pan=-.4 + i * .27)  # logo draw shimmer
for i in range(6): add(tick(.15, 2800 + i * 150), 25.05 + i * .1)                           # wordmark
add(pop(1000, .5), 26.62); add(bell(hz(96), .16, 1.5), 26.65)                               # url

# ── master: simple stereo reverb, glue, fades ─────────────────
def reverb(x, secs=1.6, decay=3.2, mix=.18, seed=1):
    n = int(secs * SR); r = np.random.default_rng(seed)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * decay)
    ir = lowpass(ir, 5000); ir /= np.abs(ir).sum() ** .5 * 6
    m = len(x) + n - 1; F = 1 << (m - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[: len(x)]
    return x + y * mix
L = reverb(L, seed=1); R = reverb(R, seed=2)
mix = np.stack([L, R], 1)
mix /= np.abs(mix).max() + 1e-9
mix = np.tanh(mix * 1.6) / np.tanh(1.6)           # gentle saturation / glue
fade = np.ones(N); fl = int(1.2 * SR); fade[-fl:] = np.linspace(1, 0, fl) ** 1.5
mix *= fade[:, None] * 0.89
os.makedirs(os.path.join(os.path.dirname(__file__), 'out'), exist_ok=True)
path = os.path.join(os.path.dirname(__file__), 'out', 'soundtrack.wav')
with wave.open(path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', path)
