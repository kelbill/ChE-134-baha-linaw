# BAHA-LINAW: A Flood-Resilient Barangay Water Station
### ChE 134 Final Project, pitch script (target run time about 4:30)

**Format:** face cam for the intro and outro; voiceover for everything over slides, the process flow diagram, the CAD model and the calculation screens.
**Language:** Taglish.
**Pace:** about 140–150 words per minute. The narration below is about 690 words, which comes to roughly 4:30–4:45.

> **Recording tips**
> - Record each **SCENE separately**, as its own clip or with a 2-second pause between scenes. That makes editing much easier.
> - Scenes 4 to 8 are split into short **takes** (4A, 4B, ...), each about 5 to 15 seconds. Record them one at a time; I'll join them in the edit, so a mistake only costs you one take.
> - Keep the phone **horizontal (landscape)**, at eye level, facing a window for light, in a quiet room.
> - Read it in your own voice and rephrase anything that doesn't sound like you. The rubric wants the reasoning **"in your own words"**, so feel free to paraphrase.
> - You only need to be on camera for Scenes 1 and 9. For the other scenes, audio only is fine. You can keep the camera on anyway, and I'll decide whether to use a small corner bubble.
> - Words in **[brackets]** are notes for you or for me. Don't read them aloud.

---

## SCENE 1: Hook (0:00–0:25) · FACE CAM

**NARRATION:**
Kapag bumaha dito sa Miag-ao, hindi lang bahay ang nalulubog. Pati ang tubig na iniinom natin. In 2021, three rivers in Miag-ao overflowed and flash floods hit more than forty barangays. Pagkatapos ng baha, the water from wells and pumps turns brown and turbid, and the risk of waterborne disease goes up. My name is [NAME], and this is **Baha-Linaw**: a flood-resilient water station for Barangay Mat-y, built on particle technology.

**[EDIT: title card "BAHA-LINAW" + news clip headlines on screen, credited to Panay News 2021]**

---

## SCENE 2: The problem and the people (0:25–1:00) · VOICEOVER

**NARRATION:**
Our target community is Barangay Mat-y here in Miag-ao, just next to UP Visayas: about 2,000 people. Most households get their water from deep wells, hand pumps, and springs, and those are exactly the sources that floodwater contaminates. When floods hit, residents usually do one of three things. They boil water, which kills germs but doesn't remove the mud and costs fuel. They wait for bottled water relief, which is slow and expensive. Or, honestly, they just drink it. DOH reports leptospirosis spikes weeks after every major flood, and diarrhea outbreaks in evacuation centers are a known risk. So the problem is clear: walang malinis at sapat na tubig right when people need it most.

**[EDIT on screen: "Design basis (ASSUMPTION): ~2,000 people × 7.5 L/person/day for drinking + cooking (Sphere) = 15 m³/day". Credit: Sphere Handbook; DOH / Philstar 2026; Mat-y barangay profile]**

---

## SCENE 3: The proposed solution, PFD and CAD (1:00–1:45) · VOICEOVER

**NARRATION:**
Here's the system. Raw water is pumped up to an elevated head tank, and from there everything flows by gravity, so we don't need electricity once the tank is full. First, a small drip feeder adds alum, which is our coagulant. The water passes through a baffled drum where gentle mixing grows the tiny particles into bigger flocs. Next it goes up through two settling tanks made from recycled 1,000-liter IBC totes, where the flocs settle out. The clear water then passes through a slow sand filter, gets a small dose of chlorine, and goes to a storage tank with faucets.
Walang itatapon sa ilog. The sludge from the bottom of the settlers is drained to a sand drying bed, and the dry cake goes to the landfill. The whole station sits on a platform above the historical flood level.

