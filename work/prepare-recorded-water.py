"""Prepare real CC0 bottle-pouring recording; no synthesized components.

Requires numpy and soundfile. Source metadata and original HQ MP3 are retained
in work/audio-source. All game clips are served locally, without external calls.
"""
from pathlib import Path
import json
import wave
import numpy as np
import soundfile as sf

root = Path(__file__).resolve().parents[1]
samples, rate = sf.read(root / 'work/audio-source/pouring-from-bottle-2.mp3', always_2d=True)
assert rate == 44100
mono = samples.mean(axis=1)
report = []
for index, start in enumerate((0.4, 2.5, 3.6), 1):
    clip = mono[round(start * rate):round((start + 1.2) * rate)].copy()
    # Common gain preserves differences in the real recording. Only edge fades.
    clip *= 3.2
    attack, release = round(.012 * rate), round(.08 * rate)
    clip[:attack] *= np.linspace(0, 1, attack)
    clip[-release:] *= np.linspace(1, 0, release)
    assert np.max(np.abs(clip)) < .8
    pcm = np.round(clip * 32767).astype('<i2')
    target = root / f'public/audio/real-bottle-water-v5-{index}.wav'
    with wave.open(str(target), 'wb') as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(rate)
        output.writeframes(pcm.tobytes())
    report.append({'file': target.name, 'sourceStartSeconds': start,
                   'durationSeconds': len(clip) / rate,
                   'peak': float(np.max(np.abs(clip))),
                   'rms': float(np.sqrt(np.mean(clip ** 2)))})
(root / 'verification/recorded-water-v5-analysis.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps(report, indent=2))
