import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob("cache/stills2/t*.jpg"))
if len(sys.argv) > 2: fs = [f for f in fs if float(sys.argv[1]) <= float(os.path.basename(f)[1:-4]) <= float(sys.argv[2])]
W, H = 640, 360; cols = 3; rows = (len(fs) + cols - 1) // cols
sh = Image.new("RGB", (W * cols, (H + 24) * rows), "white"); d = ImageDraw.Draw(sh)
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((W, H)); x = (i % cols) * W; y = (i // cols) * (H + 24)
    sh.paste(im, (x, y)); d.text((x + 6, y + H + 6), os.path.basename(f), fill="black")
sh.save("cache/stills2/_sheet.jpg", quality=88); print(len(fs))
