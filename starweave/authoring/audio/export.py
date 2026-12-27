import soundfile as sf, numpy as np, pathlib
here=pathlib.Path(__file__).parent
out=here.resolve().parents[1]/'media'
music,s=sf.read(next(here.glob('music-48*.wav')))
fx,s2=sf.read(next(here.glob('music-7*.wav')))
assert s==s2
print(s)
def export(name,clip,fade,attack=.002):
    clip=clip.copy()
    clip[:int(s*attack)]*=np.linspace(0,1,int(s*attack))[:,None]
    clip[-int(s*fade):]*=np.linspace(1,0,int(s*fade))[:,None]
    clip*=.85/np.max(abs(clip))
    sf.write(out/(name+'.mp3'),clip,s)
export('tide',music,.48,.015)
export('pop',fx[:int(s*.37)],.08)
export('chime',fx[int(s*.8):int(s*1.62)],.36)
export('finish',fx[int(s*2.75):int(s*6.2)],1.1,.09)
