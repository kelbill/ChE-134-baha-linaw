"""Baha-Linaw pitch plates, field-manual edition (1920x1080 PNG).

Direction: a page from a water-engineering field manual. Two-colour print
(ink + one water-cyan spot), Public Sans / Archivo Narrow, ruled tables,
line drawings with hatching and cyan washes, fore-edge thumb index.

Run from the project root or anywhere:  python visuals/make_slides.py
Every number matches SCRIPT - ChE 134 Pitch.md.
"""
import os
import math
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle, Polygon, Circle, FancyArrowPatch
from matplotlib.lines import Line2D

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FONTS = os.path.join(ROOT, "assets", "fonts", "ttf")
for f in os.listdir(FONTS):
    if f.endswith(".ttf") and "%5B" not in f:
        fm.fontManager.addfont(os.path.join(FONTS, f))

W, H = 1920, 1080

# ---- tokens --------------------------------------------------------------
PAPER = "#F2F3EF"   # cool uncoated stock
INK = "#16191B"     # process black
INK2 = "#454D52"    # secondary text (ink at reduced density)
RULE = "#BFC5C8"    # table rules
CYAN = "#0B7FB8"    # the one spot colour: water
TINT = "#D5E6F0"    # 20% cyan screen
TABBG = "#E1E5E2"   # unprinted tab stock

PS = "Public Sans"
AN = "Archivo Narrow"

plt.rcParams.update({
    "font.family": [PS, "DejaVu Sans"],
    "mathtext.fontset": "custom",
    "mathtext.rm": PS,
    "mathtext.it": f"{PS}:italic",
    "mathtext.bf": f"{PS}:bold",
    "mathtext.fallback": "stixsans",
    "hatch.linewidth": 1.1,
    "hatch.color": INK,
})

SECTIONS = ["Problem", "Design", "Principle", "Numbers", "Limits", "Feasibility"]

REFS = [
    "Panay News (2021). Flood hits 54 Miag-ao brgys, leaves nearly P5-M damage.",
    "Barangay Mat-y profile: population and water sources (miagao.tripod.com). Unofficial; verify against PSA 2020.",
    "Philstar (Sept 2026), reporting Department of Health leptospirosis case counts.",
    "CDC Emerging Infectious Diseases (2026). Leptospirosis after monsoon floods in the Philippines.",
    "Sphere Association (2018). The Sphere Handbook: minimum standards in water supply.",
    "DOH Administrative Order 2017-0010. Philippine National Standards for Drinking Water of 2017.",
    "Huisman, L. & Wood, W. E. (1974). Slow Sand Filtration. World Health Organization.",
    "McCabe, Smith & Harriott. Unit Operations of Chemical Engineering: Stokes' law, Kozeny-Carman equation.",
]


def px(p):
    """pixel size -> matplotlib points at dpi 100"""
    return p * 0.72


