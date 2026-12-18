"""Builds the 1920x1080 slide visuals for the Baha-Linaw pitch video.

Run:  python visuals/make_slides.py   (outputs PNGs into visuals/)
All numbers here match SCRIPT - ChE 134 Pitch.md (verified separately).
"""
import os
import math
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Rectangle

OUT = os.path.dirname(os.path.abspath(__file__))
W, H = 1920, 1080

BG = "#F5F7FA"
INK = "#1B2A3A"
MUTED = "#5B6B7C"
ACCENT = "#1E6FB8"
WATER = "#3C8DD8"
LIT = "#2F6FDB"      # literature
ASM = "#D99A00"      # assumption
CALC = "#2E9E5B"     # calculated / predicted
WARN = "#C8462F"
CARD = "#FFFFFF"
LINE = "#D5DDE6"

plt.rcParams["font.family"] = "Segoe UI"
plt.rcParams["mathtext.fontset"] = "dejavusans"


def canvas(title=None, kicker=None):
    fig = plt.figure(figsize=(W / 100, H / 100), dpi=100)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(0, H)
    ax.axis("off")
    fig.patch.set_facecolor(BG)
    ax.add_patch(Rectangle((0, 0), 18, H, color=ACCENT, lw=0))
    if kicker:
        ax.text(90, 990, kicker.upper(), fontsize=17, color=ACCENT, weight="bold")
    if title:
        ax.text(90, 925, title, fontsize=40, color=INK, weight="bold", va="center")
    return fig, ax


def card(ax, x, y, w, h, fc=CARD, ec=LINE, lw=1.5, r=18):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle=f"round,pad=0,rounding_size={r}",
                                fc=fc, ec=ec, lw=lw))


def pill(ax, x, y, label, color, fs=14):
    t = ax.text(x, y, f" {label} ", fontsize=fs, color="white", weight="bold", va="center",
                bbox=dict(boxstyle="round,pad=0.35,rounding_size=0.8", fc=color, ec="none"))
    return t


def legend_tags(ax, x=1180, y=990):
    pill(ax, x, y, "LITERATURE", LIT)
    pill(ax, x + 205, y, "ASSUMPTION", ASM)
    pill(ax, x + 425, y, "CALCULATED (predicted)", CALC)


def save(fig, name):
    fig.savefig(os.path.join(OUT, name), dpi=100, facecolor=fig.get_facecolor())
    plt.close(fig)


# ---------------------------------------------------------------- 01 title
def slide_title():
    fig, ax = canvas()
    ax.add_patch(Rectangle((0, 0), W, H, color="#0F2740", lw=0))
    # stylised water lines
    for i, a in enumerate([0.10, 0.07, 0.05]):
        xs = [x for x in range(0, W + 20, 20)]
        ys = [190 + i * 55 + 18 * math.sin(x / 140 + i) for x in xs]
        ax.fill_between(xs, 0, ys, color="#3C8DD8", alpha=a + 0.05, lw=0)
    ax.text(W / 2, 640, "BAHA-LINAW", fontsize=96, color="white", weight="bold", ha="center")
    ax.text(W / 2, 545, "A flood-resilient barangay water station built on particle technology",
            fontsize=30, color="#CFE3F7", ha="center")
    ax.text(W / 2, 470, "Barangay Mat-y, Miag-ao, Iloilo", fontsize=26, color="#8FB8E0", ha="center")
    ax.text(W / 2, 395, "Coagulation  ·  Gravity sedimentation (Stokes' law)  ·  Slow sand filtration",
            fontsize=20, color="#8FB8E0", ha="center")
    ax.text(W / 2, 90, "ChE 134 Particle Technology  ·  Final Project Pitch  ·  UP Visayas",
            fontsize=18, color="#6F93B8", ha="center")
    save(fig, "01_title.png")


