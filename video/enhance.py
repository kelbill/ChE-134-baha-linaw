"""Stage 1a: studio clean-up of every raw take.

1. WPE dereverberation (weighted prediction error, nara_wpe): removes the
   late echo of small tiled rooms without touching the direct voice.
2. MossFormer2_SE_48K (ClearerVoice-Studio): a masking speech enhancer that
   keeps the speaker's own voice and suppresses everything else, including
   distant singing/karaoke and music.
Output: cache/enh/<name>.wav (48 kHz float), same length as the input.
"""
import glob, os, sys
import numpy as np
import soundfile as sf
from nara_wpe.wpe import wpe
from nara_wpe.utils import stft, istft

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "cache", "enh")
os.makedirs(OUT, exist_ok=True)
SR = 48000


def dereverb(x):
    size, shift = 1024, 256
    Y = stft(x[None, :], size=size, shift=shift).transpose(2, 0, 1)   # (F, D, T)
    Z = wpe(Y, taps=12, delay=3, iterations=3, statistics_mode="full").transpose(1, 2, 0)
    z = istft(Z, size=size, shift=shift)[0][: len(x)]
    return np.pad(z, (0, max(0, len(x) - len(z)))).astype(np.float32)


def main(names):
    from clearvoice import ClearVoice
    cv = ClearVoice(task="speech_enhancement", model_names=["MossFormer2_SE_48K"])
    tmp = os.path.join(OUT, "_in.wav")
    for n in names:
        x, sr = sf.read(os.path.join(HERE, "cache", "wav", n + ".wav"), dtype="float32")
        assert sr == SR
        d = dereverb(x)
        peak = max(1e-6, float(np.abs(d).max()))
        sf.write(tmp, d / peak * 0.9, SR, subtype="PCM_16")
        y = np.asarray(cv(input_path=tmp, online_write=False)).squeeze().astype(np.float32)
        y = y[: len(x)] * peak / 0.9
        sf.write(os.path.join(OUT, n + ".wav"), np.pad(y, (0, len(x) - len(y))), SR, subtype="FLOAT")
        print("ok", n, flush=True)


if __name__ == "__main__":
    names = sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(os.path.join(HERE, "cache", "wav", "*.wav")))
                             if not os.path.basename(f).startswith(("Intro_V2", "Outro."))]
    main([n for n in names if n not in ("Intro_V2", "Outro")])
