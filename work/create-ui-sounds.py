"""Original, deterministic soft mechanical/ceramic UI cues; no pitch sweeps.

Writes 44.1 kHz mono PCM. Noise is low-pass filtered before the wooden click;
the glass and milestone cues use gently struck fixed-frequency partials.
"""
from pathlib import Path
import math, random, struct, wave, json

ROOT=Path(__file__).resolve().parents[1]
RATE=44100

def click(duration,seed,body):
    rng=random.Random(seed);out=[];smooth=0
    for i in range(round(duration*RATE)):
        t=i/RATE;smooth+=.09*(rng.uniform(-1,1)-smooth)
        envelope=(1-math.exp(-t/.003))*math.exp(-t/.015)
        out.append((smooth*.7+math.sin(2*math.pi*body*t)*.12)*envelope)
    return out

def glass(duration,notes):
    out=[0.0]*round(duration*RATE)
    for start,freq,weight in notes:
        for i in range(round(start*RATE),len(out)):
            t=i/RATE-start
            envelope=(1-math.exp(-t/.009))*math.exp(-t/.085)
            out[i]+=weight*envelope*(math.sin(2*math.pi*freq*t)+.16*math.sin(2*math.pi*freq*2.01*t))
    return out

def finish(samples,peak):
    scale=peak/max(abs(x) for x in samples)
    return [x*scale*min(1,i/(RATE*.003),(len(samples)-1-i)/(RATE*.025)) for i,x in enumerate(samples)]

clips={
 'tab':finish(click(.095,34,240),.19),
 'start':finish(click(.13,58,180),.21),
 'purchase':finish(glass(.36,[(0,660,.7),(.035,990,.22)]),.16),
 'unlock':finish(glass(.65,[(0,523.25,.6),(.095,659.25,.5),(.19,783.99,.45)]),.17)
}
audio=ROOT/'public/audio';audio.mkdir(exist_ok=True)
report={}
for kind,samples in clips.items():
    path=audio/f'ui-{kind}-v1.wav'
    with wave.open(str(path),'wb') as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE)
        f.writeframes(b''.join(struct.pack('<h',round(x*32767)) for x in samples))
    report[kind]={'duration':len(samples)/RATE,'peak':max(abs(x) for x in samples),'rms':math.sqrt(sum(x*x for x in samples)/len(samples))}
# One conveniently spaced preview, at actual default UI gain, for human listening.
preview=[]
for kind in ['tab','start','purchase','unlock']:
    preview.extend(x*.2 for x in clips[kind]);preview.extend([0.0]*round(RATE*.65))
target=ROOT/'output/audio';target.mkdir(parents=True,exist_ok=True)
with wave.open(str(target/'tapopolis-ui-preview.wav'),'wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE)
    f.writeframes(b''.join(struct.pack('<h',round(x*32767)) for x in preview))
(ROOT/'verification/ui-audio-assets.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))
