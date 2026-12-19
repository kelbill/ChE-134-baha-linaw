import sys, os, time, soundfile as sf, numpy as np
from clearvoice import ClearVoice
cv = ClearVoice(task='speech_enhancement', model_names=['MossFormer2_SE_48K'])
for n in sys.argv[1:]:
    t=time.time()
    x,_=sf.read(f'cache/wav/{n}.wav'); sf.write(f'cache/enh/_in.wav', x/ max(1e-6,abs(x).max())*0.9, 48000, subtype='PCM_16')
    out = cv(input_path='cache/enh/_in.wav', online_write=False)
    y = np.asarray(out).squeeze().astype(np.float32)
    sf.write(f'cache/enh/{n}.wav', y, 48000, subtype='FLOAT')
    print(n, y.shape, round(time.time()-t,1),'s', flush=True)
