"""Stage 1: clean every take.

For each clip: start from the studio-cleaned take (enhance.py: dereverb +
speech enhancement), gate everything between words, match every take's tone
to the average voice of the whole recording, voice EQ/de-ess/compression,
loudness-match the takes, trim dead air at head and tail,
and shorten long pauses inside the take. Writes cache/clean/<name>.wav and
cache/clean/<name>.json (word timings remapped onto the cleaned audio).
"""
import json, os, subprocess
import numpy as np
import soundfile as sf
import noisereduce as nr
import pyloudnorm as pyln
from scipy.signal import fftconvolve, firwin2

HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.environ.get("FFMPEG") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
WAV = os.path.join(HERE, "cache", "wav")
ENH = os.path.join(HERE, "cache", "enh")
OUT = os.path.join(HERE, "cache", "clean")
os.makedirs(OUT, exist_ok=True)
SR = 48000

# voice chain after denoise (ffmpeg): low cut, mud dip, presence, de-ess, gentle compression
CHAIN = ("highpass=f=75:poles=2,"
         "equalizer=f=130:t=q:w=0.9:g=1.5,"
         "equalizer=f=300:t=q:w=1.2:g=-2,"
         "equalizer=f=3600:t=q:w=1.0:g=2.5,"
         "equalizer=f=11000:t=h:w=0.7:g=1.5,"
         "deesser=i=0.35:m=0.5:f=0.5,"
         "acompressor=threshold=-24dB:ratio=3.5:attack=5:release=80:makeup=2.5,"
         "acompressor=threshold=-12dB:ratio=8:attack=1:release=40")

MAX_GAP = 0.34       # longest pause kept anywhere inside a take
HEAD, TAIL = 0.10, 0.22


def frame_db(x, hop):
    n = len(x) // hop
    return 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)


