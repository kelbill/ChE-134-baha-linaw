"""Stage 4: compose the picture.

Every shot is tied to a word in the narration (timeline.json), so the camera
moves to the part of a plate the voice is talking about. Sources: 4K plates,
CAD stills, CAD frame sequences and the graded face cam. Shots dissolve into
each other; label chips use the plates' own type and colours.

  python compose.py                 render cache/picture.mp4 (no audio)
  python compose.py --stills 12 95  write preview frames at those seconds
"""
import json, os, re, subprocess, sys, glob, math
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FF = os.environ.get("FFMPEG") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
CACHE = os.path.join(HERE, "cache")
PLATES = os.path.join(CACHE, "plates4k")
CAD = os.path.join(ROOT, "visuals", "cad")
FONTS = os.path.join(ROOT, "assets", "fonts", "ttf")
W, H, FPS = 1920, 1080, 24
XF = 0.42          # dissolve length
LEAD = 0.22        # a shot lands just before the word it illustrates

PAPER = (242, 243, 239)
INK = (22, 25, 27)
INK2 = (69, 77, 82)
CYAN = (11, 127, 184)

T = json.load(open(os.path.join(CACHE, "timeline.json")))
SEG = {s["name"]: s for s in T["segments"]}
TOTAL = T["total"]


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def at(clip, word=None, nth=0):
    """global time a shot starts: just before `word` in `clip` (or the clip start)"""
    s = SEG[clip]
    if word is None:
        return s["start"]
    ws, ph = s["words"], [norm(x) for x in word.split()]
    toks = [norm(w["w"]) for w in ws]
    hits = [i for i in range(len(toks)) if toks[i:i + len(ph)] == ph]
    if len(hits) <= nth:
        raise ValueError(f"anchor not found: {clip} {word!r} #{nth}")
    return max(0.0, ws[hits[nth]]["s"] - LEAD)


def plate(n):
    return ("img", os.path.join(PLATES, sorted(os.listdir(PLATES))[n - 1]))


def cad(name):
    return ("img", glob.glob(os.path.join(CAD, f"scene_{name}*.png"))[0])


FULL = (960, 540, 1920)

# (start time, source, box at start, box at end, label)
#   box = (centre x, centre y, width) in 1920x1080 plate units; height follows 16:9
SHOTS = [
    (0.0, ("cam", "Intro_cam"), (960, 540, 1920), (960, 520, 1820), None),
    (at("Intro_cam", "this"), plate(1), FULL, (1000, 530, 1760), None),

    (at("SCENE_2_V2"), plate(2), FULL, (900, 520, 1720), None),
    (at("SCENE_2_V2", "about"), plate(2), (1370, 480, 1100), (1380, 490, 1060), None),
    (at("SCENE_2_V2", "and those"), plate(2), (660, 470, 1200), (640, 475, 1160), None),
    (at("SCENE_2_V2", "doh"), plate(2), (580, 520, 1040), (560, 530, 1000), None),
    (at("SCENE_2_V2", "so"), plate(2), (740, 790, 1380), (730, 790, 1320), None),

    (at("SCENE_3_V2"), ("seq", "orbit", 0, 1.0), FULL, (960, 560, 1800), "Fig. 1   Baha-Linaw station, 3D model"),
    (at("SCENE_3_V2", "first"), plate(3), (390, 520, 960), (420, 530, 900), None),
    (at("SCENE_3_V2", "the water passes"), plate(3), (640, 600, 980), (660, 610, 920), None),
    (at("SCENE_3_V2", "next"), cad("4_4"), FULL, (900, 560, 1640), "Fig. 2   Upflow settlers: two IBC totes"),
    (at("SCENE_3_V2", "the clear"), plate(3), (1300, 640, 1060), (1290, 650, 1000), None),
    (at("SCENE_3_V2", "whole"), ("seq", "flood", 0, 0.85), FULL, (960, 560, 1780), "Fig. 3   Assumed design flood, +1.0 m"),

    (at("SCENE_4A"), plate(4), (470, 450, 960), (440, 440, 880), None),
    (at("SCENE_4B"), plate(4), (1290, 560, 1040), (1290, 590, 980), None),
    (at("SCENE_4C"), plate(4), (1290, 640, 1040), (1300, 700, 1000), None),
    (at("SCENE_4D"), plate(5), (960, 560, 1760), (880, 560, 1500), None),

    (at("SCENE_5A"), plate(6), FULL, (760, 420, 1380), None),
    (at("SCENE_5B"), plate(6), (740, 460, 1400), (740, 480, 1340), None),
    (at("SCENE_5C"), plate(6), (740, 600, 1400), (740, 610, 1340), None),
    (at("SCENE_5D"), plate(6), (740, 730, 1400), (740, 740, 1340), None),
    (at("SCENE_5E"), plate(6), (840, 700, 1700), (810, 700, 1620), None),

    (at("SCENE_6A"), plate(7), FULL, (760, 470, 1360), None),
    (at("SCENE_6A", "and we produce"), plate(7), (760, 760, 1360), (760, 780, 1300), None),
    (at("SCENE_6B"), plate(8), (760, 440, 1380), (760, 450, 1320), None),
    (at("SCENE_6C"), plate(8), (760, 760, 1380), (760, 770, 1320), None),

    (at("SCENE_7A"), plate(9), FULL, (900, 480, 1620), None),
    (at("SCENE_7B"), plate(9), (870, 600, 1640), (850, 630, 1580), None),
    (at("SCENE_7C"), plate(9), (800, 880, 1520), (780, 890, 1460), None),

    (at("SCENE_8A"), plate(10), (760, 430, 1560), (740, 440, 1480), None),
    (at("SCENE_8B"), cad("2_2"), FULL, (980, 570, 1620), "Fig. 4   Built from IBC totes, hollow blocks, sand and PVC"),
    (at("SCENE_8C"), plate(10), (920, 780, 1760), (900, 785, 1660), None),

    (at("Outro_cam"), ("cam", "Outro_cam"), (960, 520, 1820), (960, 540, 1920), None),
    (SEG["Outro_cam"]["start"] + SEG["Outro_cam"]["dur"] + 0.05, plate(11), FULL, (960, 560, 1860), None),
]