# ---------------------------------------------------------------- 02 problem
def slide_problem():
    fig, ax = canvas("When the flood comes, so does dirty water", "The problem and the people")
    stats = [
        ("54", "barangays in Miag-ao hit by\nflash floods in 2021 when three\nrivers overflowed", "Panay News, 2021", LIT),
        ("~2,000", "residents of Barangay Mat-y,\nmostly on deep wells, hand\npumps and springs", "Mat-y barangay profile", LIT),
        ("Weeks", "after big floods, DOH sees\nleptospirosis spikes; diarrhea\nrisk rises in evacuation centers", "DOH via Philstar 2026; CDC EID", LIT),
    ]
    x = 90
    for big, txt, src, c in stats:
        card(ax, x, 430, 560, 400)
        ax.text(x + 40, 735, big, fontsize=66, color=ACCENT, weight="bold", va="center")
        ax.text(x + 40, 615, txt, fontsize=21, color=INK, va="center", linespacing=1.35)
        ax.text(x + 40, 470, "Source: " + src, fontsize=14, color=MUTED, style="italic")
        x += 595
    card(ax, 90, 120, 1740, 250, fc="#EAF2FB", ec="#BFD6EE")
    ax.text(130, 315, "Why current practice falls short", fontsize=22, color=INK, weight="bold")
    ax.text(130, 255, "•  Boiling kills germs but leaves the mud, and costs fuel        "
                      "•  Bottled water relief is slow and expensive", fontsize=19, color=INK)
    ax.text(130, 205, "•  Household filters clog fast in very turbid floodwater        "
                      "•  Many simply drink untreated well or spring water", fontsize=19, color=INK)
    pill(ax, 130, 152, "ASSUMPTION", ASM, fs=13)
    ax.text(300, 152, "Design basis:  2,000 people × 7.5 L/person·day (drinking + cooking, Sphere)  =  15 m³/day",
            fontsize=19, color=INK, va="center", weight="bold")
    save(fig, "02_problem.png")


# ---------------------------------------------------------------- 03 PFD
def slide_pfd():
    fig, ax = canvas("Process flow diagram", "The proposed solution")
    legend_tags(ax)
    y = 600
    units = [
        (70, "Raw water\nwell / pump", "#7A8B99"),
        (330, "Head tank\n1,000 L\n(elevated)", "#2C6CB0"),
        (590, "Flocculation\ndrum 200 L\n~20 min", "#2C6CB0"),
        (850, "Upflow settlers\n2 × IBC tote\n1.2 m² each", ACCENT),
        (1110, "Slow sand\nfilters 2 × 1.56 m²\n0.2 m/h", "#B08A3E"),
        (1370, "Chlorine\ncontact", "#C9A400"),
        (1630, "Clear water\ntank 1,000 L\n+ faucets", "#2C6CB0"),
    ]
    bw, bh = 220, 170
    for x, label, c in units:
        card(ax, x, y, bw, bh, fc=c, ec=c)
        ax.text(x + bw / 2, y + bh / 2, label, fontsize=17, color="white", ha="center", va="center",
                weight="bold", linespacing=1.25)
    for i in range(len(units) - 1):
        x1 = units[i][0] + bw
        x2 = units[i + 1][0]
        ax.add_patch(FancyArrowPatch((x1 + 4, y + bh / 2), (x2 - 4, y + bh / 2), arrowstyle="-|>",
                                     mutation_scale=26, lw=3, color=INK))
    # chemical inputs
    def down_arrow(x, label, color):
        ax.add_patch(FancyArrowPatch((x, 820), (x, y + bh + 6), arrowstyle="-|>", mutation_scale=22,
                                     lw=2.5, color=color, linestyle="--"))
        ax.text(x, 832, label, fontsize=16, color=color, ha="center", weight="bold")
    down_arrow(570, "Alum drip (30 mg/L, jar-test)", ASM)
    down_arrow(1480, "Hypochlorite drip", "#B38F00")
    # stream labels
    ax.text(200, y - 40, "Q = 0.625 m³/h\n100–300 NTU", fontsize=14, color=MUTED, ha="center")
    ax.text(980, y - 40, "upflow 0.52 m/h\n< floc v_s 1.87 m/h", fontsize=14, color=CALC, ha="center",
            weight="bold")
    ax.text(1240, y - 40, "target influent\n< 20 NTU", fontsize=14, color=LIT, ha="center")
    ax.text(1740, y - 40, "< 5 NTU\nfree Cl 0.3–1.5 mg/L", fontsize=14, color=LIT, ha="center")
    # residuals
    card(ax, 830, 200, 260, 140, fc="#6B5440", ec="#6B5440")
    ax.text(960, 270, "Sludge drying bed\n~150 L/day wet sludge", fontsize=16, color="white",
            ha="center", va="center", weight="bold")
    ax.add_patch(FancyArrowPatch((960, y - 75), (960, 345), arrowstyle="-|>", mutation_scale=22,
                                 lw=2.5, color="#6B5440"))
    ax.text(975, 470, "bottom valve,\ndaily", fontsize=14, color="#6B5440")
    card(ax, 1090 + 60, 200, 300, 140, fc="#9C8253", ec="#9C8253")
    ax.text(1300, 270, "Schmutzdecke scraping\nsand washed + reused", fontsize=16, color="white",
            ha="center", va="center", weight="bold")
    ax.add_patch(FancyArrowPatch((1220, y - 75), (1260, 345), arrowstyle="-|>", mutation_scale=22,
                                 lw=2.5, color="#9C8253"))
    ax.text(810, 270, "Dried cake →\nsanitary landfill / fill\n(never the river)  ", fontsize=16,
            color=INK, linespacing=1.3, ha="right", va="center")
    ax.text(90, 110, "Everything after the head tank flows by gravity.  Treatment units sit on a +1.5 m platform, "
                     "above the assumed 1.0 m design flood.", fontsize=18, color=INK, style="italic")
    save(fig, "03_pfd.png")


