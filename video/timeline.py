"""Stage 2: build the voice master and the timeline.

- drops whole sentences that the slides already show (to meet the 5:00 limit)
- fixes "zero point two" -> "zero point three" in 8C with a "three" from 7A
- time-stretches the voiceover takes (pitch and formants preserved) by the
  smallest factor that lands the cut at TARGET seconds
- writes cache/vo_master.wav and cache/timeline.json (segments + word times)
"""
import json, os, re, subprocess
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.environ.get("FFMPEG") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
CL = os.path.join(HERE, "cache", "clean")
SR = 48000
TARGET = 296.0          # seconds, total runtime; brief allows 3:00-5:00
TITLE_HOLD = 0.0        # title plate rides under the intro audio
END_CARD = 4.0          # references plate after the outro
GAP_TAKE = 0.16         # between takes inside a scene
GAP_SCENE = 0.45        # between scenes

# (scene, clip). Face cam clips keep real time for lip sync.
ORDER = [
    (1, "Intro_cam"),
    (2, "SCENE_2_V2"),
    (3, "SCENE_3_V2"),
    (4, "SCENE_4A"), (4, "SCENE_4B"), (4, "SCENE_4C"), (4, "SCENE_4D"),
    (5, "SCENE_5A"), (5, "SCENE_5B"), (5, "SCENE_5C"), (5, "SCENE_5D"), (5, "SCENE_5E"),
    (6, "SCENE_6A"), (6, "SCENE_6B"), (6, "SCENE_6C"),
    (7, "SCENE_7A"), (7, "SCENE_7B"), (7, "SCENE_7C"), (7, "SCENE_7D"),
    (8, "SCENE_8A"), (8, "SCENE_8B"), (8, "SCENE_8C"),
    (9, "Outro_cam"),
]
CAM = {"Intro_cam", "Outro_cam"}

# Sentences cut for time; each is already on screen in a plate.
#   clip: [(first words, last word), ...]   matched on normalised text
DROPS = {
    "SCENE_2_V2": [("just next", "visayas"), ("when floods hit", "drink it")],
    "SCENE_3_V2": [("walang", "landfill")],
    "SCENE_8A": [("the station runs", "comes")],
}
# Takes cut for time: SCENE_4E (plate 5 table), SCENE_5F (plate 6 row 9),
# SCENE_5G (plate 6 decision note), SCENE_8D (plate 10 table, last row).


def norm(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower()).strip()


def find_span(words, first, last):
    toks = [norm(w["w"]) for w in words]
    f = first.split()
    for i in range(len(toks)):
        if toks[i:i + len(f)] == f or (len(f) == 1 and toks[i].startswith(f[0])):
            for j in range(i, len(toks)):
                if toks[j].startswith(last.split()[-1]):
                    return i, j
    raise ValueError(f"span not found: {first} .. {last}")


def frame_db(x, hop):
    n = len(x) // hop
    return 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)


def quiet_point(y, t0, t1):
    """quietest 10 ms frame between t0 and t1 (seconds)"""
    t0, t1 = max(0.0, t0), min(len(y) / SR, t1)
    a, b = int(t0 * SR), int(t1 * SR)
    if b - a < 960:
        return t0
    db = frame_db(y[a:b], 480)
    return t0 + (int(np.argmin(db)) * 480 + 240) / SR


def splice(y, words, cuts):
    """remove [t0,t1) ranges with short crossfades; remap word times"""
    xf = int(0.015 * SR)
    keep, t = [], 0.0
    for t0, t1 in sorted(cuts):
        keep.append((t, t0))
        t = t1
    keep.append((t, len(y) / SR))
    out = np.zeros(0, np.float32)
    anchors = []
    for i, (a, b) in enumerate(keep):
        seg = y[int(a * SR):int(b * SR)].copy()
        if i and len(out) > xf and len(seg) > xf:
            r = np.linspace(0, 1, xf, dtype=np.float32)
            seg[:xf] = seg[:xf] * r + out[-xf:] * (1 - r)
            out = out[:-xf]
        anchors.append((a, len(out) / SR))
        out = np.concatenate([out, seg])
        anchors.append((b, len(out) / SR))
    A = np.array(anchors)
    nw = []
    for w in words:
        if any(t0 <= (w["s"] + w["e"]) / 2 < t1 for t0, t1 in cuts):
            continue
        nw.append(dict(w=w["w"], s=float(np.interp(w["s"], A[:, 0], A[:, 1])),
                       e=float(np.interp(w["e"], A[:, 0], A[:, 1]))))
    return out, nw


def load(name):
    y, _ = sf.read(os.path.join(CL, name + ".wav"), dtype="float32")
    j = json.load(open(os.path.join(CL, name + ".json")))
    return y, j["words"]


