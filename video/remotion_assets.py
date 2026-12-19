"""Copy everything the Remotion project needs into remotion/public and remotion/src/data.

Large media are hard-linked (same drive, no extra space); files that changed since
are re-linked. Data files (timeline, OSM rivers, credits) are copied into src/data.
"""
import json, os, shutil, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PUB = os.path.join(HERE, "remotion", "public")
DATA = os.path.join(HERE, "remotion", "src", "data")


def link(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(dst):
        if os.path.samefile(src, dst):
            return
        os.remove(dst)
    try:
        os.link(src, dst)
    except OSError:
        shutil.copy2(src, dst)


fonts = os.path.join(ROOT, "assets", "fonts", "ttf")
link(os.path.join(fonts, "PublicSans%5Bwght%5D.ttf"), os.path.join(PUB, "fonts", "PublicSans-VF.ttf"))
link(os.path.join(fonts, "PublicSans-Italic%5Bwght%5D.ttf"), os.path.join(PUB, "fonts", "PublicSans-Italic-VF.ttf"))
link(os.path.join(fonts, "ArchivoNarrow%5Bwght%5D.ttf"), os.path.join(PUB, "fonts", "ArchivoNarrow-VF.ttf"))
for f in glob.glob(os.path.join(HERE, "stock", "raw", "*.mp4")):
    link(f, os.path.join(PUB, "stock", os.path.basename(f)))
for f in glob.glob(os.path.join(HERE, "stock", "img", "*.jpg")):
    link(f, os.path.join(PUB, "img", os.path.basename(f)))
for n in ("Intro_cam", "Outro_cam"):
    link(os.path.join(HERE, "cache", "cam", n + ".mp4"), os.path.join(PUB, "cam", n + ".mp4"))
cad = os.path.join(ROOT, "visuals", "cad")
for f in ("orbit_360.mp4", "flood_rise.mp4", "scene_1_1_Overview_labeled_.png", "scene_2_2_Overview_clean_.png",
          "scene_4_4_Settler_filter_close_up.png", "scene_5_5_Flow_from_east_side.png"):
    link(os.path.join(cad, f), os.path.join(PUB, "cad", f))
mix = os.path.join(HERE, "cache", "final_mix.wav")
if os.path.exists(mix):
    link(mix, os.path.join(PUB, "audio", "final_mix.wav"))

os.makedirs(DATA, exist_ok=True)
shutil.copy2(os.path.join(HERE, "cache", "timeline.json"), os.path.join(DATA, "timeline.json"))
credits = {"commons": json.load(open(os.path.join(HERE, "stock", "commons.json"), encoding="utf-8")),
           "pexels": json.load(open(os.path.join(HERE, "stock", "pexels.json"), encoding="utf-8"))}
json.dump(credits, open(os.path.join(DATA, "credits.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# rivers of Miag-ao from OpenStreetMap (if fetched), reduced to lon/lat polylines
osm = os.path.join(HERE, "cache", "osm", "miagao.json")
rivers = []
if os.path.exists(osm):
    try:
        d = json.load(open(osm, encoding="utf-8"))
        for e in d["elements"]:
            t = e.get("tags", {})
            if e.get("type") == "way" and t.get("waterway") == "river" and len(e["geometry"]) >= 8:
                g = e["geometry"]
                rivers.append({"name": t.get("name", ""), "pts": [[round(p["lon"], 5), round(p["lat"], 5)] for p in g[::2] + [g[-1]]]})
            if e.get("type") == "way" and t.get("amenity") == "university":
                g = e["geometry"]
                upv = [sum(p["lon"] for p in g) / len(g), sum(p["lat"] for p in g) / len(g)]
                json.dump({"upv": upv}, open(os.path.join(DATA, "places.json"), "w"))
    except Exception as ex:
        print("osm skipped:", ex)
json.dump(rivers, open(os.path.join(DATA, "rivers.json"), "w", encoding="utf-8"))
print("assets ready;", len(rivers), "river ways")
