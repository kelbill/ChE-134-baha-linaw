"""Stage 1: clean every take.

For each clip: spectral noise reduction using that clip's own pauses as the
noise profile, voice EQ/de-ess/compression, trim dead air at head and tail,
and shorten long pauses inside the take. Writes cache/clean/<name>.wav and
cache/clean/<name>.json (word timings remapped onto the cleaned audio).
"""
import json, os, subprocess
import numpy as np
import soundfile as sf
import noisereduce as nr

HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.environ.get("FFMPEG") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
WAV = os.path.join(HERE, "cache", "wav")
OUT = os.path.join(HERE, "cache", "clean")
os.makedirs(OUT, exist_ok=True)
SR = 48000

# voice chain after denoise (ffmpeg): low cut, mud dip, presence, de-ess, gentle compression
CHAIN = ("highpass=f=80:poles=2,"
         "equalizer=f=250:t=q:w=1.2:g=-2,"
         "equalizer=f=3600:t=q:w=1.0:g=2.5,"
         "equalizer=f=11000:t=h:w=0.7:g=1.5,"
         "deesser=i=0.35:m=0.5:f=0.5,"
         "acompressor=threshold=-22dB:ratio=3:attack=6:release=90:makeup=2")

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


def clean(name, words):
    x, sr = sf.read(os.path.join(WAV, name + ".wav"), dtype="float32")
    assert sr == SR
    # noise profile = everything at least 0.2 s away from a word
    mask = np.ones(len(x), bool)
    for w in words:
        mask[max(0, int((w["s"] - 0.2) * sr)):int((w["e"] + 0.2) * sr)] = False
    noise = x[mask] if mask.sum() > sr * 0.4 else x[:int(0.4 * sr)]
    y = nr.reduce_noise(y=x, sr=sr, y_noise=noise, stationary=True, prop_decrease=0.92,
                        n_fft=2048, freq_mask_smooth_hz=400, time_mask_smooth_ms=40)
    y = ffchain(y)
    y = y[:len(x)]

    # speech activity on the cleaned audio, 10 ms frames
    hop = sr // 100
    db = frame_db(y, hop)
    floor = np.percentile(db, 8)
    active = db > floor + 10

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
    for name, words in t.items():
        if name in ("Intro_V2", "Outro"):      # unused alternates: face cam audio is in sync
            continue
        d, raw = clean(name, words)
        tot += d
        print(f"{name:12s} {raw:6.2f}s -> {d:6.2f}s")
    print(f"total {tot:.1f}s")
