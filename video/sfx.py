"""Stage 5b: sound design for the Remotion cut.

Finds the picture's cuts (ffmpeg scene detection on cache/picture_v2.mp4) and
places a synthesised whoosh on each one, plus a low hit under every chapter
card and the title. Everything is generated here, so there is nothing to licence.
Writes cache/sfx.wav (stereo, the length of the voice master); mix.py adds it in.
"""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.environ.get("FFMPEG") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
SR = 48000
rng = np.random.default_rng(7)
C = os.path.join(HERE, "cache")


def cuts(path, thr=0.22):
    cache = os.path.join(C, "cuts.json")
    if os.path.exists(cache) and os.path.getmtime(cache) > os.path.getmtime(path):
        return json.load(open(cache))
    r = subprocess.run([FF, "-hide_banner", "-i", path, "-vf", f"scale=480:-2,select='gt(scene,{thr})',showinfo", "-an", "-f", "null", "-"],
                       capture_output=True, text=True)
    ts = [float(m) for m in re.findall(r"pts_time:([\d.]+)", r.stderr)]
    json.dump(ts, open(cache, "w"))
    return ts


def whoosh(dur=0.7, f0=250, f1=2600, peak=0.62):
    """band-passed noise whose centre sweeps up into the cut and back down, panned L->R"""
    n = int(dur * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    hop = 256
    pk = int(peak * n)
    for i in range(0, n, hop):
        u = i / pk if i < pk else 1 - (i - pk) / (n - pk)
        fc = f0 * (f1 / f0) ** max(0.0, min(1.0, u))
        sos = butter(2, [fc / 1.6, min(fc * 1.6, SR / 2 - 100)], "band", fs=SR, output="sos")
        seg = x[max(0, i - 2048):i + hop]
        out[i:i + hop] = sosfilt(sos, seg)[-len(out[i:i + hop]):]
    env = np.where(np.arange(n) < pk, (np.arange(n) / pk) ** 2.2, np.exp(-(np.arange(n) - pk) / (0.09 * SR)))
    out *= env
    pan = np.linspace(0.25, 0.75, n)
    st = np.stack([out * np.cos(pan * np.pi / 2), out * np.sin(pan * np.pi / 2)], 1)
    return st / (np.abs(st).max() + 1e-9), pk


def hit(dur=1.6):
    """soft cinematic low hit: pitched-down sine thump + short noise transient + tail"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 38 + 45 * np.exp(-t / 0.05)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45)
    tr = sosfilt(butter(2, [800, 5000], "band", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.012) * 0.5
    tail = sosfilt(butter(2, 400, "low", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.5) * 0.25
    m = body + tr + tail
    st = np.stack([m, m], 1)
    return st / (np.abs(st).max() + 1e-9)


def main():
    pic = os.path.join(C, sys.argv[1] if len(sys.argv) > 1 else "picture_v2.mp4")
    T = json.load(open(os.path.join(C, "timeline.json")))
    vo, _ = sf.read(os.path.join(C, "vo_master.wav"), dtype="float32")
    N = len(vo)
    ref = float(np.percentile(np.abs(vo), 99.9))   # voice peak level; SFX sit well under it
    out = np.zeros((N, 2))
    ts = cuts(pic)
    keep, last = [], -9.0
    for c in ts:
        if c - last >= 1.2 and 1.0 < c < T["total"] - 4.5:
            keep.append(c)
            last = c
        w, pk = whoosh()
    for i, c in enumerate(keep):
        s = int(c * SR) - pk
        if s < 0 or s + len(w) > N:
            continue
        g = ref * 0.20 * (0.8 + 0.4 * rng.random())   # about -14 dB under voice peaks
        out[s:s + len(w)] += w * g
    # hits on chapter / title reveals: first segment of each scene
    starts = []
    seen = set()
    for sgm in T["segments"]:
        sc = re.match(r"(SCENE_\d+|Outro|Intro)", sgm["name"])
        k = sc.group(1) if sc else sgm["name"]
        if k not in seen and k not in ("Intro", "Outro"):
            seen.add(k)
            starts.append(sgm["start"])
    h = hit()
    for s0 in starts:
        s = int(s0 * SR)
        if s + len(h) <= N:
            out[s:s + len(h)] += h * ref * 0.35            # about -9 dB, mostly sub-bass
    sf.write(os.path.join(C, "sfx.wav"), out.astype(np.float32), SR, subtype="FLOAT")
    print(f"{len(keep)} whooshes, {len(starts)} hits -> cache/sfx.wav")


if __name__ == "__main__":
    main()