def ffchain(x):
    p = subprocess.run([FF, "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", CHAIN, "-f", "f32le", "-"], input=x.astype(np.float32).tobytes(),
                       capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()


FREQS = np.fft.rfftfreq(8192, 1 / SR)
METER = pyln.Meter(SR)
TARGET_LUFS = -20.0


def load(name):
    p = os.path.join(ENH, name + ".wav")
    x, sr = sf.read(p if os.path.exists(p) else os.path.join(WAV, name + ".wav"), dtype="float32")
    assert sr == SR
    return x


def speech_mask(n, words, pad_s=0.10, pad_e=0.16):
    m = np.zeros(n, np.float32)
    for w in words:
        m[max(0, int((w["s"] - pad_s) * SR)):int((w["e"] + pad_e) * SR)] = 1
    return m


def ltas(x, words):
    """Long-term average spectrum of the speech parts, smoothed to 1/3 octave, in dB."""
    m = speech_mask(len(x), words) > 0
    s = x[m]
    hop = 4096
    frames = [s[i:i + 8192] * np.hanning(8192) for i in range(0, len(s) - 8192, hop)]
    p = np.mean([np.abs(np.fft.rfft(f)) ** 2 for f in frames], axis=0)
    db = 10 * np.log10(p + 1e-12)
    out = np.empty_like(db)
    for i, f in enumerate(FREQS):
        lo, hi = f / 2 ** (1 / 6), f * 2 ** (1 / 6)
        sel = (FREQS >= lo) & (FREQS <= max(hi, lo + 6))
        out[i] = db[sel].mean()
    return out


def gate(y, words):
    """Word-aware gate: everything outside the words drops by 30 dB, with 25 ms ramps,
    so no singing, hum or room tone sits in the pauses."""
    m = speech_mask(len(y), words)
    k = int(0.025 * SR)
    m = np.convolve(m, np.ones(k) / k, mode="same")
    floor = 10 ** (-30 / 20)
    return y * (floor + (1 - floor) * m)


def tone_match(y, words, target):
    corr = target - ltas(y, words)
    band = (FREQS > 90) & (FREQS < 12000)
    corr -= np.average(corr[band], weights=1 / (FREQS[band] + 50))  # level-neutral
    corr = np.clip(np.where(band, corr, 0), -7, 7)
    corr = np.convolve(corr, np.ones(9) / 9, mode="same")
    fir = firwin2(2047, FREQS / (SR / 2), 10 ** (corr / 20))
    return fftconvolve(y, fir, mode="same").astype(np.float32)


def clean(name, words, target):
    x = load(name)
    sr = SR
    y = gate(x, words)
    y = tone_match(y, words, target)
    y = ffchain(y)
    y = y[:len(x)]
    # loudness-match takes on their speech parts
    sp = y[speech_mask(len(y), words) > 0]
    if len(sp) > SR:
        y = y * 10 ** ((TARGET_LUFS - METER.integrated_loudness(sp.astype(np.float64))) / 20)

    # speech activity on the cleaned audio, 10 ms frames
    hop = sr // 100
    db = frame_db(y, hop)
    floor = np.percentile(db, 8)
    active = db > max(floor + 10, np.percentile(db, 95) - 26)

    # word end times from whisper run early; extend each to where energy really drops
    def settle(t, direction):
        i = int(t * 100)
        i = min(max(i, 0), len(active) - 1)
        while 0 < i < len(active) - 1 and active[i]:
            i += direction
        return i / 100

    start = max(0.0, settle(words[0]["s"], -1) - HEAD)
    end = min(len(y) / sr, settle(words[-1]["e"], +1) + TAIL)

    # pauses: runs of non-speech frames (from energy, not word timings) longer than MAX_GAP get
    # shortened; the middle of the pause is removed so breaths at the edges stay natural
    act = active.copy()
    # close tiny holes inside words (stops, plosives)
    i = 0
    while i < len(act):
        if not act[i]:
            j = i
            while j < len(act) and not act[j]:
                j += 1
            if j - i < 6:
                act[i:j] = True
            i = j
        else:
            i += 1
    cuts = []
    i = int(start * 100)
    stop = int(end * 100)
    while i < stop:
        if not act[i]:
            j = i
            while j < stop and not act[j]:
                j += 1
            gap = (j - i) / 100
            if gap > MAX_GAP + 0.04 and i > int(start * 100) + 5 and j < stop:
                excess = gap - MAX_GAP
                mid = (i + j) / 200
                cuts.append((mid - excess / 2, mid + excess / 2))
            i = j
        else:
            i += 1

    if name.endswith("_cam"):
        cuts = []          # face cam: picture must stay in sync, so only trim head and tail

    # assemble with 12 ms crossfades at each cut
    xf = int(0.012 * sr)
    pieces, t = [], start
    for c0, c1 in cuts:
        if c0 <= t or c1 >= end:
            continue
        pieces.append((t, c0))
        t = c1
    pieces.append((t, end))
    out = np.zeros(0, np.float32)
    timemap = []  # (orig_t, new_t) anchors
    for i, (a, b) in enumerate(pieces):
        seg = y[int(a * sr):int(b * sr)].copy()
        if i and len(out) > xf and len(seg) > xf:
            ramp = np.linspace(0, 1, xf, dtype=np.float32)
            seg[:xf] = seg[:xf] * ramp + out[-xf:] * (1 - ramp)
            out = out[:-xf]
        timemap.append((a, len(out) / sr))
        out = np.concatenate([out, seg])
        timemap.append((b, len(out) / sr))
    # fade edges
    f = int(0.02 * sr)
    out[:f] *= np.linspace(0, 1, f)
    out[-f:] *= np.linspace(1, 0, f)

    ta = np.array(timemap)

    def remap(t):
        return float(np.interp(t, ta[:, 0], ta[:, 1]))

    new_words = [dict(w=w["w"], s=round(remap(w["s"]), 3), e=round(remap(w["e"]), 3)) for w in words]
    sf.write(os.path.join(OUT, name + ".wav"), out, sr, subtype="FLOAT")
    json.dump(dict(dur=len(out) / sr, words=new_words, orig=[start, end]),
              open(os.path.join(OUT, name + ".json"), "w"))
    return len(out) / sr, (end - start)


if __name__ == "__main__":
    t = json.load(open(os.path.join(HERE, "cache", "transcripts.json")))
    tot = 0
    names = [n for n in t if n not in ("Intro_V2", "Outro")]   # unused alternates
    target = np.mean([ltas(load(n), t[n]) for n in names], axis=0)
    for name in names:
        words = t[name]
        d, raw = clean(name, words, target)
        tot += d
        print(f"{name:12s} {raw:6.2f}s -> {d:6.2f}s")
    print(f"total {tot:.1f}s")