# ---------------------------------------------------------------- 04 Stokes
def stokes(d, drho, mu=0.84e-3, g=9.81):
    return g * drho * d ** 2 / (18 * mu)


def slide_stokes():
    fig, ax = canvas("Why coagulate first? Stokes' law", "The engineering principle")
    card(ax, 90, 560, 780, 300)
    ax.text(480, 770, r"$v_s = \dfrac{g\,(\rho_p-\rho_w)\,d^{2}}{18\,\mu}$", fontsize=46, color=INK,
            ha="center", va="center")
    ax.text(480, 630, r"valid for  $Re = \rho\, v_s\, d/\mu < 1$", fontsize=22, color=MUTED, ha="center")
    ax.text(110, 500, "Settling speed scales with d²:", fontsize=24, color=INK, weight="bold")
    ax.text(110, 445, "make the particle 100× bigger  →  up to 10,000× faster", fontsize=22, color=ACCENT)
    ax.text(110, 395, "Coagulation (alum neutralises surface charge)\n+ flocculation (gentle mixing, collisions)\n"
                      "turns micron-sized clay/silt into ~200 µm flocs.", fontsize=19, color=INK, linespacing=1.4, va="top")
    ax.text(110, 150, "Source: Stokes' law, McCabe, Smith & Harriott, Unit Operations of Chemical Engineering.\n"
                      "Particle sizes and densities are ASSUMPTIONS; velocities are CALCULATED.",
            fontsize=14, color=MUTED, style="italic", linespacing=1.4)
    # bar chart (log)
    cases = [("Clay\n1 µm", 1e-6, 1650), ("Silt\n5 µm", 5e-6, 1650), ("Alum floc\n200 µm", 200e-6, 20)]
    vals = [stokes(d, r) * 3600 for _, d, r in cases]
    bax = fig.add_axes([0.53, 0.17, 0.42, 0.62])
    bax.set_facecolor(CARD)
    cols = ["#B5651D", "#D08C4A", ACCENT]
    bars = bax.bar([c[0] for c in cases], vals, color=cols, width=0.55)
    bax.set_yscale("log")
    bax.set_ylim(1e-3, 20)
    bax.axhline(0.52, color=WARN, lw=2.5, ls="--")
    bax.text(0.5, 0.62, "upflow velocity in settler = 0.52 m/h", color=WARN, fontsize=15, ha="center",
             va="bottom", weight="bold")
    for b, v in zip(bars, vals):
        bax.text(b.get_x() + b.get_width() / 2, v * 1.25, f"{v:.3g} m/h", ha="center", fontsize=16,
                 color=INK, weight="bold")
    bax.set_ylabel("Settling velocity, m/h (log scale)", fontsize=16, color=INK)
    bax.tick_params(labelsize=15, colors=INK)
    for s in ["top", "right"]:
        bax.spines[s].set_visible(False)
    bax.set_title("Only the flocs settle faster than the water rises", fontsize=18, color=INK, pad=12)
    save(fig, "04_stokes.png")