# timed overlays: (t0, t1, kind, text...)
OVERLAYS = [
    (at("Intro_cam", "in") + 0.1, at("Intro_cam", "after") + 0.1, "source", "Panay News, 2021", "Flood hits 54 Miag-ao barangays"),
    (at("Intro_cam", "my"), at("Intro_cam", "this") + 0.05, "name", "Michael R. Vale", "ChE 134 Particle Technology  \u00b7  UP Visayas"),
    (at("Outro_cam", "jar") - 0.2, at("Outro_cam", "salamat"), "source", "Next step", "Jar test, then a one-tote pilot with real floodwater"),
]


# ---- helpers ---------------------------------------------------------------
def ease(x):
    x = min(max(x, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * x)


def clamp_box(cx, cy, w):
    w = min(w, W)
    h = w * H / W
    cx = min(max(cx, w / 2), W - w / 2)
    cy = min(max(cy, h / 2), H - h / 2)
    return cx, cy, w


class ImgSource:
    cache = {}

    @classmethod
    def mips(cls, path):
        if path not in cls.cache:
            im = cv2.imread(path, cv2.IMREAD_COLOR)
            levels = [im]
            while levels[-1].shape[1] > W * 1.05:
                nxt = levels[-1].shape[1] * 2 // 3
                levels.append(cv2.resize(levels[-1], (nxt, nxt * 9 // 16), interpolation=cv2.INTER_AREA))
            cls.cache[path] = levels
        return cls.cache[path]


def warp(img, box):
    cx, cy, w = clamp_box(*box)
    s = img.shape[1] / W
    k = W / (w * s)
    x0, y0 = (cx - w / 2) * s, (cy - w * H / W / 2) * s
    M = np.float32([[k, 0, -x0 * k], [0, k, -y0 * k]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def render_img(path, box):
    levels = ImgSource.mips(path)
    w = clamp_box(*box)[2]
    # smallest level that still has >= 1 source pixel per output pixel
    best = levels[0]
    for lv in levels:
        if lv.shape[1] * w / W >= W * 0.98:
            best = lv
    return warp(best, box)


SEQ = {}


def render_seq(name, start, speed, tl, box):
    if name not in SEQ:
        SEQ[name] = sorted(glob.glob(os.path.join(CAD, name, "*.png")))
    fr = SEQ[name]
    i = min(int(start + tl * FPS * speed), len(fr) - 1)
    return warp(cv2.imread(fr[i]), box)


class Cam:
    caps = {}

    @classmethod
    def frame(cls, name, tau):
        idx = max(0, int(round(tau * FPS)))
        c = cls.caps.get(name)
        if c is None or c["next"] != idx:
            if c is None:
                cap = cv2.VideoCapture(os.path.join(CACHE, "cam", name + ".mp4"))
                c = cls.caps[name] = dict(cap=cap, next=0, last=None)
            if c["next"] != idx:
                c["cap"].set(cv2.CAP_PROP_POS_FRAMES, idx)
                c["next"] = idx
        ok, f = c["cap"].read()
        if ok:
            c["last"] = f
            c["next"] = idx + 1
        return c["last"]


def render_shot(shot, t, t_end):
    t0, src, b0, b1, _ = shot
    u = ease((t - t0) / max(0.01, t_end - t0))
    box = tuple(a + (b - a) * u for a, b in zip(b0, b1))
    kind = src[0]
    if kind == "img":
        return render_img(src[1], box)
    if kind == "seq":
        return render_seq(src[1], src[2], src[3], t - t0, box)
    if kind == "cam":
        f = Cam.frame(src[1], t - SEG[src[1]]["start"])
        return warp(f, box)
    raise ValueError(kind)


# ---- overlays ----------------------------------------------------------------
def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


AN_B = lambda s: font("ArchivoNarrow-Bold.ttf", s)
PS_R = lambda s: font("PublicSans-Regular.ttf", s)
PS_B = lambda s: font("PublicSans-ExtraBold.ttf", s)
PS_S = lambda s: font("PublicSans-SemiBold.ttf", s)


def chip(label, text=None):
    """paper chip, bottom-left: caps label (+ optional line)"""
    f1, f2 = AN_B(24), PS_R(30)
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    w1 = d.textlength(label.upper(), font=f1)
    w2 = d.textlength(text, font=f2) if text else 0
    pad = 26
    w = int(max(w1, w2) + 2 * pad)
    h = 112 if text else 64
    im = Image.new("RGBA", (w, h), PAPER + (240,))
    d = ImageDraw.Draw(im)
    d.text((pad, 20), label.upper(), font=f1, fill=CYAN if text else INK)
    if text:
        d.text((pad, 56), text, font=f2, fill=INK)
    return im, (96, H - 96 - h)


def name_card(name, role):
    f1, f2 = PS_B(52), AN_B(26)
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    w = int(max(d.textlength(name, font=f1), d.textlength(role.upper(), font=f2)) + 64)
    im = Image.new("RGBA", (w, 150), CYAN + (245,))
    d = ImageDraw.Draw(im)
    d.text((32, 22), name, font=f1, fill=(255, 255, 255))
    d.text((32, 96), role.upper(), font=f2, fill=(255, 255, 255))
    return im, (96, H - 96 - 150)


def build_overlays():
    out = []
    for t0, t1, kind, a, b in OVERLAYS:
        im, pos = (name_card(a, b) if kind == "name" else chip(a, b))
        out.append((t0, t1, np.array(im), pos))
    for i, sh in enumerate(SHOTS):
        if sh[4]:
            t1 = SHOTS[i + 1][0] if i + 1 < len(SHOTS) else TOTAL
            im, pos = chip(sh[4])
            out.append((sh[0] + 0.35, t1 - 0.1, np.array(im), pos))
    return out


def blend_overlay(frame, ov, t):
    for t0, t1, im, (x, y) in ov:
        if not (t0 <= t <= t1):
            continue
        a = min(1.0, (t - t0) / 0.3, (t1 - t) / 0.3)
        a = ease(a)
        h, w = im.shape[:2]
        roi = frame[y:y + h, x:x + w].astype(np.float32)
        rgb = im[:, :, 2::-1].astype(np.float32)          # RGBA -> BGR
        al = im[:, :, 3:4].astype(np.float32) / 255 * a
        frame[y:y + h, x:x + w] = (roi * (1 - al) + rgb * al).astype(np.uint8)
    return frame


# ---- frame -------------------------------------------------------------------
STARTS = [s[0] for s in SHOTS]


def frame_at(t, ov):
    i = max(k for k, s in enumerate(STARTS) if s <= t + 1e-6)
    end_i = STARTS[i + 1] + XF if i + 1 < len(SHOTS) else TOTAL
    f = render_shot(SHOTS[i], t, end_i)
    # dissolve from the previous shot during the first XF seconds
    if i > 0 and t - STARTS[i] < XF:
        prev = render_shot(SHOTS[i - 1], t, STARTS[i] + XF)
        a = ease((t - STARTS[i]) / XF)
        f = cv2.addWeighted(prev, 1 - a, f, a, 0)
    f = blend_overlay(f, ov, t)
    # fade in from black, fade out at the end
    g = min(1.0, t / 0.6, (TOTAL - t) / 0.9)
    if g < 1:
        f = (f.astype(np.float32) * max(g, 0)).astype(np.uint8)
    return f


def main():
    ov = build_overlays()
    if "--stills" in sys.argv:
        os.makedirs(os.path.join(CACHE, "stills"), exist_ok=True)
        for s in sys.argv[sys.argv.index("--stills") + 1:]:
            cv2.imwrite(os.path.join(CACHE, "stills", f"t{float(s):06.1f}.png"), frame_at(float(s), ov))
        return
    n = int(round(TOTAL * FPS))
    out = os.path.join(CACHE, "picture.mp4")
    p = subprocess.Popen([FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                          "-tune", "stillimage", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for k in range(n):
        p.stdin.write(frame_at(k / FPS, ov).tobytes())
        if k % (FPS * 15) == 0:
            print(f"{k / FPS:6.1f}s / {TOTAL:.1f}s", flush=True)
    p.stdin.close()
    p.wait()
    print("wrote", out)


if __name__ == "__main__":
    main()
