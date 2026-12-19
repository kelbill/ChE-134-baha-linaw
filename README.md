# Baha-Linaw: ChE 134 final project

A flood-resilient post-flood water station for Barangay Mat-y, Miag-ao, Iloilo, presented as a 3 to 5 minute pitch video for ChE 134 Particle Technology at UP Visayas.

## Layout

| Path | What it holds |
|---|---|
| `SCRIPT - ChE 134 Pitch.md` | Narration and on-screen text. The single source of truth for every number. |
| `CAD/` | SketchUp model (`Baha_Linaw_Station.skp`) and the Ruby export script |
| `visuals/make_slides.py` | Generates the 11 slide plates (1920x1080 PNG) |
| `visuals/*.png` | Current plates; `visuals/v1_old/` keeps the first design |
| `visuals/cad/` | CAD stills, orbit and flood-rise frames and MP4s |
| `assets/fonts/` | Public Sans and Archivo Narrow (SIL Open Font License) |
| `PRODUCT.md`, `.impeccable/` | Design brief and direction used for the plates |
| `video/` | Scripts that edit the pitch video from the raw recordings in `clips/` |

## Rebuild the slides

```
pip install matplotlib pillow
python visuals/make_slides.py
```

## Rebuild the video

Raw recordings go in `clips/` (not tracked). Then, from `video/`:

```
pip install faster-whisper noisereduce opencv-python pyloudnorm soundfile scipy imageio-ffmpeg
python transcribe.py     # word timings for every take
python audio.py          # denoise, EQ, de-ess, compress, trim
python timeline.py       # cuts, 0.3 fix, time-stretch to fit 5:00, voice master
python cam.py            # stabilise, reframe and grade the face cam
PLATE_DPI=200 PLATE_OUT=video/cache/plates4k python ../visuals/make_slides.py   # run from repo root
python compose.py        # picture: camera moves on plates, CAD, face cam, overlays
python mix.py            # music bed and loudness-normalised mix
python subs.py           # subtitles
python master.py         # out/Baha-Linaw_ChE134_pitch.mp4
```

## Working on this repo

- `main` always holds a working, presentable state.
- Each change goes on its own branch (`feat/`, `fix/`, `docs/`, `chore/`) and reaches `main` through a pull request.
- Commit messages follow Conventional Commits, for example `feat(slides): redraw process schematic`.
- Raw video footage stays out of git (see `.gitignore`); only final exports are committed.