# ---- page ----------------------------------------------------------------
class Plate:
    def __init__(self, n, section=None, title=None, sub=None):
        self.fig = plt.figure(figsize=(W / 100, H / 100), dpi=100)
        self.ax = ax = self.fig.add_axes([0, 0, 1, 1])
        ax.set_xlim(0, W)
        ax.set_ylim(H, 0)          # y grows downward, like a page
        ax.axis("off")
        self.fig.patch.set_facecolor(PAPER)
        self.r = self.fig.canvas.get_renderer()
        self.n = n
        if section is not None:
            self.running_head(section)
            self.thumb_index(section)
        if title:
            self.t(96, 196, title, 60, w="heavy")
        if sub:
            self.t(96, 248, sub, 27, color=INK2)

    # text ------------------------------------------------------------
    def t(self, x, y, s, size, font=PS, w="normal", color=INK, style="normal",
          ha="left", va="baseline", caps=False, track=0, **kw):
        weight = {"heavy": 800, "semi": 600, "bold": 700, "medium": 500, "normal": 400}[w]
        if font == AN:
            weight = 700 if w in ("bold", "heavy", "semi") else 500
        if caps:
            s = s.upper()
        return self.ax.text(x, y, s, fontsize=px(size), family=[font, "DejaVu Sans"], fontweight=weight,
                            color=color, style=style, ha=ha, va=va, **kw)

    def label(self, x, y, s, size=19, color=INK, **kw):
        return self.t(x, y, s, size, font=AN, w="bold", caps=True, color=color, **kw)

    def width(self, artist):
        return artist.get_window_extent(renderer=self.r).width

    def runs(self, x, y, segs, size=27):
        """Compose one line from styled segments.
        kinds: n normal, b semibold, a assumption (italic + ring), r reference [n],
        c calculated (cyan band), m mathtext, s secondary."""
        gap = size * 0.30
        for kind, s in segs:
            if kind == "n":
                a = self.t(x, y, s, size)
            elif kind == "s":
                a = self.t(x, y, s, size, color=INK2)
            elif kind == "b":
                a = self.t(x, y, s, size, w="semi")
            elif kind == "a":
                a = self.t(x, y, s, size, style="italic")
                x += self.width(a) + 5
                a = self.t(x, y - size * 0.06, "◦", size * 0.9, color=CYAN, w="bold")
            elif kind == "r":
                a = self.t(x - gap * 0.6, y - size * 0.32, f"[{s}]", size * 0.62, color=CYAN, w="semi")
                x += self.width(a) - gap * 0.6 + 2
                continue
            elif kind == "m":
                a = self.t(x, y, s, size)
            elif kind == "c":
                pad = size * 0.32
                a = self.t(x + pad, y, s, size, w="heavy", color="white", zorder=4)
                wd = self.width(a)
                self.ax.add_patch(Rectangle((x, y - size * 0.86), wd + 2 * pad, size * 1.16, fc=CYAN,
                                            ec="none", zorder=3))
                x += wd + 2 * pad + gap
                continue
            x += self.width(a) + gap
        return x

    # furniture -------------------------------------------------------
    def running_head(self, section):
        ax = self.ax
        self.label(96, 70, "Baha-Linaw  ·  Barangay Mat-y water station", 18, color=INK2)
        sec = f"{section + 1}  {SECTIONS[section]}  ·  Plate {self.n}"
        self.label(1740, 70, sec, 18, color=INK2, ha="right")
        ax.add_line(Line2D([96, 1740], [88, 88], color=INK, lw=1.6))

    def thumb_index(self, active):
        ax = self.ax
        x0, top, th, gap = 1800, 150, 118, 10
        # the water line threading every tab
        ax.add_line(Line2D([x0 + 6, x0 + 6], [110, 1020], color=CYAN, lw=3, alpha=0.45, solid_capstyle="butt"))
        for i, name in enumerate(SECTIONS):
            y = top + i * (th + gap)
            on = i == active
            xl = x0 - 18 if on else x0 + 14
            ax.add_patch(Rectangle((xl, y), W - xl, th, fc=CYAN if on else TABBG, ec="none", zorder=2))
            c = "white" if on else INK2
            self.t(xl + 18, y + 50, str(i + 1), 34, w="heavy", color=c, zorder=3)
            self.label(xl + 18, y + 90, name, 15, color=c, zorder=3)

    def foot(self, left=None):
        if left:
            self.label(96, 1040, left, 16, color=INK2)

    def rule(self, x0, x1, y, lw=1.0, color=RULE):
        self.ax.add_line(Line2D([x0, x1], [y, y], color=color, lw=lw))

    def save(self, name):
        # PLATE_DPI=200 PLATE_OUT=<dir> renders the same plates at 4K for the video's camera moves
        out = os.environ.get("PLATE_OUT", HERE)
        os.makedirs(out, exist_ok=True)
        self.fig.savefig(os.path.join(out, name), dpi=int(os.environ.get("PLATE_DPI", 100)), facecolor=PAPER)
        plt.close(self.fig)


def key_block(p, x, y):
    """status key used on every plate that carries numbers"""
    p.label(x, y, "Key", 17)
    p.rule(x, x + 300, y + 14, lw=1.4, color=INK)
    p.runs(x, y + 58, [("a", "Italic")], 22)
    p.t(x + 120, y + 58, "assumption", 22, color=INK2)
    p.t(x, y + 102, "[n]", 22, color=CYAN, w="semi")
    p.t(x + 120, y + 102, "literature value", 22, color=INK2)
    p.runs(x, y + 146, [("c", "1.87")], 20)
    p.t(x + 120, y + 146, "calculated", 22, color=INK2)
    p.t(x + 120, y + 176, "prediction", 22, color=INK2)


def note_block(p, x, y, head, lines, size=22):
    p.label(x, y, head, 17)
    p.rule(x, x + 300, y + 14, lw=1.4, color=INK)
    for i, ln in enumerate(lines):
        p.t(x, y + 54 + i * size * 1.45, ln, size, color=INK2)


def worked_table(p, rows, y0=330, x0=96, x1=1340, rh=74, size=27):
    """rows: (step label, segments). Ruled, numbered, no boxes."""
    p.rule(x0, x1, y0 - 44, lw=1.6, color=INK)
    for i, (lab, segs) in enumerate(rows):
        y = y0 + i * rh
        p.t(x0, y, str(i + 1), 21, font=AN, w="bold", color=CYAN)
        p.label(x0 + 46, y, lab, 19)
        p.runs(x0 + 250, y, segs, size)
        p.rule(x0, x1, y + rh * 0.42)
    return y0 + len(rows) * rh