def fix_chlorine(y, words):
    """8C says 'zero point two'; the standard (and the slide) is 0.3. Swap in 'three' from 7A."""
    y7, w7 = load("SCENE_7A")
    i = [k for k, w in enumerate(w7) if norm(w["w"]) == "three"][0]
    # 'three' sits between the 'are' and 'variables' onsets; trim to its energy
    t0, t1 = w7[i]["s"] - 0.01, w7[i]["s"] + 0.115
    three = y7[int(t0 * SR):int(t1 * SR)].copy()
    k = [n for n, w in enumerate(words) if norm(w["w"]) in ("2", "two") or w["w"].strip() == ".2"][0]
    # the 'two' starts after the /t/ closure of 'point' and ends at the dip before 'to'
    c0 = quiet_point(y, words[k]["s"] + 0.25, words[k]["s"] + 0.36)
    c1 = quiet_point(y, words[k]["e"] + 0.02, words[k]["e"] + 0.11)
    # match loudness of the inserted word to the word it replaces
    rms = lambda v: np.sqrt((v ** 2).mean()) + 1e-9
    three *= rms(y[int(c0 * SR):int(c1 * SR)]) / rms(three)
    f = int(0.008 * SR)
    three[:f] *= np.linspace(0, 1, f)
    three[-f:] *= np.linspace(1, 0, f)
    new = np.concatenate([y[:int(c0 * SR)], three, y[int(c1 * SR):]])
    shift = len(three) / SR - (c1 - c0)
    nw = []
    for n, w in enumerate(words):
        w = dict(w)
        if n == k:
            w["w"] = ".3"
        elif w["s"] >= c1:
            w["s"] += shift
            w["e"] += shift
        nw.append(w)
    return new, nw


def stretch(y, tempo):
    p = subprocess.run([FF, "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", f"rubberband=tempo={tempo:.4f}:formant=preserved:pitchq=quality:window=standard",
                        "-f", "f32le", "-"], input=y.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()


def main():
    takes = []
    for scene, name in ORDER:
        y, words = load(name)
        if name in DROPS:
            cuts = []
            for a, b in DROPS[name]:
                i, j = find_span(words, a, b)
                prv = words[i - 1]["e"] if i else 0.0
                t0 = quiet_point(y, min(prv, words[i]["s"] - 0.05) - 0.02, words[i]["s"] + 0.02)
                nxt = words[j + 1]["s"] if j + 1 < len(words) else len(y) / SR
                t1 = quiet_point(y, words[j]["e"], nxt + 0.03)
                cuts.append((t0, t1))
            y, words = splice(y, words, cuts)
        if name == "SCENE_8C":
            y, words = fix_chlorine(y, words)
        takes.append(dict(scene=scene, name=name, y=y, words=words))

    cam = sum(len(t["y"]) for t in takes if t["name"] in CAM) / SR
    vo = sum(len(t["y"]) for t in takes if t["name"] not in CAM) / SR
    gaps = sum(GAP_SCENE if a["scene"] != b["scene"] else GAP_TAKE for a, b in zip(takes, takes[1:]))
    tempo = vo / (TARGET - cam - gaps - END_CARD - TITLE_HOLD)
    tempo = max(1.0, round(tempo, 3))
    print(f"cam {cam:.1f}s  vo {vo:.1f}s  gaps {gaps:.1f}s  -> tempo {tempo}")
    if tempo > 1.15:
        print("WARNING: tempo above 1.15 will sound rushed; cut more instead")

    master, segs, t = [], [], 0.0
    for n, tk in enumerate(takes):
        y, words = tk["y"], tk["words"]
        k = 1.0
        if tk["name"] not in CAM:
            y = stretch(y, tempo)
            k = 1 / tempo
        if n:
            g = GAP_SCENE if takes[n - 1]["scene"] != tk["scene"] else GAP_TAKE
            master.append(np.zeros(int(g * SR), np.float32))
            t += g
        segs.append(dict(scene=tk["scene"], name=tk["name"], start=round(t, 3), dur=round(len(y) / SR, 3),
                         words=[dict(w=w["w"], s=round(t + w["s"] * k, 3), e=round(t + w["e"] * k, 3)) for w in words]))
        master.append(y)
        t += len(y) / SR
    master.append(np.zeros(int(END_CARD * SR), np.float32))
    total = t + END_CARD
    sf.write(os.path.join(HERE, "cache", "vo_master.wav"), np.concatenate(master), SR, subtype="FLOAT")
    json.dump(dict(total=round(total, 3), tempo=tempo, end_card=END_CARD, segments=segs),
              open(os.path.join(HERE, "cache", "timeline.json"), "w"), indent=1)
    print(f"total runtime {total:.1f}s = {int(total // 60)}:{total % 60:04.1f}")


if __name__ == "__main__":
    main()
