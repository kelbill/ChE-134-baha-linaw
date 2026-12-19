"""Level and pitchedness of what is left between words (karaoke/music would show as pitched energy)."""
import json, sys, numpy as np, soundfile as sf
t=json.load(open("cache/transcripts.json"))
def gaps(x, words, sr=48000):
    m=np.ones(len(x),bool)
    for w in words: m[max(0,int((w['s']-0.12)*sr)):int((w['e']+0.12)*sr)]=False
    return x[m]
def stats(g, sr=48000):
    if len(g)<sr*0.3: return (np.nan,np.nan)
    rms=20*np.log10(np.sqrt((g**2).mean())+1e-9)
    # pitchedness: mean normalized autocorr peak in 80-500 Hz over 40 ms frames
    fr=int(0.04*sr); vals=[]
    for i in range(0,len(g)-fr,fr):
        f=g[i:i+fr]-g[i:i+fr].mean()
        if (f**2).mean()<1e-10: continue
        ac=np.correlate(f,f,'full')[fr-1:]; ac/=ac[0]+1e-12
        vals.append(ac[int(sr/500):int(sr/80)].max())
    return rms, float(np.median(vals)) if vals else np.nan
for name in sys.argv[1:]:
    w=t[name]
    out=[name]
    for src in ("cache/wav","cache/clean","cache/enh"):
        try:
            x,sr=sf.read(f"{src}/{name}.wav"); 
            if src=="cache/clean": 
                j=json.load(open(f"cache/clean/{name}.json")); ww=j["words"]
            else: ww=w
            if src=="cache/enh": x=x*(np.sqrt((sf.read(f"cache/wav/{name}.wav")[0]**2).mean())/np.sqrt((x**2).mean()))
            r,p=stats(gaps(x,ww)); out.append(f"{src.split('/')[1]}: {r:6.1f} dB pitch {p:.2f}")
        except Exception as e: out.append(f"{src}: -")
    print(" | ".join(out))
