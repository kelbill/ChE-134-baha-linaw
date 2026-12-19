"""Stage 6: subtitles (SRT) from the final word timings.

The English recogniser translates Tagalog and mishears a few technical words,
so each clip gets phrase corrections back to what was actually said (checked
against a Tagalog pass and the script). Times come from the recognised words.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "cache", "timeline.json")))

FIX = {
    "Intro_cam": [
        (r"When it comes to Miag-ao, it's not just a house that's full of mud and water that we're drinking\.",
         "Kapag bumaha dito sa Miag-ao, hindi lang bahay ang nalulubog. Pati ang tubig na iniinom natin."),
        (r"overflowed in flash", "overflowed and flash"),
        (r"After the flood,", "Pagkatapos ng baha,"),
        (r"water-borne", "waterborne"), (r"flood resilient", "flood-resilient"),
        (r"Mat-y built", "Mat-y, built"),
    ],
    "SCENE_2_V2": [
        (r"reports that the pyrocyst", "reports leptospirosis"),
        (r"There is no clean water, and there should be water right", "Walang malinis at sapat na tubig right"),
    ],
    "SCENE_3_V2": [
        (r"system, raw", "system. Raw"), (r"First a small geofeeder", "First, a small drip feeder"),
        (r"quaggulant", "coagulant"), (r"baffle drum where a gentle", "baffled drum where gentle"),
        (r"1000 liter IPC", "1,000-liter IBC"), (r"bottom the", "bottom of the"),
    ],
    "SCENE_4A": [(r"check 1-3-4", "ChE 134"), (r"particle settling", "particle's settling"),
                 (r"difference into the", "difference and to the")],
    "SCENE_4B": [(r"microns are smaller", "microns or smaller")],
    "SCENE_4C": [(r"d-squared", "d\u00b2")],
    "SCENE_4D": [(r"hydro cyclone", "hydrocyclone")],
    "SCENE_5A": [(r"floor rate", "flow rate"), (r"day enough", "day, enough")],
    "SCENE_5C": [(r"0\.12 below", "0.12, below")],
    "SCENE_5D": [(r"maximum floor rate", "maximum overflow rate"), (r"Q over V", "Q over v")],
    "SCENE_5E": [(r"up-flow", "upflow"), (r"floc's settling", "floc settling")],
    "SCENE_6A": [(r"we'd confirmed", "we'd confirm"), (r"mg per litre", "milligrams per liter")],
    "SCENE_6C": [(r"clean bed head loss", "clean-bed headloss")],
    "SCENE_7A": [(r"dose\. Two, a little give small flocs and too much waste alum and can re-stabilize",
                  "dose: too little gives small flocs, and too much wastes alum and can restabilize")],
    "SCENE_7B": [(r"2\. The Floor Rate\. Cush", "Two, the flow rate: push"),
                 (r"the flock's setting speed\. 3\. The Sand Size\. Finer", "the floc settling speed. Three, the sand size: finer"),
                 (r"head loss", "headloss")],
    "SCENE_7C": [(r"uncertainties, the flocs size", "uncertainty is the floc size"),
                 (r"I assume them", "I assumed them"), (r"try test", "jar test")],
    "SCENE_7D": [(r"pesticides, indeed sa-magic\.", "pesticides. Hindi siya magic.")],
    "SCENE_8B": [(r"Use IBC tote, Hello Blocks, Riversand", "used IBC totes, hollow blocks, river sand"),
                 (r"angry supply", "agri-supply")],
    "SCENE_8C": [(r"NTU in a free", "NTU and a free"), (r"0\.3-1\.5 mg per liter", "0.3 to 1.5 milligrams per liter"),
                 (r"Check daily", "checked daily"), (r"chlorine gasket", "chlorine test kit")],
    "Outro_cam": [(r"few notes", "few totes"), (r"Teng nasktep", "The next step"),
                  (r"Malines na tubig", "malinis na tubig"), (r"the Baha", "the baha")],
}
GLOBAL = [(r"Barangays", "barangays"), (r"flood water", "floodwater"), (r"Barangay's", "barangay's"),
          (r"trained Barangay", "trained barangay")]


def chars(words):
    text, times = "", []
    for w in words:
        s = w["w"]
        n = max(1, len(s))
        for i, ch in enumerate(s):
            text += ch
            times.append(w["s"] + (w["e"] - w["s"]) * i / n)
    return text, times


def apply(text, times, pat, rep):
    out, ot, pos = "", [], 0
    for m in re.finditer(pat, text):
        out += text[pos:m.start()]
        ot += times[pos:m.start()]
        a, b = times[m.start()], times[max(m.start(), m.end() - 1)]
        out += rep
        ot += [a + (b - a) * i / max(1, len(rep)) for i in range(len(rep))]
        pos = m.end()
    out += text[pos:]
    ot += times[pos:]
    return out, ot


def cues_for(text, times, end_time, maxlen=92, maxdur=6.0):
    """split into cues at sentence/clause ends, two lines of <= 42 chars"""
    text = re.sub(r"\s+", " ", text)
    tokens = [(m.start(), m.end()) for m in re.finditer(r"\S+", text)]
    cues, cur = [], []
    for a, b in tokens:
        cur.append((a, b))
        s = text[cur[0][0]:b]
        tok = text[a:b]
        long_enough = len(s) > 30
        brk = tok[-1] in ".?!" or (tok[-1] in ",:;" and long_enough) or len(s) > maxlen - 12
        if brk or times[b - 1] - times[cur[0][0]] > maxdur:
            cues.append(cur)
            cur = []
    if cur:
        cues.append(cur)
    out = []
    for c in cues:
        a, b = c[0][0], c[-1][1]
        s = text[a:b].strip()
        if len(s) > 44:                                   # two balanced lines
            words = s.split()
            best = min(range(1, len(words)), key=lambda k: abs(len(" ".join(words[:k])) - len(s) / 2))
            s = " ".join(words[:best]) + "\n" + " ".join(words[best:])
        out.append([times[a], min(times[b - 1] + 0.35, end_time), s])
    for i in range(len(out) - 1):                         # no overlaps, no flicker gaps
        if out[i + 1][0] - out[i][1] < 0.25:
            out[i][1] = out[i + 1][0] - 0.04
    return out


def ts(x):
    h, r = divmod(x, 3600)
    m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}".replace(".", ",")


def main():
    allc = []
    for seg in T["segments"]:
        text, times = chars(seg["words"])
        for pat, rep in FIX.get(seg["name"], []) + GLOBAL:
            text, times = apply(text, times, pat, rep)
        allc += cues_for(text.strip(), times[len(text) - len(text.lstrip()):], seg["start"] + seg["dur"] + 0.3)
    with open(os.path.join(HERE, "out", "Baha-Linaw_pitch.srt"), "w", encoding="utf-8") as f:
        for i, (a, b, s) in enumerate(allc, 1):
            f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{s}\n\n")
    print(len(allc), "cues")


if __name__ == "__main__":
    main()
