"""Stage 5: music bed and final mix.

The bed is synthesised here (slow warm chords, soft reverb), so it is original
and needs no licence or credit. It sits about 18 dB under the voice, ducks a
little further while someone is talking, and comes up for the end card.
Final mix: stereo 48 kHz, loudness-normalised to -16 LUFS, true peak -1.5 dBTP.
"""
import json, os, subprocess
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.environ.get("FFMPEG") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
SR = 48000
rng = np.random.default_rng(134)

T = json.load(open(os.path.join(HERE, "cache", "timeline.json")))
vo, _ = sf.read(os.path.join(HERE, "cache", "vo_master.wav"), dtype="float32")
N = len(vo)
t = np.arange(N) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# Am9 - Fmaj7 - C(add9) - G6, voiced low and close; 7 s per chord
CHORDS = [[45, 52, 59, 60, 64, 71], [41, 48, 57, 60, 64, 67], [48, 55, 62, 64, 67, 72], [43, 50, 59, 62, 64, 69]]
CHORD_LEN = 7.0


def pad():
    out = np.zeros((N, 2), np.float32)
    n_ch = int(np.ceil(N / SR / CHORD_LEN)) + 1
    env_len = int((CHORD_LEN + 3.0) * SR)
    e = np.ones(env_len)
    a = int(2.2 * SR)
    e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    e[-int(3.0 * SR):] = np.cos(np.linspace(0, np.pi / 2, int(3.0 * SR))) ** 2
    for k in range(n_ch):
        s0 = int(k * CHORD_LEN * SR)
        if s0 >= N:
            break
        s1 = min(N, s0 + env_len)
        tt = np.arange(s1 - s0) / SR
        for note in CHORDS[k % len(CHORDS)]:
            f = midi(note)
            amp = 0.9 if note < 50 else 0.55
            for ch, det in ((0, -4), (1, 4)):                 # cents of detune per side
                for p, pa in ((1, 1.0), (2, 0.28), (3, 0.08)):
                    ff = f * p * 2 ** (det / 1200)
                    ph = rng.uniform(0, 2 * np.pi)
                    vib = 0.0012 * np.sin(2 * np.pi * 0.17 * tt + ph)
                    out[s0:s1, ch] += (amp * pa * np.sin(2 * np.pi * ff * tt * (1 + vib) + ph) * e[:s1 - s0]).astype(np.float32)
    sos = butter(2, 1800, "low", fs=SR, output="sos")
    out = sosfiltfilt(sos, out, axis=0).astype(np.float32)
    # soft room: decaying noise impulse response
    ir_n = int(2.8 * SR)
    ir = rng.standard_normal((ir_n, 2)) * np.exp(-np.arange(ir_n) / (0.8 * SR))[:, None]
    ir = sosfiltfilt(butter(2, 2500, "low", fs=SR, output="sos"), ir, axis=0)
    wet = np.stack([fftconvolve(out[:, c], ir[:, c])[:N] for c in range(2)], 1)
    wet *= np.abs(out).max() / (np.abs(wet).max() + 1e-9)
    return (0.6 * out + 0.4 * wet).astype(np.float32)


def envelope(x, attack=0.03, release=0.45):
    """smoothed voice activity 0..1 for ducking"""
    hop = SR // 100
    n = len(x) // hop
    r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1))
    act = (20 * np.log10(r + 1e-9) > -40).astype(float)
    out = np.zeros(n)
    a_up, a_dn = 1 - np.exp(-1 / (attack * 100)), 1 - np.exp(-1 / (release * 100))
    for i in range(1, n):
        c = a_up if act[i] > out[i - 1] else a_dn
        out[i] = out[i - 1] + c * (act[i] - out[i - 1])
    return np.repeat(out, hop)[:len(x)] if n else np.zeros(len(x))


def main():
    meter = pyln.Meter(SR)
    music = pad()
    # level: voice-relative, then ducking, then the end-card swell and fades
    v_l = meter.integrated_loudness(vo[vo != 0] if (vo != 0).any() else vo)
    m_l = meter.integrated_loudness(music)
    music *= 10 ** ((v_l - 18 - m_l) / 20)
    duck = envelope(vo)
    duck = np.concatenate([duck, np.zeros(N - len(duck))])
    g = 1.0 - 0.35 * duck                               # extra -3.7 dB under speech
    end0 = T["total"] - T["end_card"]
    swell = np.clip((t - (end0 - 0.8)) / 1.5, 0, 1)
    g *= 1 + 1.4 * swell                                # up ~7.6 dB for the references card
    g *= np.clip(t / 2.0, 0, 1)                         # fade in
    g *= np.clip((T["total"] - t) / 3.0, 0, 1) ** 1.5   # fade out
    music *= g[:, None]

    mix = music + vo[:, None]
    # transition whooshes and chapter hits from sfx.py (Remotion cut), if built
    sfx_p = os.path.join(HERE, "cache", "sfx.wav")
    if os.path.exists(sfx_p) and os.environ.get("NO_SFX") != "1":
        sfx, _ = sf.read(sfx_p, dtype="float32")
        sfx = sfx[:N] if len(sfx) >= N else np.vstack([sfx, np.zeros((N - len(sfx), 2), np.float32)])
        mix = mix + sfx
        print("sfx added")
    # loudness to -16 LUFS, then a true-peak safe limiter pass in ffmpeg
    mix *= 10 ** ((-16.0 - meter.integrated_loudness(mix)) / 20)
    tmp = os.path.join(HERE, "cache", "mix_pre.wav")
    sf.write(tmp, mix, SR, subtype="FLOAT")
    out = os.path.join(HERE, "cache", "final_mix.wav")
    subprocess.run([FF, "-v", "error", "-y", "-i", tmp, "-af",
                    "alimiter=limit=0.84:attack=3:release=60:level=disabled,aresample=48000",
                    "-c:a", "pcm_s24le", out], check=True)
    f, _ = sf.read(out)
    print(f"voice {v_l:.1f} LUFS, final {meter.integrated_loudness(f):.1f} LUFS, peak {20*np.log10(np.abs(f).max()):.1f} dBFS, {len(f)/SR:.1f}s")
    sf.write(os.path.join(HERE, "cache", "music_only.wav"), music, SR, subtype="FLOAT")


if __name__ == "__main__":
    main()