# ---------------------------------------------------------------- 05 alternatives
def slide_alternatives():
    fig, ax = canvas("Why settling + slow sand filtration?", "Choosing the operation")
    rows = [
        ("Option", "Handles fine clay?", "Needs power?", "Local O&M?", "Verdict"),
        ("Coag. + gravity settling + SSF", "Yes (after flocculation)", "No (gravity)", "Simple", "SELECTED"),
        ("Hydrocyclone / centrifuge", "No: cut size too coarse", "Yes, continuous", "Pumps, spares", "Rejected"),
        ("Direct slow sand filtration", "Clogs in days at >20 NTU", "No", "Frequent scraping", "Rejected alone"),
        ("Household ceramic filters", "Clogs fast", "No", "Per-household cost", "Backup only"),
        ("Bottled water relief", "n/a", "Logistics", "Not sustainable", "Stop-gap"),
    ]
    xs = [90, 600, 1000, 1290, 1600]
    y = 810
    for i, r in enumerate(rows):
        hdr = i == 0
        sel = i == 1
        card(ax, 80, y - 40, 1760, 85, fc=(INK if hdr else ("#E3F3EA" if sel else CARD)),
             ec=(INK if hdr else (CALC if sel else LINE)), lw=2 if sel else 1.2, r=12)
        for j, (x, t) in enumerate(zip(xs, r)):
            col = "white" if hdr else (CALC if (sel and j == 4) else (WARN if j == 4 and "Rejected" in t else INK))
            ax.text(x + 20, y, t, fontsize=19 if not hdr else 18, color=col, va="center",
                    weight="bold" if (hdr or j in (0, 4)) else "normal")
        y -= 110
    ax.text(90, 90, "Power often fails after typhoons: the selected train needs a pump only to fill the head tank.",
            fontsize=19, color=INK, style="italic")
    save(fig, "05_alternatives.png")


# ---------------------------------------------------------------- calc slides
def line(ax, y, tag, text, fs=21, color=INK, weight="normal"):
    if tag:
        pill(ax, 110, y, {"L": "LIT", "A": "ASSUME", "C": "CALC"}[tag], {"L": LIT, "A": ASM, "C": CALC}[tag], fs=12)
    ax.text(230, y, text, fontsize=fs, color=color, va="center", weight=weight)


def slide_calc1():
    fig, ax = canvas("Calc 1: Sizing the settler (Stokes' law + overflow rate)", "Quantitative design")
    legend_tags(ax)
    card(ax, 90, 90, 1740, 780)
    v = stokes(200e-6, 20)
    re = 1000 * v * 200e-6 / 0.84e-3
    y = 815
    items = [
        ("A", r"Flow:  Q = 2,000 people × 7.5 L/p·d = 15 m³/d = 0.625 m³/h = 1.74×10$^{-4}$ m³/s"),
        ("L", r"Water at 28 °C:  μ = 0.84×10$^{-3}$ Pa·s ;  ρ = 1000 kg/m³ ;  g = 9.81 m/s²"),
        ("A", r"Alum floc:  d = 200 µm ,  ρ$_p$ − ρ$_w$ = 20 kg/m³  (flocs are mostly water)"),
        ("C", r"$v_s = g\,\Delta\rho\, d^2/18\mu$ = (9.81)(20)(2×10$^{-4}$)² / [18(0.84×10$^{-3}$)] = "
              + f"{v:.2e}".replace("e-04", r"×10$^{-4}$") + " m/s = 1.87 m/h"),
        ("C", f"Check:  Re = ρ v d / μ = {re:.2f}  < 1   →  Stokes regime valid"),
        ("A", r"Safety factor 2  →  max overflow rate  $v_o$ = 1.87/2 ≈ 0.93 m/h"),
        ("C", r"Required area:  A = Q / $v_o$ = 0.625 / 0.93 = 0.67 m²"),
        ("C", r"Chosen: 1 IBC tote = 1.2 m²  →  actual upflow 0.52 m/h  (SF ≈ 3.6);  HRT ≈ 1.4 h"),
        ("C", r"Unflocculated silt (5 µm, Δρ = 1650):  $v_s$ = 0.096 m/h < 0.52  →  washed out"),
    ]
    for tag, t in items:
        line(ax, y, tag, t, fs=21)
        y -= 75
    ax.text(230, 135, "Design decision: two totes in parallel, each able to carry the full flow, "
                      "so one can be desludged while the other runs.", fontsize=20, color=ACCENT, weight="bold")
    save(fig, "06_calc1_settler.png")


