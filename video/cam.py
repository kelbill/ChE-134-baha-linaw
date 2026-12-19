"""Stage 3: face cam clean-up.

Stabilise (vidstab, two pass), reframe (push in and trim the blown-out
ceiling), lift the face, roll off highlights, warm the skin slightly,
denoise and sharpen. Trims to the same span as the cleaned audio.
Writes cache/cam/<name>.mp4 (1920x1080, 24 fps, no audio).
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FF = os.environ.get("FFMPEG") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
OUT = os.path.join(HERE, "cache", "cam")
os.makedirs(OUT, exist_ok=True)

SRC = {"Intro_cam": "Intro.mp4", "Outro_cam": "Outro.mp4"}

# Frame is 1920x1080; the face sits around x~1000, y~380 with the head touching the top edge.
# Crop 1728x972 (a 1.11x push-in) keeps head and hands, centres the face, trims curtain edges.
CROP = "crop=1728:972:116:0"
GRADE = ",".join([
    "hqdn3d=2.5:2:4:3",                                  # sensor noise
    # tone: lift shadows/mids (the face), compress the top end (ceiling light)
    "curves=all='0/0 0.12/0.11 0.3/0.35 0.55/0.62 0.85/0.88 1/0.97'",
    "eq=contrast=1.07:saturation=1.10:gamma=1.02",
    "colorbalance=rs=0.025:gs=0.005:bs=-0.03:rm=0.02:bm=-0.025:rh=-0.01:bh=0.01",
    "scale=1920:1080:flags=lanczos",
    "cas=0.35",                                           # gentle sharpening after the upscale
])


def run(args):
    subprocess.run([FF, "-v", "error", "-y"] + args, check=True, cwd=OUT)


def process(name, preview=False):
    src = os.path.join(ROOT, "clips", SRC[name])
    a, b = json.load(open(os.path.join(HERE, "cache", "clean", name + ".json")))["orig"]
    trf = f"{name}.trf"
    run(["-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", src,
         "-vf", "vidstabdetect=shakiness=4:accuracy=15:result=" + trf, "-f", "null", "-"])
    vf = (f"vidstabtransform=input={trf}:smoothing=24:optalgo=gauss:optzoom=0:zoom=0:crop=keep:interpol=bicubic,"
          f"{CROP},{GRADE},fps=24,format=yuv420p")
    run(["-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", src, "-an", "-vf", vf,
         "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", f"{name}.mp4"])


if __name__ == "__main__":
    for n in (sys.argv[1:] or SRC):
        process(n)
        print("ok", n)