# ---- 01 cover ------------------------------------------------------------
def plate_cover():
    p = Plate(1)
    ax = p.ax
    ax.add_patch(Rectangle((0, 0), 1240, H, fc=CYAN, ec="none"))
    p.label(96, 120, "Conceptual design  ·  ChE 134 Particle Technology  ·  UP Visayas", 20, color="white")
    p.t(90, 470, "Baha-Linaw", 150, w="heavy", color="white")
    p.t(96, 560, "A flood-resilient water station", 46, w="semi", color="white")
    p.t(96, 620, "for Barangay Mat-y, Miag-ao, Iloilo", 46, w="semi", color="white")
    ax.add_line(Line2D([96, 1140], [700, 700], color="white", lw=1.6))
    for i, s in enumerate(["Coagulation and flocculation", "Upflow gravity settling, sized by Stokes' law",
                           "Slow sand filtration and chlorination"]):
        p.t(96, 760 + i * 50, s, 28, color="white")
    p.t(96, 960, "Michael R. Vale", 30, w="semi", color="white")
    p.label(96, 1020, "Final project pitch  ·  December 2026", 18, color="white")
    # line drawing: a jar test, flocs falling through still water
    cx, top, bot, half = 1580, 230, 900, 190
    ax.add_patch(Rectangle((cx - half, top + 120), 2 * half, bot - top - 120, fc=TINT, ec="none"))
    ax.add_patch(Rectangle((cx - half, bot - 90), 2 * half, 90, fc="none", ec=INK, hatch="////", lw=0))
    ax.add_line(Line2D([cx - half, cx - half, cx + half, cx + half], [top, bot, bot, top], color=INK, lw=2.6))
    ax.add_line(Line2D([cx - half - 14, cx - half], [top, top], color=INK, lw=2.6))
    ax.add_line(Line2D([cx + half, cx + half + 14], [top, top], color=INK, lw=2.6))
    ax.add_line(Line2D([cx - half, cx + half], [top + 120, top + 120], color=CYAN, lw=2))
    import random
    random.seed(7)
    for k in range(46):
        yy = top + 150 + (bot - 90 - top - 170) * (k / 46) ** 0.8
        xx = cx - half + 26 + random.random() * (2 * half - 52)
        r = 4 + 9 * (k / 46)
        ax.add_patch(Circle((xx, yy), r, fc=INK if k > 30 else "none", ec=INK, lw=1.4))
    for xx in (cx - 90, cx + 30, cx + 120):
        ax.add_patch(FancyArrowPatch((xx, 420), (xx, 560), arrowstyle="-|>", mutation_scale=18, lw=1.6, color=INK))
    p.label(cx - half, bot + 50, "Fig. 0   Jar test: alum flocs grow, then settle", 17, color=INK2)
    p.save("01_title.png")


# ---- 02 problem ------------------------------------------------------------
def plate_problem():
    p = Plate(2, 0, "When the flood comes, the well water goes brown",
              "Barangay Mat-y sits in a municipality where three rivers overflowed in 2021.")
    y = 360
    facts = [
        [("b", "54 barangays"), ("n", "in Miag-ao were hit by flash floods in 2021"), ("r", "1")],
        [("b", "About 2,000 residents"), ("n", "of Mat-y draw water from deep wells,"), ("r", "2")],
        [("n", "hand pumps and springs, the sources floodwater reaches first.")],
        [("n", "DOH reports leptospirosis spikes weeks after major floods"), ("r", "3"), ("r", "4")],
        [("n", "and diarrhea risk climbs where safe water runs short.")],
    ]
    for i, segs in enumerate(facts):
        p.runs(96, y + i * 56, segs, 30)
    # current practice table
    y0 = 720
    p.label(96, y0 - 60, "Table 1   What households do now, and why it falls short", 19)
    p.rule(96, 1340, y0 - 40, lw=1.6, color=INK)
    rows = [("Boil it", "Kills germs; the mud stays, and fuel costs money"),
            ("Wait for bottled relief", "Slow to arrive, expensive to sustain"),
            ("Household filter", "Clogs within days in very turbid floodwater"),
            ("Drink it as is", "The common outcome, and the source of the risk")]
    for i, (a, b) in enumerate(rows):
        yy = y0 + i * 62
        p.t(96, yy, a, 25, w="semi")
        p.t(520, yy, b, 25, color=INK2)
        p.rule(96, 1340, yy + 24)
    note_block(p, 1420, 360, "Design basis", ["~2,000 people", "× 7.5 L per person per day", "drinking + cooking"])
    p.runs(1420, 560, [("a", "Sphere minimum"), ("r", "5")], 22)
    p.runs(1420, 660, [("c", "15 m³/day")], 30)
    p.save("02_problem.png")


