"""Authored water pouring from a bottle: interrupted stream, air pockets and soft splashes."""
from pathlib import Path
import numpy as np, wave, json
RATE=44100
out=Path(__file__).resolve().parents[1]/'public/audio'
report=[]
for variant,duration in enumerate([1.18,1.24,1.12]):
    rng=np.random.default_rng(20261012+variant); n=round(RATE*duration); t=np.arange(n)/RATE
    def noise(cut,low=0):
        f=np.fft.rfftfreq(n,1/RATE); shape=1/(1+(f/cut)**4)
        if low: shape*=1-1/(1+(f/low)**4)
        a=np.fft.irfft(np.fft.rfft(rng.normal(size=n))*shape,n=n)
        return a/(np.sqrt(np.mean(a*a))+1e-12)
    # A stream pulses as air enters the bottle. Short, heavily damped resonances
    # have fixed frequency: no sweeping pitch, electronic attack or laser chirp.
    flow=np.interp(t,np.linspace(0,duration,22),rng.uniform(.5,1,22))
    water=noise(2600,350)*.033 + noise(850,100)*.013
    signal=water*flow
    for start in [.085,.245,.445,.66,.87]:
        start+=rng.uniform(-.025,.025)
        u=t-start; positive=np.maximum(u,0)
        air=(u>=0)*np.minimum(1,positive/.015)*np.exp(-positive/.048)
        freq=rng.uniform(170,310)
        glug=np.sin(2*np.pi*freq*positive+rng.uniform(0,1))*.060
        glug+=np.sin(2*np.pi*(freq*1.69)*positive)*.018
        signal+=glug*air + noise(1400,180)*air*.016
        signal-=water*flow*.42*np.exp(-((u-.012)/.025)**2)
    # Broad tiny splashes at the mouth and landing point, with rounded edges.
    for _ in range(14):
        start=rng.uniform(.05,duration-.12); length=rng.uniform(.025,.07)
        u=np.clip((t-start)/length,0,1)
        signal+=noise(3500,650)*(np.sin(np.pi*u)**2)*.008
    envelope=np.sin(np.minimum(1,t/.045)*np.pi/2)**2
    envelope*=np.sin(np.minimum(1,(duration-t)/.16)*np.pi/2)**2
    signal=(signal-signal.mean())*envelope
    signal*=min(1,.245/(np.max(np.abs(signal))+1e-12))
    path=out/f'bottle-water-v4-{variant+1}.wav';out.mkdir(exist_ok=True)
    with wave.open(str(path),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes((signal*32767).astype('<i2').tobytes())
    item=dict(file=path.name,duration=duration,peak=float(np.max(abs(signal))),rms=float(np.sqrt(np.mean(signal**2))),max_step=float(np.max(abs(np.diff(signal)))))
    report.append(item); print(item)
Path('verification/bottle-water-v4-analysis.json').write_text(json.dumps(report,indent=2))
