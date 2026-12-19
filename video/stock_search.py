"""Search Wikimedia Commons for freely licensed media; print title, size, licence, author."""
import json, sys, urllib.parse, urllib.request, re
UA = {"User-Agent": "che134-student-video/1.0 (educational project)"}
def api(**p):
    p.update(format="json")
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30))
def search(q, n=12, kind=""):
    r = api(action="query", generator="search", gsrsearch=f"{q} {kind}", gsrnamespace=6, gsrlimit=n,
            prop="imageinfo", iiprop="url|size|extmetadata|mime", iiurlwidth=1920)
    out = []
    for p in (r.get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]; m = ii.get("extmetadata", {})
        g = lambda k: re.sub("<[^>]+>", "", m.get(k, {}).get("value", ""))[:60]
        out.append((p["title"], ii.get("width"), ii.get("height"), ii.get("mime"), g("LicenseShortName"), g("Artist"), ii.get("thumburl") or ii["url"], ii["url"]))
    return out
if __name__ == "__main__":
    for q in sys.argv[1:]:
        print("##", q)
        for t in search(q, kind=""):
            print(f"  {t[0][5:70]:65s} {t[1]}x{t[2]} {t[3]:12s} {t[4]:14s} {t[5][:25]}")