# ---- 03 process schematic ------------------------------------------------
def plate_pfd():
    p = Plate(3, 1, "Baha-Linaw station, in elevation",
              "Pumped once to the head tank; from there every step runs by gravity.")
    ax = p.ax
    G = 900          # ground line (px)
    M = 118          # px per metre (vertical)
    z = lambda m: G - m * M

    def box(x, m0, w, m1, wash=None, hatch=None, lw=2.2):
        y0, y1 = z(m1), z(m0)
        if wash is not None:
            ax.add_patch(Rectangle((x, z(wash)), w, y1 - z(wash), fc=TINT, ec="none"))
        if hatch:
            ax.add_patch(Rectangle((x, y0), w, y1 - y0, fc="none", ec=INK, hatch=hatch, lw=0))
        ax.add_patch(Rectangle((x, y0), w, y1 - y0, fc="none", ec=INK, lw=lw))

    def pipe(pts, color=CYAN, lw=3.2, ls="-"):
        xs, ys = zip(*pts)
        ax.add_line(Line2D(xs, ys, color=color, lw=lw, ls=ls, solid_joinstyle="miter", zorder=5))

    def tag(n, x, y):
        ax.add_patch(Circle((x, y), 17, fc=INK, ec="none", zorder=7))
        p.t(x, y + 7, str(n), 19, font=AN, w="bold", color="white", ha="center", zorder=8)

    # ground, flood line, height ruler
    ax.add_patch(Rectangle((96, G), 1650, 14, fc="none", ec=INK, hatch="\\\\\\", lw=0))
    p.rule(96, 1746, G, lw=2, color=INK)
    ax.add_patch(Rectangle((96, z(1.0)), 1650, M * 1.0, fc=CYAN, alpha=0.08, ec="none"))
    ax.add_line(Line2D([96, 1746], [z(1.0), z(1.0)], color=CYAN, lw=1.8, ls=(0, (8, 6))))
    for m in range(0, 5):
        p.rule(96, 112, z(m), lw=1.4, color=INK)
        p.t(88, z(m) + 6, f"{m} m", 17, font=AN, color=INK2, ha="right")

    # 1 well + pump
    box(190, 0, 44, 0.6)
    ax.add_line(Line2D([212, 212], [G, G + 28], color=INK, lw=2, ls=(0, (4, 4))))
    pipe([(212, z(0.6)), (212, z(4.75)), (330, z(4.75)), (330, z(4.55))])
    tag(1, 212, z(0.3))
    # 2 tower + head tank + alum bucket
    for x in (270, 400):
        ax.add_line(Line2D([x, x], [G, z(3.2)], color=INK, lw=2.6))
    ax.add_line(Line2D([270, 400], [G, z(3.2)], color=INK, lw=1.2))
    ax.add_line(Line2D([400, 270], [G, z(3.2)], color=INK, lw=1.2))
    p.rule(250, 440, z(3.2), lw=4, color=INK)
    box(270, 3.25, 120, 4.55, wash=4.35)
    box(410, 3.25, 26, 3.6)
    tag(2, 330, z(3.9))
    # platform
    p.rule(500, 980, z(1.5), lw=5, color=INK)
    for x in (520, 740, 960):
        ax.add_patch(Rectangle((x - 8, z(1.5)), 16, M * 1.5, fc="none", ec=INK, hatch="////", lw=1.6))
    p.label(770, z(1.5) + 34, "Platform +1.5 m", 16, color=INK2)
    # 3 floc drum
    box(560, 1.9, 60, 2.78, wash=2.7)
    pipe([(390, z(3.3)), (590, z(3.3)), (590, z(2.78))])
    ax.add_line(Line2D([423, 423, 470], [z(3.25), z(3.3) + 0, z(3.3)], color=INK, lw=1.4, ls=(0, (2, 3))))
    tag(3, 590, z(2.34))
    # 4 settler (IBC), upflow
    box(690, 1.55, 150, 2.6, wash=2.5)
    ax.add_patch(Rectangle((690, z(1.65)), 150, M * 0.10, fc="none", ec=INK, hatch="xxxx", lw=0))
    for xx in (725, 765, 805):
        ax.add_patch(FancyArrowPatch((xx, z(1.75)), (xx, z(2.35)), arrowstyle="-|>", mutation_scale=14,
                                     lw=1.4, color=CYAN, zorder=6))
    pipe([(620, z(2.3)), (650, z(2.3)), (650, z(1.62)), (690, z(1.62))])
    p.label(690, z(2.6) - 16, "× 2 in parallel", 16, color=INK2)
    tag(4, 765, z(2.05))
    # 5 sludge line + drying bed
    pipe([(840, z(1.6)), (1010, z(1.6)), (1010, z(0.32))], color=INK, lw=2, ls=(0, (6, 4)))
    box(980, 0, 140, 0.3, hatch="....")
    tag(5, 1050, z(0.65))
    # 6 slow sand filter
    x6 = 1170
    ax.add_patch(Rectangle((x6 - 10, z(0.3)), 200, M * 0.3, fc="none", ec=INK, hatch="////", lw=1.6))
    box(x6, 0.3, 180, 2.6, wash=2.4)
    ax.add_patch(Rectangle((x6, z(0.6)), 180, M * 0.3, fc="none", ec=INK, hatch="oo", lw=0))
    ax.add_patch(Rectangle((x6, z(1.4)), 180, M * 0.8, fc=PAPER, ec="none"))
    ax.add_patch(Rectangle((x6, z(1.4)), 180, M * 0.8, fc="none", ec=INK, hatch="...", lw=0))
    p.rule(x6, x6 + 180, z(1.42), lw=2.4, color=INK)
    ax.add_patch(Rectangle((x6, z(2.6)), 180, M * 2.3, fc="none", ec=INK, lw=2.2))
    pipe([(840, z(2.5)), (900, z(2.5)), (900, z(2.75)), (1200, z(2.75)), (1200, z(2.45))])
    p.label(x6 + 60, z(2.6) - 16, "× 2 beds", 16, color=INK2)
    tag(6, x6 + 90, z(1.9))
    # 7 chlorine + clear water tank
    pipe([(x6 + 180, z(0.45)), (1400, z(0.45)), (1400, z(1.55)), (1520, z(1.55)), (1520, z(1.5))])
    box(1385, 1.55, 30, 1.95)
    ax.add_line(Line2D([1400, 1400], [z(1.55), z(1.55)], color=INK, lw=1))
    box(1460, 0.3, 140, 1.5, wash=1.35)
    p.rule(1440, 1620, z(0.3), lw=3, color=INK)
    ax.add_line(Line2D([1600, 1640, 1640], [z(0.45), z(0.45), z(0.35)], color=INK, lw=2.4))
    tag(7, 1530, z(0.9))
    # stream notes
    p.t(222, z(3.8), "Q = 0.625 m³/h", 18, color=INK2, rotation=90, va="center")
    p.runs(640, z(2.95), [("s", "upflow"), ("c", "0.52 m/h")], 17)
    p.t(960, z(2.75) - 16, "< 20 NTU in", 18, color=INK2)
    p.t(1440, z(1.85), "≤ 5 NTU out", 18, color=INK2)
    # key
    items = ["Well and pump", "Head tank 1,000 L + alum drip", "Flocculation drum 200 L",
             "Upflow settler, IBC tote 1.2 m²", "Sludge drying bed", "Slow sand filter 1.25 × 1.25 m",
             "Chlorinator + clear water tank"]
    for i, s in enumerate(items):
        cx = 96 + (i % 4) * 420
        cy = 975 + (i // 4) * 42
        ax.add_patch(Circle((cx + 12, cy - 8), 13, fc=INK, ec="none"))
        p.t(cx + 12, cy - 2, str(i + 1), 15, font=AN, w="bold", color="white", ha="center")
        p.t(cx + 36, cy, s, 20, color=INK)
    ax.add_line(Line2D([1356, 1404], [1009, 1009], color=CYAN, lw=2, ls=(0, (8, 6))))
    p.runs(1416, 1017, [("a", "Design flood +1.0 m")], 20)
    p.save("03_pfd.png")


# ---- 04 Stokes ----------------------------------------------------------
def stokes(d, drho, mu=0.84e-3, g=9.81):
    return g * drho * d ** 2 / (18 * mu)


def plate_stokes():
    p = Plate(4, 2, "Grow the particle first, then let gravity work",
              "Settling speed scales with diameter squared. That one exponent shapes the whole design.")
    p.t(96, 430, r"$v_s=\dfrac{g\,(\rho_p-\rho_w)\,d^{\,2}}{18\,\mu}$", 64)
    p.runs(96, 520, [("n", "Stokes' law, valid for"), ("m", r"$Re=\rho v_s d/\mu<1$"), ("r", "8")], 25)
    p.rule(96, 760, 560)
    lines = [
        [("n", "Alum neutralises the surface charge on clay;")],
        [("n", "gentle mixing makes the particles collide and stick.")],
        [("b", "100× larger"), ("n", "particle can settle up to"), ("b", "10,000× faster.")],
    ]
    for i, segs in enumerate(lines):
        p.runs(96, 620 + i * 48, segs, 25)
    p.runs(96, 800, [("a", "Sizes and densities are assumed")], 21)
    p.runs(96, 836, [("n", "velocities are calculated at 28 °C")], 21)
    # Fig. 1: horizontal log bars
    ax = p.ax
    x0, x1 = 880, 1720
    lo, hi = -3, 1
    X = lambda v: x0 + (math.log10(v) - lo) / (hi - lo) * (x1 - x0)
    p.label(x0, 330, "Fig. 1   Settling velocity at 28 °C, m/h (log scale)", 19)
    p.rule(x0, x1, 350, lw=1.6, color=INK)
    cases = [("Clay", "1 µm, Δρ = 1650", 1e-6, 1650), ("Silt", "5 µm, Δρ = 1650", 5e-6, 1650),
             ("Alum floc", "200 µm, Δρ = 20", 200e-6, 20)]
    for i, (name, spec, d, r) in enumerate(cases):
        v = stokes(d, r) * 3600
        yb = 430 + i * 150
        p.t(x0, yb - 14, name, 26, w="semi")
        p.t(x0 + 170, yb - 14, spec, 19, color=INK2, style="italic")
        floc = i == 2
        ax.add_patch(Rectangle((x0, yb), X(v) - x0, 54, fc=CYAN if floc else "none",
                               ec=INK if not floc else CYAN, hatch=None if floc else "////", lw=1.4))
        p.t(X(v) + 14, yb + 38, f"{v:.3g} m/h", 24, w="heavy" if floc else "semi", color=CYAN if floc else INK)
    xu = X(0.52)
    ax.add_line(Line2D([xu, xu], [370, 870], color=INK, lw=2, ls=(0, (6, 4))))
    p.label(xu + 12, 392, "Upflow in settler 0.52 m/h", 17)
    for e in range(lo, hi + 1):
        xx = X(10 ** e)
        p.rule(xx, xx, 0, lw=0)
        ax.add_line(Line2D([xx, xx], [880, 892], color=INK, lw=1.2))
        lab = {-3: "0.001", -2: "0.01", -1: "0.1", 0: "1", 1: "10"}[e]
        p.t(xx, 925, lab, 18, font=AN, color=INK2, ha="center")
    p.rule(x0, x1, 880, lw=1.2, color=INK)
    p.t(x0, 990, "Only the floc sinks faster than the water rises, so only the floc stays in the tank.", 22, color=INK2)
    p.save("04_stokes.png")


# ---- 05 alternatives ------------------------------------------------------
def plate_alternatives():
    p = Plate(5, 2, "Why settling, then slow sand filtration",
              "Compared against the options a barangay could realistically choose.")
    cols = [96, 610, 960, 1250, 1500]
    heads = ["Option", "Fine clay?", "Needs power?", "Upkeep", "Verdict"]
    y0 = 360
    for x, h in zip(cols, heads):
        p.label(x, y0, h, 18, color=INK2)
    p.rule(96, 1740, y0 + 20, lw=1.6, color=INK)
    rows = [
        ("Coagulate, settle, sand-filter", "Yes, after flocs form", "No, gravity", "Simple", "Selected"),
        ("Hydrocyclone or centrifuge", "No, cut size too coarse", "Yes, continuous", "Pumps, spares", "Rejected"),
        ("Slow sand filter alone", "Clogs in days >20 NTU", "No", "Frequent scraping", "Rejected alone"),
        ("Household ceramic filters", "Clogs fast", "No", "Cost per home", "Backup only"),
        ("Bottled water relief", "Not applicable", "Trucks", "Not sustainable", "Stop-gap"),
    ]
    rh = 100
    for i, r in enumerate(rows):
        y = y0 + 80 + i * rh
        if i == 0:
            p.ax.add_patch(Rectangle((80, y - 58), 1676, rh - 6, fc=TINT, ec="none"))
        for j, (x, s) in enumerate(zip(cols, r)):
            bold = j == 0 or j == 4
            col = CYAN if (i == 0 and j == 4) else INK
            p.t(x, y, s, 26, w="semi" if bold else "normal", color=col)
        p.rule(96, 1740, y + 36)
    p.t(96, 1000, "Power often fails after typhoons. The selected train needs a pump only to fill the head tank.",
        23, color=INK2)
    p.save("05_alternatives.png")


# ---- calc plates ----------------------------------------------------------
def plate_calc1():
    p = Plate(6, 3, "Worked example 1: sizing the upflow settler",
              "The tank must be wide enough that water rises more slowly than an alum floc sinks.")
    v = stokes(200e-6, 20)
    re = 1000 * v * 200e-6 / 0.84e-3
    rows = [
        ("Flow", [("a", "2,000 people × 7.5 L/p·d"), ("n", "= 15 m³/d = 0.625 m³/h")]),
        ("Water, 28 °C", [("m", r"$\mu = 0.84\times10^{-3}$ Pa·s,  $\rho$ = 1000 kg/m³"), ("r", "8")]),
        ("Floc", [("a", "d = 200 µm,  Δρ = 20 kg/m³ (flocs are mostly water)")]),
        ("Settling", [("m", r"$v_s = g\Delta\rho d^2/18\mu$"), ("n", "= 5.19×10⁻⁴ m/s ="), ("c", "1.87 m/h")]),
        ("Check", [("m", r"$Re = \rho v_s d/\mu$"), ("n", f"= {re:.2f} < 1, Stokes regime holds")]),
        ("Overflow", [("a", "Safety factor 2"), ("n", "→  vₒ = 1.87 / 2 ≈ 0.93 m/h")]),
        ("Area", [("n", "A = Q / vₒ = 0.625 / 0.93 ="), ("c", "0.67 m²")]),
        ("Chosen", [("n", "One IBC tote, 1.2 m² → upflow"), ("c", "0.52 m/h"), ("n", "HRT ≈ 1.4 h")]),
        ("Without alum", [("n", "Silt, 5 µm: vₛ ="), ("c", "0.096 m/h"), ("n", "< 0.52, washed out")]),
    ]
    worked_table(p, rows, y0=350, rh=70, size=26)
    key_block(p, 1420, 350)
    note_block(p, 1420, 640, "Decision", ["Two totes in parallel,", "each sized for the full", "flow: one can be desludged", "while the other runs."])
    p.foot("Conceptual design  ·  calculated values are predictions, not test results")
    p.save("06_calc1_settler.png")


def plate_calc2():
    p = Plate(7, 3, "Worked example 2: chemicals and sludge",
              "What the operator has to supply and remove each day.")
    rows = [
        ("Alum dose", [("a", "30 mg/L, typical for turbid water; confirm by jar test")]),
        ("Alum use", [("n", "30 g/m³ × 15 m³/d ="), ("c", "450 g/day"), ("n", "≈ 13.5 kg/month")]),
        ("Floc solids", [("m", r"Al$_2$(SO$_4$)$_3$·14H$_2$O  $\rightarrow$  2 Al(OH)$_3$,  156/594 = 0.26"), ("r", "8")]),
        ("From alum", [("n", "0.26 × 30 mg/L ="), ("c", "7.9 mg/L")]),
        ("Flood load", [("a", "200 mg/L suspended solids, 95% captured")]),
        ("Dry sludge", [("n", "(190 + 7.9) g/m³ × 15 m³/d ="), ("c", "3.0 kg/day")]),
        ("Draw-off", [("a", "2% solids")]),
        ("Wet sludge", [("n", "3.0 / 0.02 ="), ("c", "150 L/day"), ("n", "to the drying bed, daily")]),
    ]
    worked_table(p, rows, y0=350, rh=76, size=26)
    key_block(p, 1420, 350)
    note_block(p, 1420, 640, "For the operator", ["Two routine tasks:", "refill about 14 kg of", "alum a month, and open", "the sludge valve daily."])
    p.foot("Conceptual design  ·  calculated values are predictions, not test results")
    p.save("07_calc2_chemicals.png")


def plate_calc3():
    p = Plate(8, 3, "Worked example 3: slow sand filter area and headloss",
              "Kozeny-Carman shows the clean bed needs only centimetres of head, so gravity is enough.")
    mu, v, eps, phi, d, L = 0.84e-3, 0.2 / 3600, 0.40, 0.85, 0.25e-3, 0.8
    hl = 180 * mu * (1 - eps) ** 2 * v / (1000 * 9.81 * eps ** 3 * phi ** 2 * d ** 2)
    rows = [
        ("Rate range", [("n", "Slow sand filtration runs at 0.1 to 0.4 m/h"), ("r", "7")]),
        ("Design rate", [("a", "v = 0.2 m/h")]),
        ("Area", [("n", "A = Q / v = 0.625 / 0.2 ="), ("c", "3.1 m²"), ("n", "two beds, 1.25 × 1.25 m")]),
        ("Sand bed", [("a", "d = 0.25 mm,  ε = 0.40,  φ = 0.85,  L = 0.8 m")]),
        ("Equation", [("m", r"$h_L/L = 180\,\mu(1-\varepsilon)^2 v \,/\, \rho g \varepsilon^3 \phi^2 d^2$"), ("r", "8")]),
        ("Headloss", [("m", r"$h_L/L$"), ("n", f"= {hl:.3f}  →  clean bed hₗ ="), ("c", f"{hl * L * 100:.1f} cm")]),
        ("Head on hand", [("n", "1.0 m of water over the sand: more than 10× margin, no pump")]),
    ]
    worked_table(p, rows, y0=350, rh=84, size=26)
    key_block(p, 1420, 350)
    note_block(p, 1420, 640, "Maintenance", ["At about 1 m headloss,", "scrape the top 1 to 2 cm", "(schmutzdecke). The other", "bed carries the flow."])
    p.foot("Conceptual design  ·  calculated values are predictions, not test results")
    p.save("08_calc3_ssf.png")


# ---- 09 variables ----------------------------------------------------------
def plate_variables():
    p = Plate(9, 4, "What the operator controls, and what it costs",
              "Three variables, one trade-off each.")
    cols = [96, 470, 900, 1330]
    for x, h in zip(cols, ["Variable", "Too high", "Too low", "How it is set"]):
        p.label(x, 340, h, 18, color=INK2)
    p.rule(96, 1740, 360, lw=1.6, color=INK)
    rows = [
        ("Alum dose", ["Wasted alum, more sludge,", "lower pH, restabilised clay"], ["Small flocs that", "do not settle"], ["Jar test for", "each flood event"]),
        ("Flow rate", ["Upflow passes 0.93 m/h;", "flocs wash onto the sand"], ["Less water", "per day"], ["Valve capped at", "0.625 m³/h"]),
        ("Sand size", ["Particles pass through", "the bed"], ["Headloss rises as 1/d²;", "clogs sooner"], ["d ≈ 0.25 mm", "chosen"]),
    ]
    for i, (v, a, b, c) in enumerate(rows):
        y = 430 + i * 125
        p.t(96, y, v, 27, w="semi")
        for x, ls in zip(cols[1:], (a, b, c)):
            for k, s in enumerate(ls):
                p.t(x, y + k * 36, s, 23, color=INK if k == 0 else INK2)
        p.rule(96, 1740, y + 66)
    y = 860
    p.label(96, y, "Limits and uncertainty", 19, color=CYAN)
    p.rule(96, 1740, y + 18, lw=1.6, color=INK)
    lims = [[("a", "Floc size and density are assumed:"), ("n", "jar-test real Mat-y floodwater before building.")],
            [("b", "Removes particles and pathogens, not dissolved chemicals"), ("n", "such as fuel, pesticides or salt.")],
            [("n", "Colder water is more viscous and settles slower; the sand filter needs weeks to mature, so it runs year-round.")]]
    for i, segs in enumerate(lims):
        p.runs(96, y + 66 + i * 50, segs, 23)
    p.save("09_variables.png")


# ---- 10 feasibility ---------------------------------------------------------
def plate_feasibility():
    p = Plate(10, 5, "Built from local parts, run by the barangay",
              "The water association (BAWASA) or trained health workers operate it year-round.")
    blocks = [
        ("Operate", ["Daily: refill alum, open the", "sludge valve, read turbidity", "and chlorine. No power once", "the head tank is full."]),
        ("Source locally", ["Used 1,000 L IBC totes, hollow", "blocks, river sand and gravel,", "PVC pipe, alum from an agri-", "supply store, hypochlorite."]),
        ("Keep it safe", ["Gloves for alum and chlorine.", "Sludge is dried, then", "landfilled; nothing goes", "back to the river."]),
    ]
    for i, (h, ls) in enumerate(blocks):
        x = 96 + i * 560
        p.label(x, 340, h, 19)
        p.rule(x, x + 500, 360, lw=1.6, color=INK)
        for k, s in enumerate(ls):
            p.t(x, 410 + k * 40, s, 24, color=INK if k == 0 else INK2)
    y0 = 650
    p.label(96, y0, "Table 2   Measures of success", 19)
    p.rule(96, 1740, y0 + 20, lw=1.6, color=INK)
    cols = [96, 560, 900, 1260]
    for x, h in zip(cols, ["Measure", "Target", "Standard", "How it is checked"]):
        p.label(x, y0 + 64, h, 16, color=INK2)
    rows = [("Treated water turbidity", "≤ 5 NTU", "PNSDW 2017", "Turbidity tube, daily"),
            ("Free chlorine residual", "0.3 to 1.5 mg/L", "PNSDW 2017", "Test kit, daily"),
            ("Post-flood diarrhea cases", "Falling", "Health center log", "After each flood")]
    for i, r in enumerate(rows):
        y = y0 + 122 + i * 60
        for j, (x, s) in enumerate(zip(cols, r)):
            if j == 2 and s.startswith("PNSDW"):
                e = p.t(x, y, s, 24, color=INK)
                p.t(x + p.width(e) + 4, y - 9, "[6]", 15, color=CYAN, w="semi")
            else:
                p.t(x, y, s, 24, w="semi" if j == 0 else "normal", color=CYAN if j == 1 else INK)
        p.rule(96, 1740, y + 22)
    p.runs(96, 1010, [("b", "First test:"), ("n", "jar test with real floodwater, then a one-tote pilot, comparing turbidity in and out.")], 24)
    p.save("10_feasibility.png")


# ---- 11 references ------------------------------------------------------------
def plate_credits():
    p = Plate(11, None, "References and status")
    p.rule(96, 1740, 88, lw=1.6, color=INK)
    for i, s in enumerate(REFS):
        y = 330 + i * 64
        p.t(96, y, f"[{i + 1}]", 24, color=CYAN, w="semi")
        p.t(180, y, s, 24)
        p.rule(96, 1740, y + 24)
    p.ax.add_patch(Rectangle((0, 880), W, 200, fc=CYAN, ec="none"))
    p.t(96, 950, "Every performance value here is a calculated prediction from a conceptual design.", 28,
        w="semi", color="white")
    p.t(96, 1000, "Nothing has been built or tested. 3D model, drawings and charts: own work, Michael R. Vale.", 28, color="white")
    p.save("11_credits.png")


if __name__ == "__main__":
    for f in [plate_cover, plate_problem, plate_pfd, plate_stokes, plate_alternatives, plate_calc1,
              plate_calc2, plate_calc3, plate_variables, plate_feasibility, plate_credits]:
        f()
        print("ok", f.__name__)