**[EDIT: animated PFD, then a CAD walkthrough, with each unit highlighted as it's mentioned]**

---

## SCENE 4: Engineering principles (1:45–2:25) · VOICEOVER

Record each take on its own. Pause, look up, then start the next one. Re-do only the take you stumble on.

**Take 4A** (about 12 s)  
The core ChE 134 principle here is gravity sedimentation, governed by Stokes' law. A particle's settling velocity is proportional to the density difference and to the diameter squared.  
*On screen: Stokes' law equation (plate 4)*

**Take 4B** (about 13 s)  
That squared term is the key. Floodwater is full of fine silt and clay, a few microns or smaller, and those settle so slowly that they basically never leave the water.  
*On screen: clay and silt bars on the log chart*

**Take 4C** (about 11 s)  
Coagulation and flocculation make the particles bigger, and since velocity scales with d², even a hundred-fold increase in size gives us a ten-thousand-fold jump in settling speed.  
*On screen: alum floc bar; jar-test drawing*

**Take 4D** (about 12 s)  
Why not a cyclone or a centrifuge? These particles are too fine for a small hydrocyclone, and both need continuous power, which is exactly what fails during a typhoon.  
*On screen: alternatives table, hydrocyclone row (plate 5)*

**Take 4E** (about 11 s)  
And why not send the water straight to the sand filter? Muddy water would clog it in days. So settling first, then filtration, is the right pairing.  
*On screen: alternatives table, selected row*

**[EDIT: Stokes' law equation, the d² animation, and a comparison table of the alternatives]**

---

## SCENE 5: Quantitative design, Calc 1 (narrated in full) (2:25–3:20) · VOICEOVER

Record each take on its own. Pause, look up, then start the next one. Re-do only the take you stumble on.

**Take 5A** (about 15 s)  
Let me walk you through the main calculation. Our flow rate is 15 cubic meters per day, enough for drinking and cooking water for all of Mat-y, or 0.625 cubic meters per hour, running 24 hours.  
*On screen: calc 1, line 1 (plate 6)*

**Take 5B** (about 15 s)  
Using Stokes' law at 28 degrees Celsius, I assume a typical alum floc that is 200 microns across with an effective density only 20 kg per cubic meter heavier than water, because flocs are mostly water.  
*On screen: calc 1, lines 2–3*

**Take 5C** (about 10 s)  
That gives a settling velocity of about 1.9 meters per hour. The Reynolds number is 0.12, below 1, so Stokes' law is valid.  
*On screen: calc 1, lines 4–5*

**Take 5D** (about 12 s)  
Applying a safety factor of 2, the maximum overflow rate is about 0.9 meters per hour, so the required area is Q over v, or 0.67 square meters.  
*On screen: calc 1, lines 6–7*

**Take 5E** (about 10 s)  
One IBC tote gives 1.2 square meters, which brings the actual upflow velocity down to 0.52 meters per hour, comfortably below the floc settling speed.  
*On screen: calc 1, line 8; CAD settler close-up*

**Take 5F** (about 14 s)  
Compare that with silt that hasn't been coagulated: at 5 microns it settles at only 0.1 meters per hour, so it gets carried out of the tank. That's why the coagulation step is not optional.  
*On screen: calc 1, line 9*

**Take 5G** (about 7 s)  
We use **two** totes in parallel so one can be drained of sludge while the other keeps running.  
*On screen: CAD: the two IBC settlers*

**[EDIT: full calc screen with the status key: assumption / literature / calculated]**

---

## SCENE 6: Calcs 2 & 3 (shown on screen, brief narration) (3:20–3:45) · VOICEOVER

Record each take on its own. Pause, look up, then start the next one. Re-do only the take you stumble on.

**Take 6A** (about 18 s)  
For resources: at an assumed alum dose of 30 milligrams per liter, which we'd confirm with a jar test, we need about 450 grams of alum a day, and we produce about 3 kilograms of dry sludge a day at a design turbidity load.  
*On screen: calc 2 (plate 7)*

**Take 6B** (about 10 s)  
For the slow sand filter, at a filtration rate of 0.2 meters per hour we need about 3.1 square meters, split into two beds.  
*On screen: calc 3, lines 1–3 (plate 8)*

**Take 6C** (about 9 s)  
Kozeny–Carman gives a clean-bed headloss of only about 9 centimeters, so gravity alone is enough. No pump is needed for filtration.  
*On screen: calc 3, lines 5–7*

**[EDIT: Calc 2 and Calc 3 screens]**

---

## SCENE 7: Design variables and limitations (3:45–4:10) · VOICEOVER

Record each take on its own. Pause, look up, then start the next one. Re-do only the take you stumble on.

**Take 7A** (about 11 s)  
There are three variables the operator controls. One, the coagulant dose: too little gives small flocs, and too much wastes alum and can restabilize the particles.  
*On screen: variables table, alum row (plate 9)*

**Take 7B** (about 14 s)  
Two, the flow rate: push it higher and the overflow rate exceeds the floc settling speed. Three, the sand size: finer sand filters better but raises the headloss, and that is a trade-off.  
*On screen: variables table, flow and sand rows*

**Take 7C** (about 9 s)  
The biggest uncertainty is the floc size and density, since I assumed them, so a jar test with real floodwater comes first.  
*On screen: limits list, line 1*

**Take 7D** (about 9 s)  
And one honest limitation: this system removes particles and pathogens, but not dissolved chemicals like fuel or pesticides. Hindi siya magic.  
*On screen: limits list, line 2*

---

## SCENE 8: Humanitarian value and feasibility (4:10–4:35) · VOICEOVER

Record each take on its own. Pause, look up, then start the next one. Re-do only the take you stumble on.

**Take 8A** (about 14 s)  
The station runs year-round, so the sand filter's biological layer is already mature when the flood comes. It can be operated by the barangay's existing water association (BAWASA) or by trained barangay health workers.  
*On screen: feasibility, Operate (plate 10)*

**Take 8B** (about 7 s)  
Everything is local: used IBC totes, hollow blocks, river sand, PVC pipes, and alum from any agri-supply store.  
*On screen: feasibility, Source locally; CAD overview*

**Take 8C** (about 17 s)  
The success indicator is simple: treated water below 5 NTU and a free chlorine residual of 0.3 to 1.5 milligrams per liter, both from the Philippine National Standards for Drinking Water, checked daily with a turbidity tube and a chlorine test kit.  
*On screen: Table 2, measures of success*

**Take 8D** (about 7 s)  
Over the long term, we'd track whether diarrhea cases at the health center drop after floods.  
*On screen: Table 2, last row*

---

## SCENE 9: Closing (4:35–4:50) · FACE CAM

**NARRATION:**
So, with a few totes, some sand, and Stokes' law, Barangay Mat-y can have clean water even after a flood. The next step is a jar test and a pilot run with real floodwater. Salamat, and let's make malinis na tubig the first thing that comes back after the baha.

**[EDIT: end card with source credits]**

---
---

# ON-SCREEN CALCULATION SHEETS (for the editor, not to be read aloud)
Tags: 🟦 LITERATURE · 🟨 ASSUMPTION · 🟩 CALCULATED (predicted, not tested)

### Calc 1: Settler sizing (Stokes' law + overflow rate)
- 🟨 Q = ~2,000 people × 7.5 L/p/d (drinking + cooking) = 15 m³/day = 0.625 m³/h = 1.74 × 10⁻⁴ m³/s
- 🟦 μ (water, 28 °C) ≈ 0.84 × 10⁻³ Pa·s; g = 9.81 m/s²
- 🟨 Floc: d = 200 µm, Δρ = 20 kg/m³ (porous alum floc)
- v_s = g·Δρ·d² / (18μ) = 🟩 **5.19 × 10⁻⁴ m/s = 1.87 m/h**
- Re = ρ v d / μ = 🟩 **0.12 < 1 → Stokes regime is valid**
- 🟨 Safety factor 2 → v_o,max ≈ 0.93 m/h
- A_req = Q / v_o = 0.625 / 0.93 = 🟩 **0.67 m²**
- Chosen: 1 IBC tote (1.2 m² footprint) → v_up = 🟩 **0.52 m/h** (actual SF ≈ 3.6); **2 totes in parallel** for redundancy
- HRT (0.85 m³ effective per tote) = 🟩 **1.4 h** with one tote, about 2.7 h with both
- Comparison (no coagulant), 🟨 silt 5 µm, Δρ = 1650 kg/m³ → v_s = 🟩 **0.096 m/h < 0.52**, so it is carried out. Clay at 1 µm settles at 0.004 m/h.

### Calc 2: Chemical use and residuals
- 🟨 Alum dose = 30 mg/L (to confirm by jar test)
- Alum use = 30 g/m³ × 15 m³/d = 🟩 **450 g/day (≈13.5 kg/month)**
- 🟦 Al₂(SO₄)₃·14H₂O (594 g/mol) → 2 Al(OH)₃ (156 g/mol) → 7.9 mg/L floc solids
- 🟨 Design-flood TSS = 200 mg/L, 95% removal
- Dry sludge = (190 + 7.9) g/m³ × 15 m³/d = 🟩 **≈ 3.0 kg/day**; at 🟨 2% solids, about **150 L/day of wet sludge** → bottom valve → sand drying bed

### Calc 3: Slow sand filter area + Kozeny–Carman headloss
- 🟦 SSF filtration rate 0.1–0.4 m/h → 🟨 use 0.2 m/h
- A = Q / v = 0.625 / 0.2 = 🟩 **3.1 m² → 2 beds of 1.25 m × 1.25 m**
- 🟨 Sand d = 0.25 mm, ε = 0.40, φ = 0.85, bed depth L = 0.8 m
- h/L = 180 μ (1−ε)² v / (ρ g ε³ φ² d²) = 🟩 **0.107**
- Clean-bed headloss h = 🟩 **≈ 0.085 m (≈ 9 cm)**; scrape the schmutzdecke when headloss reaches about 1 m of the available supernatant head

### Target water quality
- 🟦 PNSDW 2017 (DOH AO 2017-0010): turbidity ≤ 5 NTU; free residual chlorine 0.3–1.5 mg/L
- 🟦 SSF influent should be below about 20 NTU, so the settler is what makes the filter work

---

# SOURCE CREDITS (end card + small captions)
- Panay News (2021): "Flood hits 54 Miag-ao brgys, leaves nearly P5-M damage"
- Barangay Mat-y profile: population and water sources (verify against PSA 2020)
- Philstar (Sept 2026) / DOH: leptospirosis case counts
- Sphere Handbook (2018): water for drinking + cooking ≈ 5.5–9 L/person/day (15 L total basic need)
- DOH AO 2017-0010: Philippine National Standards for Drinking Water 2017
- Huisman & Wood (1974), *Slow Sand Filtration*, WHO
- Stokes' law and the Kozeny–Carman equation: McCabe, Smith & Harriott, *Unit Operations of Chemical Engineering*
- All performance values are **calculated predictions** and have not been tested.