def slide_calc2():
    fig, ax = canvas("Calc 2: Chemicals and residuals", "Quantitative design")
    legend_tags(ax)
    card(ax, 90, 90, 1740, 780)
    y = 800
    items = [
        ("A", "Alum dose = 30 mg/L  (typical for turbid water; confirm by jar test)"),
        ("C", "Alum use = 30 g/m³ × 15 m³/d = 450 g/day  ≈ 13.5 kg/month"),
        ("L", r"Al$_2$(SO$_4$)$_3$·14H$_2$O (594 g/mol)  →  2 Al(OH)$_3$ (2 × 78 g/mol):  ratio 0.26"),
        ("C", r"Floc solids from alum = 0.26 × 30 = 7.9 mg/L"),
        ("A", "Design-flood suspended solids = 200 mg/L ;  95 % captured in settler"),
        ("C", "Dry sludge = (190 + 7.9) g/m³ × 15 m³/d ≈ 3.0 kg/day"),
        ("A", "Sludge drawn off at 2 % solids"),
        ("C", "Wet sludge = 3.0 / 0.02 ≈ 150 L/day  →  drained daily to the sand drying bed"),
    ]
    for tag, t in items:
        line(ax, y, tag, t, fs=22)
        y -= 82
    ax.text(230, 135, "Resource link: the alum supply (≈14 kg/month) and the daily sludge "
                      "draw-off are the operator's two routine tasks.", fontsize=20, color=ACCENT, weight="bold")
    save(fig, "07_calc2_chemicals.png")


def slide_calc3():
    fig, ax = canvas("Calc 3: Slow sand filter area and headloss (Kozeny–Carman)", "Quantitative design")
    legend_tags(ax)
    card(ax, 90, 90, 1740, 780)
    mu, v, eps, phi, d, L = 0.84e-3, 0.2 / 3600, 0.40, 0.85, 0.25e-3, 0.8
    hl = 180 * mu * (1 - eps) ** 2 * v / (1000 * 9.81 * eps ** 3 * phi ** 2 * d ** 2)
    y = 800
    items = [
        ("L", "Slow sand filtration rate 0.1–0.4 m/h  (Huisman & Wood, WHO 1974)"),
        ("A", "Design filtration rate  v = 0.2 m/h"),
        ("C", "Area:  A = Q / v = 0.625 / 0.2 = 3.1 m²  →  2 beds of 1.25 m × 1.25 m"),
        ("A", "Sand d = 0.25 mm ,  ε = 0.40 ,  sphericity φ = 0.85 ,  bed depth L = 0.8 m"),
        ("L", r"$\dfrac{h_L}{L} = \dfrac{180\,\mu\,(1-\varepsilon)^2\, v}{\rho\, g\, \varepsilon^3\, \phi^2\, d^2}$"),
        ("C", f"$h_L/L$ = {hl:.3f}   →   clean-bed headloss $h_L$ = {hl * L * 100:.1f} cm"),
        ("C", "1.0 m of water above the sand gives > 10× margin  →  gravity is enough, no pump"),
    ]
    for tag, t in items:
        line(ax, y, tag, t, fs=22 if "dfrac" not in t else 26)
        y -= 90 if "dfrac" not in t else 105
    ax.text(230, 135, "At ~1 m headloss, scrape the top 1–2 cm (schmutzdecke); "
                      "the second bed carries the flow meanwhile.", fontsize=20, color=ACCENT, weight="bold")
    save(fig, "08_calc3_ssf.png")


# ---------------------------------------------------------------- 09 variables
def slide_variables():
    fig, ax = canvas("Design variables, trade-offs and limits", "Design decisions")
    cards = [
        ("Coagulant dose", "Too low → small flocs, poor settling.\nToo high → wasted alum, restabilised\nparticles, more sludge, lower pH.\nSet by jar test per flood event."),
        ("Flow rate / overflow rate", "Higher Q raises upflow velocity.\nAbove ~0.93 m/h flocs are washed\nout to the sand filter and it clogs.\nOperator caps flow with a valve."),
        ("Sand size", "Finer sand → better removal but\nhigher headloss (~ 1/d²) and\nfaster clogging. Trade-off:\nd ≈ 0.25 mm chosen."),
    ]
    x = 90
    for t, body in cards:
        card(ax, x, 440, 560, 400)
        ax.text(x + 35, 785, t, fontsize=25, color=ACCENT, weight="bold")
        ax.text(x + 35, 640, body, fontsize=19, color=INK, va="center", linespacing=1.5)
        x += 595
    card(ax, 90, 110, 1740, 280, fc="#FBEDEA", ec="#EDC1B8")
    ax.text(130, 335, "Uncertainty and limitations", fontsize=24, color=WARN, weight="bold")
    ax.text(130, 270, "•  Floc size and density are assumed: settling speed may differ; jar test with real Mat-y floodwater first.",
            fontsize=19, color=INK)
    ax.text(130, 215, "•  Removes particles and pathogens, NOT dissolved chemicals (fuel, pesticides, salts).",
            fontsize=19, color=INK)
    ax.text(130, 160, "•  Temperature changes μ: colder water settles slower.   •  Sand filter needs weeks to mature: run it year-round.",
            fontsize=19, color=INK)
    save(fig, "09_variables.png")


