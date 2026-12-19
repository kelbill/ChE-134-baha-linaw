"""Transcribe every decoded clip with word timestamps -> cache/transcripts.json"""
import json, glob, os, sys
from faster_whisper import WhisperModel
import soundfile as sf
from scipy.signal import resample_poly
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
model = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else "small", device="cpu", compute_type="int8")
out = {}
for f in sorted(glob.glob(os.path.join(HERE, "cache", "wav", "*.wav"))):
    x, sr = sf.read(f, dtype='float32')
    x = resample_poly(x, 1, sr // 16000).astype(np.float32)
    segs, info = model.transcribe(x, language="en", word_timestamps=True, vad_filter=False,
                                  initial_prompt="Baha-Linaw, Miag-ao, Barangay Mat-y, Stokes' law, IBC tote, alum, flocs, Kozeny-Carman, BAWASA, NTU. Taglish.")
    words = [dict(w=w.word, s=round(w.start, 2), e=round(w.end, 2), p=round(w.probability, 2)) for s in segs for w in s.words]
    name = os.path.basename(f)[:-4]
    out[name] = words
    print(f"{name}: {''.join(w['w'] for w in words).strip()}\n", flush=True)
json.dump(out, open(os.path.join(HERE, "cache", "transcripts.json"), "w"), indent=0)