# ---------------------------------------------------------------- 10 feasibility
def slide_feasibility():
    fig, ax = canvas("Can Mat-y run it?", "Humanitarian value and feasibility")
    cols = [
        ("Operate", "BAWASA / trained barangay health\nworkers. Daily: refill alum,\ndrain sludge, check turbidity\nand chlorine. Runs year-round."),
        ("Local materials", "Used 1,000 L IBC totes, hollow\nblocks, river sand and gravel,\nPVC pipe, alum from agri-supply,\ncalcium hypochlorite."),
        ("Safe + green", "Gloves for alum and chlorine.\nNo power needed after the head\ntank. Sludge dried and landfilled,\nnever dumped in the river."),
    ]
    x = 90
    for t, body in cols:
        card(ax, x, 450, 560, 390)
        ax.text(x + 35, 785, t, fontsize=26, color=ACCENT, weight="bold")
        ax.text(x + 35, 640, body, fontsize=19, color=INK, va="center", linespacing=1.5)
        x += 595
    card(ax, 90, 110, 1740, 290, fc="#E3F3EA", ec="#A9D8BC")
    ax.text(130, 345, "Measurable indicator of success", fontsize=24, color=CALC, weight="bold")
    ax.text(130, 285, "Treated water  ≤ 5 NTU  and  free chlorine 0.3–1.5 mg/L  (PNSDW 2017, DOH AO 2017-0010),  checked daily",
            fontsize=19, color=INK)
    ax.text(130, 230, "with a turbidity tube and a chlorine test kit.  Long term: fewer post-flood diarrhea cases at the health center.",
            fontsize=19, color=INK)
    ax.text(130, 160, "Simple test:  jar test with real floodwater  →  one-tote pilot run  →  compare in/out turbidity.",
            fontsize=19, color=INK, weight="bold")
    save(fig, "10_feasibility.png")


# ---------------------------------------------------------------- 11 credits
def slide_credits():
    fig, ax = canvas("Sources and notes", "Credits")
    src = [
        "Panay News (2021). Flood hits 54 Miag-ao brgys, leaves nearly P5-M damage.",
        "Barangay Mat-y profile: population and water sources (miagao.tripod.com).",
        "Philstar (Sept 2026) / Department of Health: leptospirosis case reports.  CDC Emerging Infectious Diseases (2026).",
        "Sphere Association (2018). The Sphere Handbook: water supply standards.",
        "DOH Administrative Order 2017-0010: Philippine National Standards for Drinking Water of 2017.",
        "Huisman, L. & Wood, W.E. (1974). Slow Sand Filtration. World Health Organization.",
        "McCabe, Smith & Harriott. Unit Operations of Chemical Engineering: Stokes' law, Kozeny–Carman equation.",
        "3D model: own work (SketchUp).  Diagrams and charts: own work.",
    ]
    y = 800
    for s in src:
        ax.text(110, y, "•  " + s, fontsize=20, color=INK)
        y -= 70
    card(ax, 90, 110, 1740, 150, fc="#FFF6DD", ec="#F0D58A")
    ax.text(130, 185, "All performance values are CALCULATED PREDICTIONS from a conceptual design.\n"
                      "Nothing shown here has been built or experimentally tested.",
            fontsize=21, color=INK, weight="bold", va="center", linespacing=1.4)
    save(fig, "11_credits.png")


if __name__ == "__main__":
    for f in [slide_title, slide_problem, slide_pfd, slide_stokes, slide_alternatives, slide_calc1,
              slide_calc2, slide_calc3, slide_variables, slide_feasibility, slide_credits]:
        f()
        print("ok", f.__name__)
